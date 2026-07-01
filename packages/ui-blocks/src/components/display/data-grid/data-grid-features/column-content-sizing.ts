import {
	type Column,
	type OnChangeFn,
	type RowData,
	type Table,
	type TableFeature,
	type TableFeatures,
	type Updater,
	assignTableAPIs,
	functionalUpdate,
	makeStateUpdater
} from '@tanstack/react-table';

import type { DataGridFeatures } from '../data-grid'

/**
 * Column content sizing
 *
 * In the browser's auto table layout a column grows past its size when its
 * content needs more room. This feature captures that rendered width and uses
 * it as the column's minimum size, so resizing (done in fixed layout) can never
 * shrink a column below its content and make it jump back on release.
 *
 * Measure again whenever the rendered rows change (paging, filtering, new
 * data): content on another page can be wider. Minimums only ever grow.
 *
 * Built on the stock sizing features: the measured width raises the column's
 * own resolved `minSize` (the value `getSize()` clamps to), and any
 * `columnSizing` entry below it is bumped up.
 */

/** Measured content width (px) per column id. */
export type ColumnContentSizingState = Record<string, number>

export interface TableState_ColumnContentSizing {
	columnContentSizing: ColumnContentSizingState
}

export interface TableOptions_ColumnContentSizing {
	onColumnContentSizingChange?: OnChangeFn<ColumnContentSizingState>
}

export interface Table_ColumnContentSizing {
	setColumnContentSizing: (updater: Updater<ColumnContentSizingState>) => void
	/**
	 * Measures the leaf header cells of `tableElement` and stores the width of
	 * each column whose content made it wider than its size (minimums only
	 * grow). Call it while the table is in auto layout, after its rows render.
	 * Returns `false` (and stores nothing) when the header cells in the DOM do
	 * not match the table's leaf headers yet.
	 */
	measureColumnContentSizes: (tableElement: HTMLTableElement) => boolean
}

export interface Column_ColumnContentSizing {
	/** The measured content width used as this column's minimum, if any. */
	getContentMinSize: () => number | undefined
}

declare module '@tanstack/react-table' {
	interface Plugins {
		columnContentSizingFeature: TableFeature
	}

	interface TableState_FeatureMap {
		columnContentSizingFeature: TableState_ColumnContentSizing
	}

	interface TableOptions_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnContentSizingFeature: TableOptions_ColumnContentSizing
	}

	interface Table_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnContentSizingFeature: Table_ColumnContentSizing
	}

	interface Column_FeatureMap<
		TFeatures extends TableFeatures,
		TData extends RowData
	> {
		columnContentSizingFeature: Column_ColumnContentSizing
	}
}

const readContentSizing = <TData extends RowData>(
	table: Table<DataGridFeatures, TData>
) => table.atoms.columnContentSizing?.get() ?? {}

/**
 * The column def's `minSize` before this feature raised it, so a later, smaller
 * measurement (or a reset) can lower it again.
 */
const baseMinSizes = new WeakMap<object, number | undefined>()

function applyContentMinSize<TData extends RowData>(
	column: Column<DataGridFeatures, TData>,
	contentSizing: ColumnContentSizingState
) {
	const columnDef = column.columnDef

	if (!baseMinSizes.has(columnDef)) {
		baseMinSizes.set(columnDef, columnDef.minSize)
	}

	const baseMinSize = baseMinSizes.get(columnDef)
	const contentSize = contentSizing[column.id]

	if (contentSize === undefined) {
		columnDef.minSize = baseMinSize
		return
	}

	const minSize = Math.max(baseMinSize ?? 0, contentSize)

	columnDef.minSize =
		columnDef.maxSize === undefined
			? minSize
			: Math.min(minSize, columnDef.maxSize)
}

/**
 * Pushes the current content sizes onto the existing columns, then raises any
 * `columnSizing` entry below its new minimum. Changing those entries is also
 * what makes the stock (memoized) size getters, and anything subscribed to
 * `columnSizing`, pick up the new minimums.
 */
