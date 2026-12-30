'use client'

import React from 'react'

import { RestrictToHorizontalAxis } from '@dnd-kit/abstract/modifiers'
import { move } from '@dnd-kit/helpers'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'
import { cn } from 'cn'

import {
	Table,
	TableBody,
	TableCell,
	TableHeader,
	TableRow
} from '@awesome-tools/ui'

import { useDataGrid } from './data-grid'
import DataGridCell from './data-grid-cell'
import DataGridHeader from './data-grid-header'
import useDataGridSubscription from './use-data-grid-subscription'

function ColumnPreview({ columnId }: { columnId: string }) {
	const table = useDataGrid()

	const header = table
		.getHeaderGroups()
		.flatMap(headerGroup => headerGroup.headers)
		.find(header => header.column.id === columnId)

	return (
		<div className="overflow-auto rounded-md border bg-white shadow-md dark:bg-gray-800">
			<Table>
				{header && (
					<TableHeader>
						<TableRow>
							<DataGridHeader header={header} />
						</TableRow>
					</TableHeader>
				)}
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

// Same transition dnd-kit uses for the sortable headers.
const COLUMN_SLIDE = {
	duration: 250,
	easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
}

/**
 * Slides body cells from their previous horizontal position to the new one
 * whenever the column order changes, matching the header animation.
 */
function useColumnReorderAnimation(
	bodyRef: React.RefObject<HTMLTableSectionElement | null>,
	columnOrder: string[]
) {
	const previousOrderRef = React.useRef(columnOrder)
	const offsetsRef = React.useRef(new Map<string, number>())

	React.useLayoutEffect(() => {
		const body = bodyRef.current

		if (!body) {
			return
		}

		const orderChanged = previousOrderRef.current !== columnOrder
		previousOrderRef.current = columnOrder

		const next = new Map<string, number>()

		for (const el of body.querySelectorAll<HTMLElement>('[data-cell-id]')) {
			const id = el.dataset.cellId as string
			const left = el.offsetLeft
			next.set(id, left)

			const previous = offsetsRef.current.get(id)

			if (orderChanged && previous !== undefined && previous !== left) {
				el.animate(
					[
						{ transform: `translateX(${previous - left}px)` },
						{ transform: 'none' }
					],
					COLUMN_SLIDE
				)
			}
		}

		offsetsRef.current = next
	})
}

function DataGridTableBody({ draggedColumnId }: { draggedColumnId: string }) {
	'use no memo'

	const table = useDataGrid()
	const bodyRef = React.useRef<HTMLTableSectionElement>(null)
	useColumnReorderAnimation(bodyRef, table.atoms.columnOrder.get())

	return (
		<TableBody ref={bodyRef}>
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
						className="text-center block-24"
						colSpan={table.getAllColumns().length}
					>
						No results.
					</TableCell>
				</TableRow>
			)}
		</TableBody>
	)
}

export function DataGridTable({
	className,
	isLoading,
	...props
}: React.ComponentProps<'div'> & {
	isLoading?: boolean
}) {
	'use no memo'

	const table = useDataGrid()

	const { columnResizing } = useDataGridSubscription(
		'sorting',
		'columnFilters',
		'columnAdvancedFilters',
		'pagination',
		'rowSelection',
		'columnOrder',
		'columnPinning',
		'columnVisibility',
		'columnResizing'
	)

	const [draggedColumnId, setDraggedColumnId] = React.useState('')
	const tableRef = React.useRef<HTMLTableElement>(null)
	const initialColumnOrderRef = React.useRef<string[]>([])

	const latestTableRef = React.useRef(table)

	/**
	 * Instead of re-rendering React on every resize tick, we subscribe to the
	 * table store OUTSIDE of React and write the column size CSS variables
	 * directly onto the <table> element. Header and data cells reference the
	 * variables, so the browser updates widths with zero React work per tick.
	 * (The core resize handler already coalesces pointer events to one state
	 * update per animation frame.)
	 */
	React.useLayoutEffect(() => {
		const latestTable = latestTableRef.current

		const writeColumnSizeVars = () => {
			const tableEl = tableRef.current

			if (!tableEl) {
				return
			}

			for (const header of latestTable.getFlatHeaders()) {
				tableEl.style.setProperty(
					`--header-${header.id}-size`,
					String(header.getSize())
				)

				tableEl.style.setProperty(
					`--col-${header.column.id}-size`,
					String(header.column.getSize())
				)
			}

			tableEl.style.inlineSize = `${latestTable.getTotalSize()}px`
		}

		writeColumnSizeVars() // initial paint

		const { unsubscribe } =
			latestTable.atoms.columnSizing.subscribe(writeColumnSizeVars)

		return () => unsubscribe()
	}, [])

	/**
	 * Whenever the rendered rows or columns change (paging, filtering, sorting,
	 * new data, showing a column), let the column content sizing feature record
	 * any column whose content made it wider than its size, and use that as its
	 * minimum. A resize then can't shrink a column below its content.
	 */
	const rows = table.getRowModel().rows

	React.useLayoutEffect(() => {
		const tableEl = tableRef.current

		if (rows.length === 0 || !tableEl) {
			return
		}

		latestTableRef.current.measureColumnContentSizes(tableEl)
	}, [rows])

	const isResizing = columnResizing.isResizingColumn

	return (
		<div
			className={cn('overflow-auto rounded-md border', className)}
			{...props}
		>
			<DragDropProvider
				modifiers={[RestrictToHorizontalAxis]}
				onDragEnd={event => {
					setDraggedColumnId('')

					if (event.canceled) {
						table.setColumnOrder(initialColumnOrderRef.current)
					}
				}}
				onDragOver={event => {
					// Reorder while dragging so header and body cells re-render in the
					// new position together and animate as one column.
					table.setColumnOrder(prev => move(prev, event))
				}}
				onDragStart={event => {
					initialColumnOrderRef.current = table.atoms.columnOrder.get()
					setDraggedColumnId(event.operation.source?.id as string)
				}}
			>
				<Table
					ref={tableRef}
					className={cn({ 'opacity-65': isLoading, 'table-fixed': isResizing })}
					style={{ inlineSize: table.getTotalSize() }}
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
					<DataGridTableBody draggedColumnId={draggedColumnId} />
				</Table>
				<DragOverlay>
					{source => <ColumnPreview columnId={source?.id as string} />}
				</DragOverlay>
			</DragDropProvider>
		</div>
	)
}
