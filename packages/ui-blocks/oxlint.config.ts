import { defineConfig } from 'oxlint'

import rootConfig from '../../oxlint.config.ts'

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
