'use client'

import {
	type CellContext,
	RowData,
	type Table,
	type TableOptions,
	TableFeatures,
	Row,
	CellData,
	columnSizingFeature,
	columnVisibilityFeature,
	columnPinningFeature,
	columnFilteringFeature,
	rowSortingFeature,
	columnResizingFeature,
	rowSelectionFeature,
	rowPaginationFeature,
	createPaginatedRowModel,
	createSortedRowModel,
	createFilteredRowModel,
	columnFacetingFeature,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFacetedMinMaxValues,
	StockFeatures,
	Table_RowSelection,
	Row_RowSelection,
	tableFeatures,
	createTableHook,
	columnOrderingFeature,
	TableState
} from '@tanstack/react-table'
import React from 'react'

import { advancedColumnsFeature } from './data-grid-features'
import { advancedFiltersFeature } from './data-grid-features/advanced-filters/advanced-filters'
import {
	dataGridFilterFn,
	DATA_GRID_CELL,
	DataGridCell
} from './data-grid-filters'
import IndeterminateCheckbox from './indeterminate-checkbox'

const TableContext = React.createContext<unknown>(null)

const features = tableFeatures({
	rowSelectionFeature,
	rowSortingFeature,
	rowPaginationFeature,
	paginatedRowModel: createPaginatedRowModel(),
	columnFacetingFeature,
	columnFilteringFeature,
	filteredRowModel: createFilteredRowModel(),
	facetedRowModel: createFacetedRowModel(),
	facetedUniqueValues: createFacetedUniqueValues(),
	facetedMinMaxValues: createFacetedMinMaxValues(),
	columnPinningFeature,
	columnSizingFeature,
	columnVisibilityFeature,
	columnResizingFeature,
	columnOrderingFeature,
	advancedColumnsFeature,
	advancedFiltersFeature
})

export type DataGridFeatures = typeof features

let currentPage = 0
let pageSize = 1

declare module '@tanstack/react-table' {
	interface ColumnMeta<
		TFeatures extends TableFeatures,
		TData extends RowData,
		TValue extends CellData = CellData
	> {
		type?: DataGridCell
		label?: string
		options?: readonly string[]
	}
}

function SelectAllHeader<TData extends RowData>({
	table
}: {
	table: Table<DataGridFeatures, TData>
}) {
	return (
		<IndeterminateCheckbox
			aria-label="Select all rows"
			checked={table.getIsAllPageRowsSelected()}
			indeterminate={table.getIsSomePageRowsSelected()}
			onStateChange={table.getToggleAllPageRowsSelectedHandler()}
		/>
	)
}

function SelectRowCell<TData extends RowData>({
	row
}: {
	row: Row<DataGridFeatures, TData> & Row_RowSelection
}) {
	return (
		<IndeterminateCheckbox
			aria-label="Select this row"
			checked={row.getIsSelected()}
			disabled={!row.getCanSelect()}
			indeterminate={row.getIsSomeSelected()}
			onStateChange={row.getToggleSelectedHandler()}
			rowNumber={currentPage * pageSize + row.index + 1}
		/>
	)
}

function RowNumberCell<TData extends RowData>({
	row
}: CellContext<DataGridFeatures, TData>) {
	return (
		<div className="text-muted-foreground text-center text-xs">
			{row.index + 1}
		</div>
	)
}

const {
	useAppTable,
	createAppColumnHelper,
	useTableContext,
	useCellContext,
	useHeaderContext
} = createTableHook({
	features
})

export function DataGrid<TData extends RowData>({
	children,
	isLoading,
	...props
}: Omit<TableOptions<DataGridFeatures, TData>, 'features'> & {
	children: React.ReactNode
	isLoading?: boolean
}) {
	const pagination = props.state?.pagination

	React.useEffect(() => {
		if (pagination && !isLoading) {
			currentPage = pagination.pageIndex
			pageSize = pagination.pageSize
		}
	}, [isLoading, pagination])

	const columns = React.useMemo(() => {
		const cols = [...props.columns]

		cols.forEach(column => {
			column.filterFn ||= dataGridFilterFn.bind(
				null,
				column.meta?.type || DATA_GRID_CELL.String
			)
		})

		const columnHelper = createAppColumnHelper<TData>()

		if (props.enableRowSelection) {
			cols.unshift(
				columnHelper.display({
					id: 'rowNumber',
					meta: { type: DATA_GRID_CELL.RowNumber, label: 'Row Number' },
					header: SelectAllHeader,
					cell: SelectRowCell,
					size: 20
				})
			)
		} else {
			cols.unshift(
				columnHelper.display({
					id: 'rowNumber',
					header: '#',
					meta: { type: DATA_GRID_CELL.RowNumber, label: 'Row Number' },
					cell: RowNumberCell,
					size: 20
				})
			)
		}

		// cols.forEach(column => {
		// 	const id = column.id || (column as { accessorKey: string }).accessorKey
		// 	const minSize = minColumnSizes[id]

		// 	if (minSize !== undefined) {
		// 		column.minSize = minSize
		// 	}
		// })

		return cols
	}, [props.columns, props.enableRowSelection])

	const table = useAppTable({
		...props,
		columns,
		initialState: {
			...props.initialState,
			// columnPinning: { start: ['rowNumber'] },
			columnOrder: columns.map(
				column => column.id || (column as { accessorKey: string }).accessorKey
			)
		},
		columnResizeMode: 'onChange',
		defaultColumn: {
			minSize: 20,
			maxSize: 800
		}
	})

	return <table.AppTable>{children}</table.AppTable>
}

export { createAppColumnHelper, useTableContext }
