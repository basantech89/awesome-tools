import {
	Table,
	TableBody,
	TableCell,
	TableHeader,
	TableRow
} from '@awesome-tools/ui'
import { RestrictToHorizontalAxis } from '@dnd-kit/abstract/modifiers'
import { move } from '@dnd-kit/helpers'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'
import { RowData, type Table as TTable } from '@tanstack/react-table'
import React from 'react'

import { cn } from '#blocks/lib/utils'

import { DataGridFeatures, useTableContext } from './data-grid'
import DataGridCell from './data-grid-cell'
import DataGridHeader from './data-grid-header'

function ColumnPreview<TData extends RowData>({
	columnId
}: {
	columnId: string
}) {
	const table = useTableContext<TData>()
	const header = table
		.getHeaderGroups()
		.flatMap(headerGroup => headerGroup.headers)
		.find(header => header.column.id === columnId)

	return (
		<div className="overflow-auto rounded-md border bg-white shadow-md">
			<Table>
				<TableHeader>
					{header && <DataGridHeader header={header} />}
				</TableHeader>
				<TableBody>
					{table.getRowModel().rows.map(row => {
						const cell = row
							.getVisibleCells()
							.find(cell => cell.column.id === columnId)

						return (
							<TableRow key={row.id}>
								{cell && <DataGridCell cell={cell} />}
							</TableRow>
						)
					})}
				</TableBody>
			</Table>
		</div>
	)
}

function DataGridTableBody<TData extends RowData>({
	table,
	draggedColumnId
}: {
	table: TTable<DataGridFeatures, TData>
	draggedColumnId: string
}) {
	return (
		<TableBody>
			{table.getRowModel().rows?.length ? (
				table.getRowModel().rows.map(row => (
					<TableRow data-state={row.getIsSelected() && 'selected'} key={row.id}>
						{row.getVisibleCells().map(cell => (
							<DataGridCell
								key={cell.id}
								cell={cell}
								isDragging={draggedColumnId === cell.column.id}
							/>
						))}
					</TableRow>
				))
			) : (
				<TableRow>
					<TableCell
						className="h-24 text-center"
						colSpan={table.getAllColumns().length}
					>
						No results.
					</TableCell>
				</TableRow>
			)}
		</TableBody>
	)
}

const MemoizedDataGridTableBody = React.memo(
	DataGridTableBody,
	(prev, next) => prev.table.options.data === next.table.options.data
) as typeof DataGridTableBody

