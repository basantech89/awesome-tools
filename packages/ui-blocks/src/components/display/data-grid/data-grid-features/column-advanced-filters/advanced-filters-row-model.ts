import {
	type Row,
	type RowData,
	type RowModel,
	type Table,
	type TableFeatures,
	createFilteredRowModel,
	tableMemo
} from '@tanstack/react-table'

import type { DataGridFeatures } from '../../data-grid'
import type { ColumnAdvancedFilters } from './column-advanced-filters'

import { dataGridAdvancedFilterFn } from './advanced-filter-function'

export function createAdvancedFilteredRowModel<
	TFeatures extends TableFeatures,
	TData extends RowData
>(): (table: Table<TFeatures, TData>) => () => RowModel<TFeatures, TData> {
	return _table => {
		const table = _table as unknown as Table<DataGridFeatures, TData>

		const getRowModel = tableMemo({
			feature: 'columnAdvancedFilteringFeature',
			table: table as Table<DataGridFeatures, any>,
			fnName: 'table.getAdvancedFilteredRowModel',
			memoDeps: () => [
				table.getPreFilteredRowModel().rows,
				table.atoms.columnAdvancedFilters.get(),
				table.atoms.columnFilters.get()
			],
			fn(
				rows: Row<DataGridFeatures, TData>[],
				columnAdvancedFilters: ColumnAdvancedFilters
			) {
				const hasAdvancedFilters = !!columnAdvancedFilters.rootId

				if (!hasAdvancedFilters) {
					const builtInFilteredRowModel = createFilteredRowModel<
						DataGridFeatures,
						TData
					>()

					return builtInFilteredRowModel(table)()
				}

				const filteredRows = rows.filter(row =>
					dataGridAdvancedFilterFn(
						row,
						columnAdvancedFilters.nodes,
						columnAdvancedFilters.rootId
					)
				)

				return {
					rows: filteredRows,
					flatRows: filteredRows,
					rowsById: Object.fromEntries(filteredRows.map(row => [row.id, row]))
				}
			}
		})

		return getRowModel as unknown as () => RowModel<TFeatures, TData>
	}
}
