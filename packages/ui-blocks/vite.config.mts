/// <reference types='vitest' />

import { libraryBuild } from '@awesome-tools/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { globSync } from 'node:fs'
import path, { resolve } from 'node:path'
import preserveDirectives from 'rollup-preserve-directives'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

const getInputEntries = () => {
	const files = globSync(resolve(process.cwd(), 'src/**/*.{ts,tsx}'))

	return files.reduce(
		(acc, file) => {
			const entryName = file
				.replace(`${resolve(process.cwd(), 'src')}/`, '')
				.replace(/\.(ts|tsx)$/, '')

			if (
				entryName.endsWith('.stories') ||
				entryName.endsWith('.test') ||
				entryName.endsWith('.spec')
			) {
				return acc
			}

			acc[entryName] = file
			return acc
		},
		{} as Record<string, string>
	)
}

export default defineConfig(({ command }) => {
	const plugins = [
		libraryBuild(import.meta.dirname),
		react(),
		dts({
			entryRoot: 'src',
			tsconfigPath: path.join(import.meta.dirname, 'tsconfig.lib.json')
		})
	]

	if (command === 'serve') {
		plugins.push(tailwindcss())
	}

	return {
		root: import.meta.dirname,
		cacheDir: '../../node_modules/.vite/packages/ui-blocks',
		plugins,
		resolve: {
			tsconfigPaths: true
		},
		build: {
			outDir: './dist',
			emptyOutDir: true,
			cssCodeSplit: true,
			reportCompressedSize: true,
			commonjsOptions: {
				transformMixedEsModules: true
			},
			lib: {
				// Could also be a dictionary or array of multiple entry points.
				entry: {
					main: 'src/index.ts',
					styles: 'src/styles.css'
				},
				name: 'ui-blocks',
				// fileName: 'index',
				// Change this to the formats you want to support.
				// Don't forget to update your package.json as well.
				formats: ['es'],
				cssFileName: 'styles'
			},
			rolldownOptions: {
				input: {
					...getInputEntries(),
					styles: resolve(process.cwd(), 'src/styles.css')
				},
				plugins: [preserveDirectives()],
				output: {
					preserveModules: true,
					preserveModulesRoot: 'src'
				}
			},
			minify: false
		},
		test: {
			name: 'ui-blocks',
			watch: false,
			globals: true,
			environment: 'jsdom',
			include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
			reporters: ['default'],
			coverage: {
				reportsDirectory: './test-output/vitest/coverage',
				provider: 'v8' as const
			}
		}
	}
})