export function DataGridTable<TData extends RowData>({
	className,
	isLoading,
	...props
}: React.ComponentProps<'div'> & {
	isLoading?: boolean
}) {
	const table = useTableContext()
	const [draggedColumnId, setDraggedColumnId] = React.useState('')
	const tableRef = React.useRef<HTMLTableElement>(null)

	const [hasAutoSizedColumns, setHasAutoSizedColumns] = React.useState(false)
	const autoSizeAttemptsRef = React.useRef(0)
	const rowCount = table.getRowModel().rows.length

	// const headers = table.getFlatHeaders()
	// const columnSizeVars = React.useMemo(() => {
	// 	const colSizes: { [key: string]: number } = {}

	// 	for (let i = 0; i < headers.length; i++) {
	// 		const header = headers[i]
	// 		colSizes[`--header-${header.id}-size`] = header.getSize()
	// 		colSizes[`--col-${header.column.id}-size`] = header.column.getSize()
	// 	}

	// 	return colSizes
	// }, [headers])

	/**
	 * Instead of re-rendering React on every resize tick, we subscribe to the
	 * table store OUTSIDE of React and write the column size CSS variables
	 * directly onto the <table> element. Header and data cells reference the
	 * variables, so the browser updates widths with zero React work per tick.
	 * (The core resize handler already coalesces pointer events to one state
	 * update per animation frame.)
	 */
	React.useLayoutEffect(() => {
		const writeColumnSizeVars = () => {
			const tableEl = tableRef.current
			if (!tableEl) {
				return
			}

			for (const header of table.getFlatHeaders()) {
				tableEl.style.setProperty(
					`--header-${header.id}-size`,
					String(header.getSize())
				)

				tableEl.style.setProperty(
					`--col-${header.column.id}-size`,
					String(header.column.getSize())
				)
			}
			tableEl.style.width = `${table.getTotalSize()}px`
		}

		writeColumnSizeVars() // initial paint

		const { unsubscribe } =
			table.atoms.columnSizing.subscribe(writeColumnSizeVars)
		return () => unsubscribe()
	}, [])

	// React.useLayoutEffect(() => {
	// 	// Wait for real row data before measuring so async-loaded content
	// 	// (e.g. a data grid backed by a query) sizes columns from actual
	// 	// cell content instead of just the (often much shorter) header text.
	// 	if (hasAutoSizedColumns || rowCount === 0) {
	// 		return
	// 	}

	// 	let animationFrameId: number

	// 	const measure = () => {
	// 		if (!tableRef.current) {
	// 			return
	// 		}

	// 		const headerRows = tableRef.current.querySelectorAll('thead tr')
	// 		const leafHeaderRow = headerRows[headerRows.length - 1]
	// 		const headerGroups = table.getHeaderGroups()
	// 		const leafHeaders = headerGroups[headerGroups.length - 1]?.headers ?? []
	// 		const leafHeaderCells = leafHeaderRow
	// 			? Array.from(leafHeaderRow.querySelectorAll('th'))
	// 			: []

	// 		if (leafHeaderCells.length !== leafHeaders.length) {
	// 			if (autoSizeAttemptsRef.current < 5) {
	// 				autoSizeAttemptsRef.current += 1
	// 				animationFrameId = requestAnimationFrame(measure)
	// 			}
	// 			return
	// 		}

	// 		const measuredSizing: { [key: string]: number } = {}

	// 		leafHeaders.forEach((header, index) => {
	// 			const width = leafHeaderCells[index]?.getBoundingClientRect().width

	// 			if (width) {
	// 				measuredSizing[header.column.id] = Math.round(width)
	// 			}
	// 		})

	// 		table.setColumnSizing?.(prev => ({ ...measuredSizing, ...prev }))
	// 		// setMinColumnSizes(prev => ({ ...measuredSizing, ...prev }))
	// 		setHasAutoSizedColumns(true)
	// 	}

	// 	measure()

	// 	return () => cancelAnimationFrame(animationFrameId)
	// }, [table, hasAutoSizedColumns, rowCount])

	const isResizing = table.state.columnResizing.isResizingColumn

	return (
		<div
			className={cn('overflow-auto rounded-md border', className)}
			{...props}
		>
			<DragDropProvider
				modifiers={[RestrictToHorizontalAxis]}
				onDragEnd={event => {
					setDraggedColumnId('')
					if (!event.canceled) {
						table.setColumnOrder(prev => move(prev, event))
					}
				}}
				onDragStart={event =>
					setDraggedColumnId(event.operation.source?.id as string)
				}
			>
				<Table
					ref={tableRef}
					className={cn({
						'opacity-65': isLoading,
						'table-fixed': hasAutoSizedColumns
					})}
					style={{ width: table.getTotalSize() }}
				>
					<TableHeader>
						{table.getHeaderGroups().map(headerGroup => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map(header => (
									<DataGridHeader header={header} key={header.id} />
								))}
							</TableRow>
						))}
					</TableHeader>
					<DataGridTableBody table={table} draggedColumnId={draggedColumnId} />
					{isResizing ? (
						<MemoizedDataGridTableBody
							table={table}
							draggedColumnId={draggedColumnId}
						/>
					) : (
						<DataGridTableBody
							table={table}
							draggedColumnId={draggedColumnId}
						/>
					)}
				</Table>
				<DragOverlay>
					{source => <ColumnPreview<TData> columnId={source?.id as string} />}
				</DragOverlay>
			</DragDropProvider>
		</div>
	)
}
