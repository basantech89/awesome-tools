import { useTanStackTableDevtools } from '@tanstack/react-table-devtools'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-table-devtools', () => ({
	useTanStackTableDevtools: vi.fn<typeof useTanStackTableDevtools>()
}))

describe('DataGrid devtools', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
		vi.clearAllMocks()
		vi.resetModules()
	})

	it.each([
		['development', true],
		['production', false]
	])('uses devtools in %s mode: %s', async (_mode, enabled) => {
		vi.stubEnv('DEV', enabled)
		const { DataGrid } = await import('./data-grid')

		const markup = renderToStaticMarkup(
			<DataGrid columns={[]} data={[]}>
				<span>Grid content</span>
			</DataGrid>
		)

		expect(markup).toContain('Grid content')
		const expectedTable = expect.anything()

		expect(vi.mocked(useTanStackTableDevtools).mock.calls).toEqual(
			enabled ? [[expectedTable]] : []
		)
	})
})
