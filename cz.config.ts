/// <reference types="node" />

import { definePrompt } from 'cz-git'
import { execSync } from 'node:child_process'
import { glob, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

function addSignedOffByTrailer(commitMessage: string) {
	try {
		const authorIdentity = execSync('git var GIT_AUTHOR_IDENT', {
			encoding: 'utf8'
		}).trim()

		const sobLine = authorIdentity.replace(/^(.*>).*$/, 'Signed-off-by: $1')

		const modifiedMessage = execSync(
			`git interpret-trailers --if-missing add --trailer "${sobLine}"`,
			{ input: commitMessage, encoding: 'utf8' }
		)

		return modifiedMessage.trim()
	} catch (err) {
		if (err instanceof Error) {
			console.error('Failed to add Signed-off-by trailer:', err.message)
		} else {
			console.error('Error', err)
		}

		return commitMessage
	}
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

async function readJsonFile<
	T extends { workspaces?: string[]; name?: string; nx?: { name?: string } }
>(filePath: string) {
	const data = await readFile(filePath, 'utf8')
	return JSON.parse(data) as T
}

const rootPkgJson = await readJsonFile(path.join(dirname, './package.json'))

const workspaces: string[] = rootPkgJson?.workspaces || []
const packages: string[] = []

const manifests = workspaces.map(workspace =>
	path.posix.join(workspace, 'package.json')
)

for await (const manifest of glob(manifests, { cwd: dirname })) {
	const json = await readJsonFile(path.join(dirname, manifest))
	let packageName = json?.nx?.name

	if (!packageName) {
		packageName = json?.name?.split?.('/')?.pop()
	}

	if (packageName) {
		packages.push(packageName)
	}
}

export const scopes = [
	{
		name: 'release'
	},
	{
		name: 'ci'
	},
	{
		name: 'root'
	},
	{
		name: 'test'
	},
	{
		name: 'core'
	},
	{
		name: 'tools'
	},
	{
		name: 'backend'
	},
	...packages.map(name => ({ name }))
]

export const types = [
	{
		value: 'feat',
		name: '🎉 feat:\tAdding a new feature',
		emoji: '🎉'
	},
	{
		value: 'fix',
		name: '🐛 fix:\tFixing a bug',
		emoji: '🐛'
	},
	{
		value: 'hotfix',
		name: '🚑️ hotfix:\tCritical hotfix',
		emoji: '🚑️'
	},
	{
		value: 'docs',
		name: '🗃️ docs:\tAdd or update documentation',
		emoji: '🗃️'
	},
	{
		value: 'style',
		name: '💄 style:\tAdd or update styles, ui or ux',
		emoji: '💄'
	},
	{
		value: 'refactor',
		name: '♻️ refactor:\tCode change that neither fixes a bug nor adds a feature',
		emoji: '♻️'
	},
	{
		value: 'perf',
		name: '⚡️ perf:\tCode change that improves performance',
		emoji: '⚡️'
	},
	{
		value: 'test',
		name: '🧪 test:\tAdding tests cases',
		emoji: '🧪'
	},
	{
		value: 'chore',
		name: '🚚 chore:\tChanges to the build process or auxiliary tools\n\t\tand libraries such as documentation generation',
		emoji: '🚚'
	},
	{
		value: 'revert',
		name: '💫 revert:\tRevert to a commit',
		emoji: '💫'
	},
	{
		value: 'wip',
		name: '🚧 wip:\tWork in progress',
		emoji: '🚧'
	},
	{
		value: 'build',
		name: '🦖 build:\tAdd or update regards to build process',
		emoji: '🦖'
	},
	{
		value: 'ci',
		name: '🚀 ci:\tFixing CI build',
		emoji: '🚀'
	},
	{
		value: 'security',
		name: '🚨 security:\tFixing security issues',
		emoji: '🚨'
	},
	{
		value: 'init',
		name: '✨ init:\tInitial commit',
		emoji: '✨'
	}
]

export default definePrompt({
	allowCustomScopes: false,
	allowEmptyScopes: false,
	allowBreakingChanges: ['feat', 'fix'],
	markBreakingChangeMode: true,
	minSubjectLength: 10,
	maxSubjectLength: 200,
	maxHeaderLength: 200,
	useEmoji: true,
	emojiAlign: 'left',
	enableMultipleScopes: true,
	useCommitSignGPG: true,
	scopeEnumSeparator: ',',
	formatMessageCB: ({ defaultMessage }) => {
		return addSignedOffByTrailer(defaultMessage)
	},
	types,
	scopes
})
