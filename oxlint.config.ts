import paddingOxlintConfig from '@fisch0920/config/oxlint'
import { defineConfig } from 'oxlint'

export default defineConfig({
	extends: [paddingOxlintConfig],
	plugins: [
		'import',
		'react',
		'jsdoc',
		'jsx-a11y',
		'vitest',
		'typescript',
		'vitest',
		'promise',
		'jsdoc',
		'eslint',
		'node',
		'oxc'
	],
	categories: {
		correctness: 'error',
		suspicious: 'error',
		perf: 'error'
	},
	jsPlugins: ['oxlint-tailwindcss', 'eslint-plugin-better-tailwindcss'],
	options: {
		typeAware: true,
		typeCheck: true
	},
	rules: {
		'no-console': [
			'error',
			{
				allow: ['warn', 'error']
			}
		],
		'no-debugger': 'error',
		'react/jsx-no-undef': 'error',
		'no-var': 'error',
		'prefer-const': 'error',
		'no-shadow': 'off',
		'react/react-in-jsx-scope': 'off',
		'react/rules-of-hooks': 'error',
		'import/no-duplicates': [
			'error',
			{
				preferInline: true
			}
		],
		'import/newline-after-import': ['error', { count: 1 }],
		'import/no-unassigned-import': [
			'error',
			{
				allow: ['**/*.css', 'dotenv/config']
			}
		],
		// Correctness
		'tailwindcss/no-contradicting-variants': 'error',
		'tailwindcss/no-dark-without-light': 'error',
		'tailwindcss/no-dynamic-classes': 'error',
		// Modernization
		'tailwindcss/prefer-scale-token': 'error',
		'tailwindcss/prefer-theme-tokens': 'error',
		// Consistency
		'tailwindcss/enforce-sort-order': 'off',
		// Design-system guardrails
		'tailwindcss/no-borrowed-component-styles': 'error',
		'tailwindcss/no-default-palette': 'off',
		'tailwindcss/no-hardcoded-colors': 'error',
		// Better TailwindCSS plugin rules
		'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
		'better-tailwindcss/enforce-consistent-class-order': 'error',
		'better-tailwindcss/enforce-consistent-variant-order': 'error',
		'better-tailwindcss/enforce-consistent-variable-syntax': 'error',
		'better-tailwindcss/enforce-consistent-important-position': 'error',
		'better-tailwindcss/enforce-shorthand-classes': 'error',
		'better-tailwindcss/enforce-logical-properties': 'error',
		'better-tailwindcss/enforce-canonical-classes': 'error',
		'better-tailwindcss/no-duplicate-classes': 'error',
		'better-tailwindcss/no-deprecated-classes': 'error',
		'better-tailwindcss/no-unnecessary-whitespace': 'error',
		'better-tailwindcss/no-concatenated-classes': 'error',
		'better-tailwindcss/no-unknown-classes': 'off',
		'better-tailwindcss/no-conflicting-classes': 'error',
		'better-tailwindcss/no-restricted-classes': 'error',
		'typescript/no-unsafe-type-assertion': 'off',
		'typescript/no-unnecessary-type-parameters': 'off',
		'typescript/no-explicit-any': 'off'
	},
	settings: {
		'jsx-a11y': {
			components: {},
			attributes: {}
		},
		next: {
			rootDir: []
		},
		react: {
			formComponents: [],
			linkComponents: [],
			componentWrapperFunctions: []
		},
		jsdoc: {
			ignorePrivate: false,
			ignoreInternal: false,
			ignoreReplacesDocs: true,
			overrideReplacesDocs: true,
			augmentsExtendsReplacesDocs: false,
			implementsReplacesDocs: false,
			exemptDestructuredRootsFromChecks: false,
			tagNamePreference: {}
		},
		vitest: {
			typecheck: true
		},
		'better-tailwindcss': {
			cwd: import.meta.dirname
		}
	},
	env: {
		builtin: true
	},
	globals: {},
	ignorePatterns: []
})
