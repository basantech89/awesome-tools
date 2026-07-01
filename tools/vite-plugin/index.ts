import type { Plugin } from 'vite'

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const PATH_SEPARATOR_PATTERN = /[\\/]/
const JS_OR_DECLARATION_FILE_PATTERN = /\.(?:[cm]?js|d\.[cm]?ts)$/
const NODE_MODULES_PATH_PATTERN = /node_modules[\\/]/

const REACT_REQUIRE_PATTERN =
	/\b(?:__)?require\s*\(\s*['"]react(?:-dom)?(?:['"]|\/)/

type LibraryManifest = {
	optionalDependencies?: Record<string, string>
	peerDependencies?: Record<string, string>
}

function checkLibraryOutput(dist: string) {
	// A packer can omit nested node_modules while leaving imports pointing at
	// them. Check both the directory tree and the contents of emitted files.
	const files = readdirSync(dist, { recursive: true, encoding: 'utf8' })

	for (const file of files) {
		if (file.split(PATH_SEPARATOR_PATTERN).includes('node_modules')) {
			throw new Error(`Bundled dependency in dist: ${file}`)
		}

		if (!JS_OR_DECLARATION_FILE_PATTERN.test(file)) {
			continue
		}

		const code = readFileSync(join(dist, file), 'utf8')

		// Bundled CommonJS can call Rolldown's __require shim for React.
		// Neither that shim nor raw require is safe in browser ESM.
		if (
			NODE_MODULES_PATH_PATTERN.test(code) ||
			REACT_REQUIRE_PATTERN.test(code)
		) {
			throw new Error(`Non-portable dependency reference in dist/${file}`)
		}
	}
}

/** Bundle regular dependencies unless the library needs a public import. */
export function libraryBuild(
	root: string,
	options: { external?: string[] } = {}
): Plugin {
	// Peers must be shared with the consumer. Optional packages may be absent.
	// Both rules take precedence over a duplicate entry in dependencies.
	const manifest = JSON.parse(
		readFileSync(join(root, 'package.json'), 'utf8')
	) as LibraryManifest

	const packages = [
		...(options.external ?? []),
		...Object.keys({
			...manifest.optionalDependencies,
			...manifest.peerDependencies
		})
	]

	// Match before Vite follows symlinks into Bun's store. The slash boundary
	// includes react/jsx-runtime without matching unrelated names like reactive.
	const external = (id: string) =>
		packages.some(pkg => id === pkg || id.startsWith(`${pkg}/`))

	return {
		name: 'awesome-tools-vite-plugin',
		apply: 'build',
		config() {
			return {
				build: {
					rolldownOptions: {
						external,
						// Rolldown's module comments otherwise expose the local store path.
						experimental: { attachDebugInfo: 'none' }
					}
				}
			}
		},
		outputOptions(output) {
			if (!output.preserveModules) {
				return output
			}

			// Preserved dependency modules otherwise inherit their physical Bun or
			// pnpm paths. Let Rolldown generate the corresponding relative imports.
			output.entryFileNames = chunk =>
				chunk.facadeModuleId &&
				NODE_MODULES_PATH_PATTERN.test(chunk.facadeModuleId)
					? 'vendor/[hash].js'
					: '[name].js'

			return output
		},
		// Wait for declaration generation, and avoid masking a failed build
		// with a second error from a missing or partially written directory.
		closeBundle(error) {
			if (error) {
				return
			}

			checkLibraryOutput(join(root, 'dist'))
		}
	}
}
