import {
	addDependenciesToPackageJson,
	formatFiles,
	generateFiles,
	getPackageManagerCommand,
	OverwriteStrategy,
	readJson,
	removeDependenciesFromPackageJson,
	type Tree,
	updateJson
} from '@nx/devkit'
import { exec } from 'node:child_process'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import type { AwesomeToolsGeneratorSchema } from './schema.ts'

import { findTailwindProjects, generateTailwindConfigs } from './tailwind.js'

const asyncExec = promisify(exec)

const getPackageVersion = async (name: string) => {
	const { stdout, stderr } = await asyncExec(`npm view ${name} version`)

	if (stderr) {
		throw new Error(
			`Stderr while fetching version for package ${name}: ${stderr}`
		)
	}

	return { name, version: stdout.trim() }
}

const getDependencyVersions = async (dependencies: string[]) => {
	const dependencyVersions = await Promise.all(
		dependencies.map(getPackageVersion)
	)

	return dependencyVersions.reduce(
		(acc, curr) => {
			acc[curr.name] = `^${curr.version}`
			return acc
		},
		{} as Record<string, string>
	)
}

export async function toolsGenerator(
	tree: Tree,
	options: AwesomeToolsGeneratorSchema
) {
	const tailwindProjects = findTailwindProjects(tree)

	const dependencies = [
		'@animateicons/react',
		'@awesome-tools/ui',
		'@awesome-tools/ui-blocks',
		'@awesome-tools/utils',
		'@base-ui/react',
		'button-sounds',
		'lucide-react',
		'class-variance-authority',
		'@dnd-kit/abstract',
		'@dnd-kit/dom',
		'@dnd-kit/helpers',
		'@dnd-kit/react',
		'@tanstack/react-table',
		'@tanstack/match-sorter-utils',
		'date-fns',
		'react-day-picker',
		'sonner',
		'zod',
		'cn'
	]

	const devDependencies = [
		'@awesome-tools/oxlint',
		'@awesome-tools/bundle-analyzer',
		'eslint-plugin-better-tailwindcss',
		'oxlint-tailwindcss',
		'@awesome-tools/commitizen',
		'cz-git',
		'@commitlint/cli',
		'@commitlint/config-conventional',
		'@commitlint/types',
		'commitlint-config-gitmoji',
		'husky',
		'@all-contributors/cli',
		'oxlint',
		'@fisch0920/config',
		'oxfmt',
		'tsrs',
		'@tanstack/devtools-vite',
		'@tanstack/react-devtools',
		'@tanstack/react-table-devtools',
		'@total-typescript/ts-reset',
		'@types/node',
		'knip'
	]

	if (tailwindProjects.length > 0) {
		devDependencies.push('jiti')
	}

	const filename = fileURLToPath(import.meta.url)
	const dirname = path.dirname(filename)

	const depVersions = await getDependencyVersions(dependencies)
	const devDepVersions = await getDependencyVersions(devDependencies)

	removeDependenciesFromPackageJson(tree, [], ['@types/node'])
	addDependenciesToPackageJson(tree, depVersions, devDepVersions)

	const pkgJson = readJson(tree, 'package.json') as {
		nx?: { name?: string }
		name?: string
		scripts?: Record<string, string>
	}

	const rootPackage = pkgJson?.nx?.name || pkgJson.name

	updateJson<typeof pkgJson>(tree, 'package.json', pkgJson => {
		pkgJson.scripts = {
			...pkgJson?.scripts,
			prepare: 'husky',
			'contributors:init': 'all-contributors init',
			'contributors:add': 'all-contributors add',
			'contributors:generate': 'all-contributors generate',
			format: 'bun oxfmt',
			'format:check': 'bun oxfmt --check',
			validate: `nx run-many -t format lint test typecheck build --exclude=${rootPackage}`,
			'validate:affected': `nx affected -t format lint test typecheck build --tui false --exclude=${rootPackage}`,
			'lint:fix': `nx run-many -t lint:fix --exclude=${rootPackage}`,
			release: 'nx release --first-release',
			knip: 'knip'
		}

		return pkgJson
	})

	const projectRoot = './'

	const { exec, dlx } = getPackageManagerCommand()
	const pm = exec.split(' ')[0].trim()

	if (!pm) {
		throw new Error('Could not determine package manager.')
	}

	const resolvedOptions = { ...options, pm, dlx, rootPackage, tailwindProjects }

	const generateOptions = {
		overwriteStrategy: options.force
			? OverwriteStrategy.Overwrite
			: OverwriteStrategy.ThrowIfExisting
	}

	generateFiles(
		tree,
		path.join(dirname, 'files'),
		projectRoot,
		resolvedOptions,
		generateOptions
	)

	if (pm === 'bun') {
		generateFiles(
			tree,
			path.join(dirname, 'bun-files'),
			projectRoot,
			resolvedOptions,
			generateOptions
		)
	}

	if (tailwindProjects.length > 0) {
		generateTailwindConfigs(
			tree,
			tailwindProjects,
			path.join(dirname, 'project-files'),
			generateOptions
		)
	}

	await formatFiles(tree)
}

export default toolsGenerator
