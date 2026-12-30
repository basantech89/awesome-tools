import type { Row, RowData } from '@tanstack/react-table'

import type { DataGridFeatures } from '../../data-grid'
import type { ColumnAdvancedFilters } from './column-advanced-filters'

import {
	dataGridFilterFn,
	isLogicalFilter,
	LOGICAL_OPERATORS
} from '../../data-grid-filters'

export function dataGridAdvancedFilterFn<TData extends RowData>(
	row: Row<DataGridFeatures, TData>,
	filters: ColumnAdvancedFilters['nodes'],
	filterId: string
): boolean {
	const filter = filters[filterId]

	if (filter.value === LOGICAL_OPERATORS.AND) {
		return filter.childIds.every(subFilterId =>
			dataGridAdvancedFilterFn(row, filters, subFilterId)
		)
	}

	if (filter.value === LOGICAL_OPERATORS.OR) {
		return filter.childIds.some(subFilterId =>
			dataGridAdvancedFilterFn(row, filters, subFilterId)
		)
	}

	if (!isLogicalFilter(filter)) {
		const filterValue = filter.value
		return dataGridFilterFn(filterValue.type, row, filter.columnId, filterValue)
	}

	return false
}
