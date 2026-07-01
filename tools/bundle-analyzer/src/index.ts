import {
	type CreateNodes,
	type CreateNodesContext,
	createNodesFromFiles,
	type CreateNodesResult
} from '@nx/devkit'
import { existsSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'

type MyPluginOptions = Record<string, never>

// Resolves to the .mts source in the workspace and to the .mjs build output
const analyzeScript = join(
	__dirname,
	__filename.endsWith('.ts') ? 'analyze.mts' : 'analyze.mjs'
)

const hasFile = (dir: string, files: string[]) =>
	files.some(file => existsSync(join(dir, file)))

export const createNodesV2: CreateNodes<MyPluginOptions> = [
	'**/vite.config.{ts,mts,js,mjs}',
	async (configFiles, options, context) => {
		return await createNodesFromFiles(
			createNodesInternal,
			configFiles,
			options ?? {},
			context
		)
	}
]

async function createNodesInternal(
	configFilePath: string,
	_options: MyPluginOptions | undefined,
	context: CreateNodesContext
): Promise<CreateNodesResult> {
	const root = dirname(configFilePath)
	const projectDir = join(context.workspaceRoot, root)

	const isNextProject = hasFile(
		projectDir,
		['js', 'mjs', 'cjs', 'ts', 'mts'].map(ext => `next.config.${ext}`)
	)

	if (
		root === '.' ||
		isNextProject ||
		!hasFile(projectDir, ['package.json', 'project.json'])
	) {
		return {}
	}

	const script = relative(projectDir, analyzeScript)

	const reportDir = relative(
		projectDir,
		join(context.workspaceRoot, 'node_modules/.cache/bundle-analyzer', root)
	)

	return {
		projects: {
			[root]: {
				metadata: {
					description: 'NX plugin to analyze vite project bundle'
				},
				targets: {
					analyze: {
						command: `node "${script}" "${basename(configFilePath)}" "${reportDir}"`,
						options: { cwd: root },
						dependsOn: ['^build'],
						// The target serves the report until it is stopped
						cache: false,
						continuous: true
					}
				}
			}
		}
	}
}
