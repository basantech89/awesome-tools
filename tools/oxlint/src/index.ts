import {
	type CreateNodesResult,
	type CreateNodes,
	createNodesFromFiles
} from '@nx/devkit'
import { dirname } from 'node:path'

type MyPluginOptions = Record<string, never>

export const createNodesV2: CreateNodes<MyPluginOptions> = [
	'**/package.json',
	async (configFiles, options, context) => {
		return await createNodesFromFiles(
			createNodesInternal,
			configFiles,
			options,
			context
		)
	}
]

async function createNodesInternal(
	configFilePath: string
): Promise<CreateNodesResult> {
	const root = dirname(configFilePath)

	if (root === '.') {
		return {}
	}

	// Project configuration to be merged into the rest of the Nx configuration
	return {
		projects: {
			[root]: {
				metadata: {
					description: 'NX plugin for Oxlint'
				},
				targets: {
					lint: {
						// Nx target syntax to execute a command. More on {projectRoot} below
						command: 'bun oxlint lint {projectRoot}',
						cache: true,
						inputs: ['default', '^default'],
						dependsOn: ['^build']
					},
					'lint:fix': {
						// Nx target syntax to execute a command. More on {projectRoot} below
						command:
							'bun oxlint lint {projectRoot} --type-aware --fix --fix-suggestions',
						cache: false,
						inputs: ['default', '^default'],
						dependsOn: ['^build']
					}
				}
			}
		}
	}
}
