import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { bundleStats } from 'rollup-plugin-bundle-stats'
import { createBuilder, loadConfigFromFile, preview } from 'vite'

// Usage (from the project root): node analyze.mts <vite config> <out dir>
const [configFile, reportDir] = process.argv.slice(2)
const root = process.cwd()
const outDir = resolve(reportDir)

const loaded = await loadConfigFromFile(
	{ command: 'build', mode: 'production' },
	resolve(configFile),
	root
)

if (!loaded) {
	throw new Error(`Unable to load the vite config: ${configFile}`)
}

const { config } = loaded

const builder = await createBuilder(
	{
		...config,
		configFile: false,
		plugins: [
			...(config.plugins ?? []),
			bundleStats({ html: true, json: false })
		],
		// Keep the analysis build away from the project's real build output
		build: { ...config.build, outDir, emptyOutDir: true }
	},
	null
)

await builder.buildApp()

const report = 'bundle-stats.html'

if (!existsSync(join(outDir, report))) {
	throw new Error(`The build did not generate ${join(outDir, report)}`)
}

const server = await preview({
	configFile: false,
	root,
	build: { outDir },
	preview: { open: process.env.CI ? false : `/${report}` }
})

const url = server.resolvedUrls?.local[0]

process.stdout.write(
	`\nBundle report: ${url}${report}\nPress Ctrl+C to stop.\n`
)
