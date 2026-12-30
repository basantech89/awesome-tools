import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

const dirname = import.meta.dirname

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
	resolve: {
		alias: {
			'@awesome-tools/ui/styles.css': path.resolve(
				dirname,
				'../ui/src/styles.css'
			),
			'@awesome-tools/ui': path.resolve(dirname, '../ui/src/index.ts'),
			'@awesome-tools/utils': path.resolve(dirname, '../utils/src/index.ts')
		}
	},
	plugins: [
		react(),
		// The plugin will run tests for the stories defined in your Storybook config
		// See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
		storybookTest({ configDir: path.join(dirname, '.storybook') })
	],
	test: {
		watch: false,
		name: { label: 'ui-blocks', color: 'magenta' },
		browser: {
			enabled: true,
			headless: true,
			provider: playwright({}),
			instances: [{ browser: 'chromium' }]
		}
	}
})
