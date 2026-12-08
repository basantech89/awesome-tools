import { TableCell } from '@awesome-tools/ui'
import { Cell, flexRender, RowData } from '@tanstack/react-table'

import { cn } from '#blocks/lib/utils'

import { type DataGridFeatures } from './data-grid'

export default function DataGridCell<TData extends RowData>({
	cell,
	isDragging
}: {
	cell: Cell<DataGridFeatures, TData, unknown>
	isDragging?: boolean
}) {
	return (
		<TableCell
			className={cn(
				'border-r border-l first:min-w-10 first:border-l-0 last:border-r-0',
				{
					'opacity-40': isDragging
				}
			)}
			style={{
				width: `calc(var(--col-${cell.column.id}-size) * 1px)`
			}}
			key={cell.id}
		>
			{flexRender(cell.column.columnDef.cell, cell.getContext())}
		</TableCell>
	)
}
