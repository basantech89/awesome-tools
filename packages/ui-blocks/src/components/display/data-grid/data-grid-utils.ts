import {
	Column,
	Column_ColumnFiltering,
	Column_ColumnPinning,
	Column_ColumnResizing,
	Column_ColumnVisibility,
	Column_RowSorting,
	ColumnDef,
	ColumnDef_ColumnFiltering,
	Header,
	Header_ColumnSizing,
	Row,
	Row_ColumnVisibility,
	Row_RowSelection,
	RowData,
	Table,
	Table_ColumnVisibility,
	TableFeatures
} from '@tanstack/react-table'

export function canSelectRow<
	TFeatures extends TableFeatures,
	TData extends RowData
>(
	table: Table<TFeatures, TData>,
	row: Row<TFeatures, TData>
): row is Row<TFeatures, TData> & Row_RowSelection {
	return (
		Boolean(
			table.options.features &&
			Object.hasOwn(table.options.features, 'rowSelectionFeature')
		) && Object.hasOwn(row, 'getIsSelected')
	)
}

export function canSortColumn<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	column: Column<TFeatures, TData, TValue>
): column is Column<TFeatures, TData, TValue> &
	Column_RowSorting<TFeatures, TData> {
	return Object.hasOwn(column, 'getCanSort')
}

export function canFilterColumn<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	column: Column<TFeatures, TData, TValue>
): column is Column<TFeatures, TData, TValue> &
	Column_ColumnFiltering<TFeatures, TData> {
	return Object.hasOwn(column, 'getCanFilter')
}

export function canHideColumn<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	column: Column<TFeatures, TData, TValue>
): column is Column<TFeatures, TData, TValue> & Column_ColumnVisibility {
	return Object.hasOwn(column, 'getCanHide')
}

export function canPinColumn<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	column: Column<TFeatures, TData, TValue>
): column is Column<TFeatures, TData, TValue> & Column_ColumnPinning {
	return Object.hasOwn(column, 'getCanPin')
}

export function canResizeColumn<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	column: Column<TFeatures, TData, TValue>
): column is Column<TFeatures, TData, TValue> & Column_ColumnResizing {
	return Object.hasOwn(column, 'getCanResize')
}

export function hasRowVisibility<
	TFeatures extends TableFeatures,
	TData extends RowData
>(
	table: Table<TFeatures, TData>
): table is Table<TFeatures, TData> & Table_ColumnVisibility<TFeatures, TData> {
	return Object.hasOwn(table.options.features, 'rowVisibilityFeature')
}

export function hasHeaderSizing<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	header: Header<TFeatures, TData, TValue>
): header is Header<TFeatures, TData, TValue> & Header_ColumnSizing {
	return Object.hasOwn(header, 'getSize')
}

export function isFilterableColumnDef<
	TFeatures extends TableFeatures,
	TData extends RowData,
	TValue = unknown
>(
	col: ColumnDef<TFeatures, TData, TValue>
): col is ColumnDef<TFeatures, TData, TValue> &
	ColumnDef_ColumnFiltering<TFeatures, TData> {
	// Exclude group columns (which have a nested `columns` array and cannot be filtered)
	return !Object.hasOwn(col, 'columns')
}
