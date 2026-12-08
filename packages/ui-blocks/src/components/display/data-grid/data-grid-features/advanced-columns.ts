import { values } from '@awesome-tools/utils'
import {
	RowData,
	TableFeature,
	TableFeatures,
	assignPrototypeAPIs
} from '@tanstack/react-table'

import {
	DATA_GRID_CELL,
	DataGridCell,
	DataGridTableFilter,
	isDataGridActionableCell,
	Operator
} from '../data-grid-filters'

export interface AdvancedColumnInstance {
	getFilters: () => DataGridTableFilter<Operator>[]
}

interface Column_Advanced {
	readonly label: string
	readonly cellType: DataGridCell
	getFilters: () => DataGridTableFilter<Operator>[]
}

declare module '@tanstack/react-table' {
	interface Plugins {
		advancedColumnsFeature: TableFeature
	}

	interface Column_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		advancedColumnsFeature: Column_Advanced
	}
}

export const advancedColumnsFeature: TableFeature = {
	initColumnInstanceData: column => {
		column.label = column.columnDef.meta?.label
			? column.columnDef.meta.label
			: typeof column.columnDef.header === 'string'
				? column.columnDef.header
				: column.id

		column.cellType = (column.columnDef.meta?.type ||
			DATA_GRID_CELL.String) as unknown as DataGridCell
	},
	assignColumnPrototype: (prototype, table) => {
		assignPrototypeAPIs('advancedColumnsFeature', prototype, table, {
			column_getFilters: {
				fn: column => {
					const cellType = column.cellType

					if (isDataGridActionableCell(cellType)) {
						return values(table.dataGridFilters[cellType])
					}

					return []
				}
			}
		})
	}
}

// export const AdvancedColumnFeature: TableFeature = {
// 	createColumn: <TData extends RowData, TValue>(
// 		column: TColumn<TData, TValue>,
// 		table: Table<TData>
// 	) => {
// 		column.label = column.columnDef.meta?.label
// 			? column.columnDef.meta.label
// 			: typeof column.columnDef.header === 'string'
// 				? column.columnDef.header
// 				: column.id

// 		column.cellType = column.columnDef.meta?.type || DATA_GRID_CELL.String

// 		column.getFilters = function () {
// 			const cellType = column.cellType

// 			if (isDataGridActionableCell(cellType)) {
// 				return values(table.dataGridFilters[cellType])
// 			}

// 			return []
// 		}

// 		return column
// 	}
// }
