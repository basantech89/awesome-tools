import {
	generateFiles,
	getProjects,
	joinPathFragments,
	logger,
	offsetFromRoot,
	type OverwriteStrategy,
	readJson,
	type Tree,
	visitNotIgnoredFiles
} from '@nx/devkit'
import { posix } from 'node:path'

function stylesheetPriority(file: string, content: string) {
	const css = content.replace(/\/\*[\s\S]*?\*\//g, '')

	const global = /^(globals?|styles?|tailwind)\.css$/i.test(
		posix.basename(file)
	)

	const direct =
		/@import\s+(?:url\(\s*)?['"]tailwindcss(?:\/index\.css)?['"]|@tailwind\s+utilities\b/.test(
			css
		)

	// Shared styles can supply Tailwind through another workspace package.
	const shared = /@(?:source|theme|config)\b/.test(css)

	return (direct ? 4 : shared ? 2 : 0) + Number(global)
}

interface TailwindProject {
	root: string
	stylesheet: string
}

export function findTailwindProjects(tree: Tree) {
	const matches: Array<TailwindProject> = []
	const projects = [...getProjects(tree).values()]

	for (const { root } of projects) {
		const manifest = joinPathFragments(root, 'package.json')
		if (!root || root === '.' || !tree.exists(manifest)) continue

		const pkg = readJson(tree, manifest) as {
			dependencies?: Record<string, string>
			devDependencies?: Record<string, string>
			peerDependencies?: Record<string, string>
			optionalDependencies?: Record<string, string>
		}

		const dependencies = [
			pkg.dependencies,
			pkg.devDependencies,
			pkg.peerDependencies,
			pkg.optionalDependencies
		]

		if (!dependencies.some(deps => deps?.tailwindcss)) continue

		const nested = projects.filter(p => p.root.startsWith(root + '/'))
		const candidates: string[] = []

		let best = 0

		visitNotIgnoredFiles(tree, root, file => {
			if (!file.endsWith('.css') || file.endsWith('.module.css')) return
			if (nested.some(p => file.startsWith(p.root + '/'))) return

			const priority = stylesheetPriority(file, tree.read(file, 'utf8') ?? '')
			if (!priority || priority < best) return
			if (priority > best) candidates.length = 0
			best = priority
			candidates.push(file)
		})

		if (candidates.length !== 1) {
			logger.warn(
				`Skipping Tailwind configuration for ${root}: ${candidates.length ? 'multiple Tailwind stylesheets: ' + candidates.join(', ') : 'no global Tailwind stylesheet found'}`
			)

			continue
		}

		matches.push({ root, stylesheet: candidates[0] })
	}

	return matches.toSorted((a, b) => a.root.localeCompare(b.root))
}

export function generateTailwindConfigs(
	tree: Tree,
	projects: TailwindProject[],
	templates: string,
	options: { overwriteStrategy: OverwriteStrategy }
) {
	for (const { root, stylesheet } of projects) {
		generateFiles(
			tree,
			templates,
			root,
			{
				offset: offsetFromRoot(root),
				entryPoint: './' + posix.relative(root, stylesheet)
			},
			options
		)
	}
}
