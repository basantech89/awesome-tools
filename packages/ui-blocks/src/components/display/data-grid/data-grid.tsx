'use client'

import React from 'react'

import {
	type RowData,
	type TableFeatures,
	type Row,
	type CellData,
	type Row_RowSelection,
	type CellContext,
	type Table,
	type TableOptions,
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
	columnFacetingFeature,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFacetedMinMaxValues,
	tableFeatures,
	createTableHook,
	columnOrderingFeature
} from '@tanstack/react-table'
import { useTanStackTableDevtools } from '@tanstack/react-table-devtools'

import {
	columnContentSizingFeature,
	columnAdvancedFilteringFeature,
	createAdvancedFilteredRowModel
} from './data-grid-features'
import {
	type DataGridCell,
	dataGridFilterFn,
	DATA_GRID_CELL
} from './data-grid-filters'
import IndeterminateCheckbox from './indeterminate-checkbox'
import useDataGridSubscription from './use-data-grid-subscription'

const useDataGridDevtools: typeof useTanStackTableDevtools = import.meta.env.DEV
	? useTanStackTableDevtools
	: () => {}

const features = tableFeatures({
	rowSelectionFeature,
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	rowPaginationFeature,
	paginatedRowModel: createPaginatedRowModel(),
	columnFacetingFeature,
	columnFilteringFeature,
	columnAdvancedFilteringFeature,
	filteredRowModel: createAdvancedFilteredRowModel(),
	facetedRowModel: createFacetedRowModel(),
	facetedUniqueValues: createFacetedUniqueValues(),
	facetedMinMaxValues: createFacetedMinMaxValues(),
	columnPinningFeature,
	columnSizingFeature,
	columnContentSizingFeature,
	columnResizingFeature,
	columnVisibilityFeature,
	columnOrderingFeature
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

type StableTable<TData extends RowData> = Pick<
	Table<DataGridFeatures, TData>,
	| 'getAllLeafColumns'
	| 'resetColumnAdvancedFilters'
	| 'setColumnFilters'
	| 'setColumnAdvancedFilters'
	| 'initialState'
	| 'atoms'
	| 'options'
	| 'setSorting'
	| 'getPrePaginatedRowModel'
	| 'getPageCount'
	| 'getCoreRowModel'
	| 'setPageSize'
	| 'getCanPreviousPage'
	| 'getCanNextPage'
	| 'previousPage'
	| 'nextPage'
	| 'setPageIndex'
	| 'getRowModel'
	| 'getSelectedRowModel'
	| 'getIsSomePageRowsSelected'
	| 'getIsSomeRowsSelected'
	| 'getIsAllPageRowsSelected'
	| 'getIsAllRowsSelected'
	| 'getHeaderGroups'
	| 'getAllColumns'
	| 'getFlatHeaders'
	| 'getTotalSize'
	| 'measureColumnContentSizes'
	| 'setColumnOrder'
	| 'dataGridFilters'
>

const DataGridContext = React.createContext<unknown>(null)

export function useDataGrid<TData extends RowData>() {
	const context = React.useContext(DataGridContext)

	if (!context) {
		throw new Error('useDataGrid must be used within DataGrid')
	}

	return context as StableTable<TData>
}

function SelectAllHeader<TData extends RowData>({
	table
}: {
	table: Table<DataGridFeatures, TData>
}) {
	'use no memo'

	useDataGridSubscription(
		'rowSelection',
		'pagination',
		'columnFilters',
		'columnAdvancedFilters',
		'sorting'
	)

	const allSelected = table.getIsAllPageRowsSelected()

	return (
		<IndeterminateCheckbox
			aria-label="Select all rows"
			checked={allSelected}
			indeterminate={!allSelected && table.getIsSomePageRowsSelected()}
			onStateChange={table.getToggleAllPageRowsSelectedHandler()}
		/>
	)
}

function SelectRowCell<TData extends RowData>({
	row
}: {
	row: Row<DataGridFeatures, TData> & Row_RowSelection
}) {
	'use no memo'

	useDataGridSubscription('rowSelection')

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
		<div className="text-center text-xs text-muted-foreground">
			{row.index + 1}
		</div>
	)
}

/**
 * Column sizing defaults (px). A header's icon, padding and filter/menu
 * buttons take ~128px, so `minSize` leaves a few characters of the title
 * visible and `size` fits most titles in full. Override per column with
 * `size`/`minSize`, or for the whole grid via the `defaultColumn` prop.
 */
const DEFAULT_COLUMN_MIN_SIZE = 150
const DEFAULT_COLUMN_MAX_SIZE = 1000

const { useAppTable, createAppColumnHelper } = createTableHook({
	features
})

export function DataGrid<TData extends RowData>({
	children,
	isLoading,
	debugKey,
	...props
}: Omit<TableOptions<DataGridFeatures, TData>, 'features'> & {
	children: React.ReactNode
	isLoading?: boolean
	debugKey?: string
}) {
	const pagination = props.state?.pagination
	const enableRowSelection = props.enableRowSelection !== false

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

		if (enableRowSelection) {
			cols.unshift(
				columnHelper.display({
					id: 'rowNumber',
					meta: { type: DATA_GRID_CELL.RowNumber, label: 'Row Number' },
					header: SelectAllHeader,
					cell: SelectRowCell,
					size: 50,
					minSize: 50
				})
			)
		} else {
			cols.unshift(
				columnHelper.display({
					id: 'rowNumber',
					header: '#',
					meta: { type: DATA_GRID_CELL.RowNumber, label: 'Row Number' },
					cell: RowNumberCell,
					size: 50,
					minSize: 50
				})
			)
		}

		return cols
	}, [props.columns, enableRowSelection])

	const table = useAppTable(
		{
			...props,
			key: debugKey,
			columns,
			initialState: {
				...props.initialState,
				columnPinning: { start: ['rowNumber'], end: [] },
				columnOrder: columns.map(
					column => column.id || (column as { accessorKey: string }).accessorKey
				)
			},
			columnResizeMode: 'onChange',
			defaultColumn: {
				minSize: DEFAULT_COLUMN_MIN_SIZE,
				maxSize: DEFAULT_COLUMN_MAX_SIZE,
				...props.defaultColumn
			}
		},
		() => null
	)

	useDataGridDevtools(table)

	const [initialOptions] = React.useState(table.options)

	const stableTable = React.useMemo<StableTable<TData>>(
		() => ({
			getAllLeafColumns: table.getAllLeafColumns,
			resetColumnAdvancedFilters: table.resetColumnAdvancedFilters,
			setColumnFilters: table.setColumnFilters,
			setColumnAdvancedFilters: table.setColumnAdvancedFilters,
			setSorting: table.setSorting,
			initialState: table.initialState,
			options: {
				...initialOptions,
				data: table.options.data
			},
			atoms: table.atoms,
			getPrePaginatedRowModel: table.getPrePaginatedRowModel,
			getPageCount: table.getPageCount,
			getCoreRowModel: table.getCoreRowModel,
			setPageSize: table.setPageSize,
			getRowModel: table.getRowModel,
			getCanPreviousPage: table.getCanPreviousPage,
			getCanNextPage: table.getCanNextPage,
			previousPage: table.previousPage,
			nextPage: table.nextPage,
			setPageIndex: table.setPageIndex,
			getSelectedRowModel: table.getSelectedRowModel,
			getIsSomePageRowsSelected: table.getIsSomePageRowsSelected,
			getIsSomeRowsSelected: table.getIsSomeRowsSelected,
			getIsAllPageRowsSelected: table.getIsAllPageRowsSelected,
			getIsAllRowsSelected: table.getIsAllRowsSelected,
			getHeaderGroups: table.getHeaderGroups,
			getAllColumns: table.getAllColumns,
			getFlatHeaders: table.getFlatHeaders,
			getTotalSize: table.getTotalSize,
			measureColumnContentSizes: table.measureColumnContentSizes,
			setColumnOrder: table.setColumnOrder,
			dataGridFilters: table.dataGridFilters
		}),
		[
			table.getAllLeafColumns,
			table.resetColumnAdvancedFilters,
			table.setColumnAdvancedFilters,
			table.setColumnFilters,
			table.setSorting,
			table.initialState,
			table.atoms,
			table.getPrePaginatedRowModel,
			table.getPageCount,
			table.getCoreRowModel,
			table.setPageSize,
			table.getRowModel,
			table.getCanPreviousPage,
			table.getCanNextPage,
			table.previousPage,
			table.nextPage,
			table.setPageIndex,
			table.getSelectedRowModel,
			table.getIsSomePageRowsSelected,
			table.getIsSomeRowsSelected,
			table.getIsAllPageRowsSelected,
			table.getIsAllRowsSelected,
			table.getHeaderGroups,
			table.getAllColumns,
			table.getFlatHeaders,
			table.getTotalSize,
			table.measureColumnContentSizes,
			table.setColumnOrder,
			table.dataGridFilters,
			initialOptions,
			table.options.data
		]
	)

	return <DataGridContext value={stableTable}>{children}</DataGridContext>
}

export { createAppColumnHelper }
