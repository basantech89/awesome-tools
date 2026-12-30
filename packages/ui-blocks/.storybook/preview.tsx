import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'

import './storybook-styles.css'
import { INITIAL_VIEWPORTS, MINIMAL_VIEWPORTS } from 'storybook/viewport'

import { Toaster } from '../src/components/display/sonner'

export default definePreview({
	decorators: [
		Story => (
			<>
				<Toaster richColors theme="system" />
				<Story />
			</>
		)
	],
	parameters: {
		layout: 'centered',
		viewport: {
			options: {
				...MINIMAL_VIEWPORTS,
				...INITIAL_VIEWPORTS
			}
		},

		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/
			}
		},

		docs: {
			codePanel: true,
			toc: {
				title: 'Contents'
			}
		},

		a11y: {
			// 'todo' - show a11y violations in the test UI only
			// 'error' - fail CI on a11y violations
			// 'off' - skip a11y checks entirely
			test: 'error'
		}
	},
	tags: ['autodocs'],
	addons: [addonDocs(), addonA11y()]
})
