/// <reference types="node" />

import { createJiti } from 'jiti'
import { defineConfig, type OxlintConfig } from 'oxlint'

const jiti = createJiti(import.meta.url)

const rootConfig = await jiti.import<OxlintConfig>('../../oxlint.config', {
	default: true
})

export default defineConfig({
	extends: [rootConfig],
	settings: {
		'better-tailwindcss': {
			cwd: import.meta.dirname,
			entryPoint: './src/styles.css'
		},
		tailwindcss: {
			entryPoint: './src/styles.css'
		}
	}
})
