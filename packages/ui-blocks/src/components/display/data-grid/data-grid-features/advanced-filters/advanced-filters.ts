import { entries, values } from '@awesome-tools/utils'
import {
	assignTableAPIs,
	functionalUpdate,
	makeStateUpdater,
	OnChangeFn,
	RowData,
	TableFeature,
	TableFeatures,
	Updater
} from '@tanstack/react-table'

import {
	allFilters,
	LOGICAL_OPERATORS,
	DataGridTableFilter,
	FilterValue,
	Operator
} from '../../data-grid-filters'

export function sortFilters(filters: typeof allFilters): typeof allFilters {
	return entries(filters).reduce(
		(acc, [cellType, cellFilters]) => {
			acc[cellType] = values(cellFilters)
				.sort((a, b) => (a.order || 0) - (b.order || 0))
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

export type AdvancedFilters = {
	rootId: string
	nodes: {
		[id: string]: LogicalFilter | BaseFilter
	}
}

export interface TableState_AdvancedFilters {
	advancedFiltersFeature: AdvancedFilters
}

export interface TableOptions_AdvancedFilters {
	dataGridFilters?: typeof allFilters
	onAdvancedFiltersChange?: OnChangeFn<AdvancedFilters>
}

export interface Table_AdvancedFilters {
	dataGridFilters: typeof allFilters
	setAdvancedFilters: (updater: Updater<AdvancedFilters>) => void
	resetAdvancedFilters: () => void
}

declare module '@tanstack/react-table' {
	interface Plugins {
		advancedFiltersFeature: TableFeature
	}

	interface TableState_FeatureMap {
		advancedFiltersFeature: TableState_AdvancedFilters
	}

	interface TableOptions_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		advancedFiltersFeature: TableOptions_AdvancedFilters
	}

	interface Table_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		advancedFiltersFeature: Table_AdvancedFilters
	}
}

// declare module '@tanstack/react-table' {
// 	interface TableState extends AdvancedColumnFiltersState {}

// 	interface TableOptionsResolved<
// 		TData extends RowData
// 	> extends AdvancedColumnFiltersOptions {}

// 	interface Table<TData extends RowData> extends AdvancedColumnFiltersInstance {
// 		dataGridFilters: typeof allFilters
// 	}
// }

export const initialAdvancedFilters: AdvancedFilters = {
	rootId: '',
	nodes: {}
}

export const advancedFiltersFeature: TableFeature = {
	getInitialState: state => ({
		...state,
		advancedFiltersFeature: initialAdvancedFilters
	}),

	getDefaultTableOptions: table => ({
		dataGridFilters: allFilters,
		onAdvancedFiltersChange: makeStateUpdater('advancedFiltersFeature', table)
	}),

	initTableInstanceData: table => {
		const options = table.options as TableOptions_AdvancedFilters
		if (options?.dataGridFilters) {
			;(table as Table_AdvancedFilters).dataGridFilters = sortFilters(
				options.dataGridFilters
			)
		}
	},

	constructTableAPIs: table => {
		assignTableAPIs('advancedFiltersFeature', table, {
			table_setAdvancedFilters: {
				fn: (updater: Updater<AdvancedFilters>) => {
					const safeUpdater: Updater<AdvancedFilters> = old => {
						return functionalUpdate(updater, old)
					}

					return (
						table.options as TableOptions_AdvancedFilters
					).onAdvancedFiltersChange?.(safeUpdater)
				}
			},
			table_resetAdvancedFilters: {
				fn: () => {
					const safeUpdater: Updater<AdvancedFilters> = () => {
						return initialAdvancedFilters
					}

					return (
						table.options as TableOptions_AdvancedFilters
					).onAdvancedFiltersChange?.(safeUpdater)
				}
			}
		})
	}
}

// export const AdvancedColumnFiltersFeature2: TableFeature = {
// 	getInitialState: (state): AdvancedColumnFiltersState => ({
// 		advancedColumnFilters: initialAdvancedFilters,
// 		...state
// 	}),

// 	getDefaultOptions: <TData extends RowData>(
// 		table: Table<TData>
// 	): AdvancedColumnFiltersOptions => {
// 		return {
// 			dataGridFilters: allFilters,
// 			onAdvancedColumnFiltersChange: makeStateUpdater(
// 				'advancedColumnFilters',
// 				table
// 			)
// 		}
// 	},

// 	createTable: <TData extends RowData>(table: Table<TData>): void => {
// 		table.dataGridFilters = sortFilters(table.options.dataGridFilters!)

// 		table.setAdvancedColumnFilters = updater => {
// 			const safeUpdater: Updater<AdvancedFilters> = old => {
// 				return functionalUpdate(updater, old)
// 			}

// 			return table.options.onAdvancedColumnFiltersChange?.(safeUpdater)
// 		}

// 		table.resetAdvancedColumnFilters = () => {
// 			table.setAdvancedColumnFilters(() => initialAdvancedFilters)
// 		}
// 	}
// }
