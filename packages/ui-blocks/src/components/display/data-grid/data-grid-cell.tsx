import type React from 'react'

import { type Cell, type RowData, flexRender } from '@tanstack/react-table'
import { cn } from 'cn'

import { TableCell } from '@awesome-tools/ui'

import type { DataGridFeatures } from './data-grid'

export default function DataGridCell<TData extends RowData>({
	cell,
	isDragging,
	ref
}: {
	cell: Cell<DataGridFeatures, TData>
	isDragging?: boolean
	ref?: React.Ref<HTMLTableCellElement>
}) {
	return (
		<TableCell
			ref={ref}
			data-cell-id={cell.id}
			className={cn(
				'border-s border-e first:border-s-0 first:min-inline-10 last:border-e-0',
				{
					'opacity-40': isDragging
				}
			)}
			style={{
				inlineSize: `calc(var(--col-${cell.column.id}-size) * 1px)`
			}}
			key={cell.id}
		>
			{flexRender(cell.column.columnDef.cell, cell.getContext())}
		</TableCell>
	)
}