function syncContentMinSizes<TData extends RowData>(
	table: Table<DataGridFeatures, TData>
) {
	const contentSizing = readContentSizing(table)
	const columns = table.getAllLeafColumns()

	for (const column of columns) {
		applyContentMinSize(column, contentSizing)
	}

	table.setColumnSizing(old => {
		let next = old

		for (const column of columns) {
			const minSize = column.columnDef.minSize

			if (
				contentSizing[column.id] !== undefined &&
				minSize !== undefined &&
				(old[column.id] ?? 0) < minSize
			) {
				if (next === old) {
					next = { ...old }
				}

				next[column.id] = minSize
			}
		}

		return next
	})
}

function measureColumnContentSizes<TData extends RowData>(
	table: Table<DataGridFeatures, TData>,
	tableElement: HTMLTableElement
) {
	const headerGroups = table.getHeaderGroups()
	const leafHeaders = headerGroups[headerGroups.length - 1]?.headers ?? []
	const headerRows = tableElement.querySelectorAll(':scope > thead > tr')
	const leafHeaderRow = headerRows[headerRows.length - 1]

	const leafHeaderCells = leafHeaderRow
		? Array.from(leafHeaderRow.querySelectorAll(':scope > th'))
		: []

	if (
		leafHeaders.length === 0 ||
		leafHeaderCells.length !== leafHeaders.length
	) {
		return false
	}

	const current = readContentSizing(table)
	const measured: ColumnContentSizingState = {}

	leafHeaders.forEach((header, index) => {
		const id = header.column.id

		const width = Math.ceil(
			leafHeaderCells[index].getBoundingClientRect().width
		)

		// Only a column pushed past its size tells us its content width; one at
		// (or squeezed below) its size just shows the size. Allow 1px rounding.
		if (width > header.column.getSize() + 1 && width > (current[id] ?? 0)) {
			measured[id] = width
		}
	})

	if (Object.keys(measured).length > 0) {
		table.setColumnContentSizing(old => {
			const next = { ...old }

			for (const [id, width] of Object.entries(measured)) {
				next[id] = Math.max(old[id] ?? 0, width)
			}

			return next
		})
	}

	return true
}

export const columnContentSizingFeature: TableFeature = {
	getInitialState: state => ({
		columnContentSizing: {},
		...state
	}),

	getDefaultTableOptions: table => ({
		onColumnContentSizingChange: makeStateUpdater('columnContentSizing', table)
	}),

	// Columns are rebuilt whenever `columns` changes; re-apply the minimums.
	initColumnInstanceData: column => {
		applyContentMinSize(
			column as unknown as Column<DataGridFeatures, RowData>,
			readContentSizing(
				column.table as unknown as Table<DataGridFeatures, RowData>
			)
		)
	},

	// Follow the state (including controlled `state.columnContentSizing`)
	// rather than only the setter, so every way of changing it is applied.
	initTableInstanceData: table => {
		const dataGridSizingTable = table as unknown as Table<
			DataGridFeatures,
			RowData
		>

		dataGridSizingTable.atoms.columnContentSizing?.subscribe(() =>
			syncContentMinSizes(dataGridSizingTable)
		)
	},

	constructTableAPIs: table => {
		const dataGridSizingTable = table as unknown as Table<
			DataGridFeatures,
			RowData
		>

		assignTableAPIs('columnContentSizingFeature', table, {
			table_setColumnContentSizing: {
				fn: (updater: Updater<ColumnContentSizingState>) =>
					dataGridSizingTable.options.onColumnContentSizingChange?.(old =>
						functionalUpdate(updater, old)
					)
			},
			table_measureColumnContentSizes: {
				fn: (tableElement: HTMLTableElement) =>
					measureColumnContentSizes(dataGridSizingTable, tableElement)
			}
		})
	}
}
