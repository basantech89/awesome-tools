import React from 'react'

import {
	Badge,
	Button,
	Popover,
	PopoverContent,
	PopoverTrigger,
	TypographyH5,
	TypographyMuted
} from '@awesome-tools/ui'

import { ListFilterIcon } from '@animateicons/react/lucide/list-filter-icon'
import { Trash2Icon } from '@animateicons/react/lucide/trash-2-icon'

import type { FilterValue } from '../filters'

import { useDataGrid } from '../../data-grid'
import useDataGridSubscription from '../../use-data-grid-subscription'
import {
	BasicColumnFilterActions,
	ColumnFilterSlot
} from '../column-filter-actions'
import {
	ColumnFilterRow,
	type ColumnFilterRowFilter
} from './column-filter-row'

export function ColumnFilter() {
	const table = useDataGrid()

	const { columnFilters } = useDataGridSubscription('columnFilters')
	const columns = table.getAllLeafColumns()

	const { availableColumns, columnsMap } = React.useMemo(() => {
		const filteringIds = new Set(columnFilters.map(filter => filter.id))

		const availableColumns: (typeof columns)[number][] = []
		const columnsMap: Record<string, (typeof columns)[number]> = {}

		columns.forEach(column => {
			if (!column.getCanFilter()) {
				return
			}

			columnsMap[column.id] = column

			if (!filteringIds.has(column.id)) {
				availableColumns.push(column)
			}
		})

		return { availableColumns, columnsMap }
	}, [columns, columnFilters])

	const availableColumnsRef = React.useRef(availableColumns)

	const getAvailableColumns = React.useCallback(
		() => availableColumnsRef.current,
		[]
	)

	const triggerFilter = React.useCallback(() => {
		const firstAvailableColumn = availableColumns[0]
		const filters = firstAvailableColumn.getFilters()

		table.resetColumnAdvancedFilters()

		table.setColumnFilters(prev => [
			...prev,
			{
				id: firstAvailableColumn.id,
				value: {
					type: firstAvailableColumn.cellType,
					operator: filters[0].operator,
					value: ''
				}
			}
		])
	}, [table, availableColumns])

	const resetFilters = React.useCallback(
		() => table.setColumnFilters(table.initialState.columnFilters),
		[table]
	)

	const removeFilterRow = React.useCallback(
		(event: React.MouseEvent<HTMLButtonElement>) => {
			const filterId = event.currentTarget.dataset.filterId

			if (filterId) {
				table.setColumnFilters(prev =>
					prev.filter(item => item.id !== filterId)
				)
			}
		},
		[table]
	)

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						aria-label="Toggle columns"
						className="justify-between font-normal"
						variant="outline"
					>
						<ListFilterIcon className="text-muted-foreground [&_svg]:block-3! [&_svg]:inline-3!" />
						Filter
						{columnFilters.length > 0 && (
							<Badge
								className="rounded-[3.5px] px-[5.12px] font-mono text-[10.4px] font-normal block-[18.24px]"
								variant="outline"
							>
								{columnFilters.length}
							</Badge>
						)}
					</Button>
				}
			/>
			<PopoverContent align="start" side="inline-end" className="inline-fit">
				<div className="flex flex-col gap-1">
					<TypographyH5>
						{columnFilters.length > 0 ? 'Filters' : 'No filters applied'}
					</TypographyH5>
					<TypographyMuted>
						{columnFilters.length > 0 ? 'Modify' : 'Add'} filters to refine your
						rows
					</TypographyMuted>
					{columnFilters.length > 0 && (
						<ul className="flex flex-col gap-2 overflow-y-auto pbs-2 max-block-[30vh]">
							{columnFilters.map(filter => (
								<li key={filter.id} className="flex flex-col gap-4 md:flex-row">
									<BasicColumnFilterActions
										filter={filter as ColumnFilterRowFilter}
									>
										<ColumnFilterRow
											slot={ColumnFilterSlot.BASIC}
											getAvailableColumns={getAvailableColumns}
											column={columnsMap[filter.id]}
											filterValue={filter.value as FilterValue}
										/>
									</BasicColumnFilterActions>
									<Button
										className="rounded-sm"
										data-filter-id={filter.id}
										onClick={removeFilterRow}
										size="icon-sm"
										variant="outline"
									>
										<Trash2Icon />
									</Button>
								</li>
							))}
						</ul>
					)}
				</div>
				<div className="mbs-2 flex gap-4">
					<Button
						disabled={availableColumns.length === 0}
						onClick={triggerFilter}
					>
						Add filter
					</Button>
					<Button
						disabled={columnFilters.length === 0}
						onClick={resetFilters}
						variant="outline"
					>
						Reset filters
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	)
}
