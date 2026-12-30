import {
	type Column,
	type OnChangeFn,
	type RowData,
	type Table,
	type TableFeature,
	type TableFeatures,
	type Updater,
	assignPrototypeAPIs,
	assignTableAPIs,
	functionalUpdate,
	makeStateUpdater
} from '@tanstack/react-table'

import { entries, values } from '@awesome-tools/utils'

import type { DataGridFeatures } from '../..'

import {
	type LOGICAL_OPERATORS,
	type DataGridTableFilter,
	type FilterValue,
	type Operator,
	type DataGridCell,
	allFilters,
	DATA_GRID_CELL,
	isDataGridActionableCell
} from '../../data-grid-filters'

export function sortFilters(filters: typeof allFilters): typeof allFilters {
	return entries(filters).reduce(
		(acc, [cellType, cellFilters]) => {
			acc[cellType] = values(cellFilters)
				.toSorted((a, b) => (a.order || 0) - (b.order || 0))
				.reduce(
					(filtersAcc, filter) => {
						filtersAcc[filter.operator] = filter
						return filtersAcc
					},
					{} as Record<string, DataGridTableFilter<Operator>>
				)

			return acc
		},
		{} as typeof allFilters
	)
}

export type BaseFilter = {
	id: string
	columnId: string
	parentId: string
	value: FilterValue
	depth: number
}

export type LogicalFilter = {
	id: string
	parentId?: string
	childIds: string[]
	value: LOGICAL_OPERATORS
	depth: number
}

export type ColumnAdvancedFilters = {
	rootId: string
	nodes: {
		[id: string]: LogicalFilter | BaseFilter
	}
}

export interface TableState_ColumnAdvancedFiltering {
	columnAdvancedFilters: ColumnAdvancedFilters
}

export interface TableOptions_ColumnAdvancedFiltering {
	dataGridFilters?: typeof allFilters
	enableColumnAdvancedFilters?: boolean
	onColumnAdvancedFiltersChange?: OnChangeFn<ColumnAdvancedFilters>
}

export interface Table_ColumnAdvancedFiltering {
	dataGridFilters: typeof allFilters
	setColumnAdvancedFilters: (updater: Updater<ColumnAdvancedFilters>) => void
	resetColumnAdvancedFilters: () => void
}

export interface Table_ColumnAdvanced {
	label: string
	cellType: DataGridCell
	getFilters: () => DataGridTableFilter<Operator>[]
}

declare module '@tanstack/react-table' {
	interface Plugins {
		columnAdvancedFilteringFeature: TableFeature
	}

	interface TableState_FeatureMap {
		columnAdvancedFilteringFeature: TableState_ColumnAdvancedFiltering
	}

	interface TableOptions_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnAdvancedFilteringFeature: TableOptions_ColumnAdvancedFiltering
	}

	interface Column_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnAdvancedFilteringFeature: Table_ColumnAdvanced
	}

	interface Table_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnAdvancedFilteringFeature: Table_ColumnAdvancedFiltering
	}
}

const safeUpdaterResetFilters: Updater<ColumnAdvancedFilters> = () => {
	return initialColumnAdvancedFilters
}

export const initialColumnAdvancedFilters: ColumnAdvancedFilters = {
	rootId: '',
	nodes: {}
}

export const columnAdvancedFilteringFeature: TableFeature = {
	getInitialState: state => ({
		...state,
		columnAdvancedFilters: initialColumnAdvancedFilters
	}),

	getDefaultTableOptions: table => ({
		dataGridFilters: allFilters,
		enableColumnAdvancedFilters: true,
		onColumnAdvancedFiltersChange: makeStateUpdater(
			'columnAdvancedFilters',
			table
		)
	}),

	initColumnInstanceData: column => {
		const dataGridColumn = column as unknown as Column<
			DataGridFeatures,
			RowData
		>

		dataGridColumn.label = dataGridColumn.columnDef.meta?.label
			? dataGridColumn.columnDef.meta.label
			: typeof dataGridColumn.columnDef.header === 'string'
				? dataGridColumn.columnDef.header
				: dataGridColumn.id

		dataGridColumn.cellType =
			dataGridColumn.columnDef.meta?.type || DATA_GRID_CELL.String
	},

	initTableInstanceData: table => {
		const options = table.options as TableOptions_ColumnAdvancedFiltering

		if (options?.dataGridFilters) {
			;(table as Table_ColumnAdvancedFiltering).dataGridFilters = sortFilters(
				options.dataGridFilters
			)
		}
	},

	assignColumnPrototype: (prototype, table) => {
		assignPrototypeAPIs('columnAdvancedFilteringFeature', prototype, table, {
			column_getFilters: {
				fn: (column: Column<DataGridFeatures, RowData>) => {
					const cellType = column.cellType

					if (isDataGridActionableCell(cellType)) {
						return values(
							(table as unknown as Table<DataGridFeatures, RowData>)
								.dataGridFilters[cellType]
						)
					}

					return []
				}
			}
		})
	},

	constructTableAPIs: table => {
		assignTableAPIs('columnAdvancedFilteringFeature', table, {
			table_setColumnAdvancedFilters: {
				fn: (updater: Updater<ColumnAdvancedFilters>) => {
					const safeUpdater: Updater<ColumnAdvancedFilters> = old => {
						return functionalUpdate(updater, old)
					}

					return (
						table.options as TableOptions_ColumnAdvancedFiltering
					).onColumnAdvancedFiltersChange?.(safeUpdater)
				}
			},
			table_resetColumnAdvancedFilters: {
				fn: () => {
					return (
						table.options as TableOptions_ColumnAdvancedFiltering
					).onColumnAdvancedFiltersChange?.(safeUpdaterResetFilters)
				}
			}
		})
	}
}
