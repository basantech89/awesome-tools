import type { Column, ColumnSort, RowData } from '@tanstack/react-table'

import { useIconHover } from '@animateicons/react'
import { ArrowDownAZIcon } from '@animateicons/react/lucide/arrow-down-a-z-icon'
import { ArrowDownZAIcon } from '@animateicons/react/lucide/arrow-down-z-a-icon'
import { ChevronsUpDownIcon } from '@animateicons/react/lucide/chevrons-up-down-icon'
import { GripVerticalIcon } from '@animateicons/react/lucide/grip-vertical-icon'
import { Trash2Icon } from '@animateicons/react/lucide/trash-2-icon'
import {
	Button,
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@awesome-tools/ui'
import { RestrictToVerticalAxis } from '@dnd-kit/abstract/modifiers'
import { RestrictToElement } from '@dnd-kit/dom/modifiers'
import { useSortable } from '@dnd-kit/react/sortable'
import React from 'react'

import { type DataGridFeatures,useDataGrid} from '#blocks';

const SORTABLE_MODIFIERS = [
	RestrictToVerticalAxis,
	RestrictToElement.configure({
		element: operation => operation.source?.element?.parentElement ?? null
	})
]

export default function SortableFilterRow<TData extends RowData>({
	index,
	sort,
	trigger,
	columns,
	...props
}: React.ComponentProps<'li'> & {
	index: number
	sort: ColumnSort
	trigger: string
	columns: (Column<DataGridFeatures, TData> & { label: string })[]
}) {
	const table = useDataGrid()

	const { ref, handleRef } = useSortable({
		id: sort.id,
		index,
		modifiers: SORTABLE_MODIFIERS
	})

	const updateSortingRow = React.useCallback(
		(updates: Partial<ColumnSort>) => {
			table.setSorting(prev => {
				if (!prev) {
					return prev
				}

				return prev.map(prevSort =>
					prevSort.id === sort.id ? { ...prevSort, ...updates } : prevSort
				)
			})
		},
		[table, sort.id]
	)

	const removeSortingRow = React.useCallback(() => {
		table.setSorting(prev => prev.filter(item => item.id !== sort.id))
	}, [table, sort.id])

	const SORT_ORDERS = [
		{ label: 'Asc', value: 'asc' },
		{ label: 'Desc', value: 'desc' }
	]

	const { ref: iconHoverRef, triggerProps } = useIconHover({ trigger: 'hover' })

	return (
		<li {...props} className="flex gap-4" ref={ref}>
			<Popover>
				<PopoverTrigger
					render={
						<Button
							className="justify-between min-inline-40"
							variant="outline"
							{...triggerProps}
						>
							<span className="truncate">{trigger}</span>
							<ChevronsUpDownIcon className="opacity-50" ref={iconHoverRef} />
						</Button>
					}
				/>
				<PopoverContent className="p-0 min-inline-40">
					<Command>
						<CommandInput placeholder="Search columns..." />
						<CommandList>
							<CommandEmpty>No columns found.</CommandEmpty>
							<CommandGroup>
								{columns.map(column => (
									<CommandItem
										className="[&>svg]:stroke-muted-foreground"
										key={column.id}
										onSelect={columnId => updateSortingRow({ id: columnId })}
										value={column.id}
									>
										<span className="truncate">{column.label}</span>
									</CommandItem>
								))}
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>

			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button className="min-inline-20" variant="outline">
							{sort.desc ? 'Desc' : 'Asc'}
							{sort.desc ? <ArrowDownZAIcon /> : <ArrowDownAZIcon />}
						</Button>
					}
				/>
				<DropdownMenuContent>
					{SORT_ORDERS.map(order => (
						<DropdownMenuCheckboxItem
							checked={sort.desc === (order.value === 'desc')}
							key={order.value}
							onCheckedChange={() =>
								updateSortingRow({ desc: order.value === 'desc' })
							}
						>
							{order.label}
						</DropdownMenuCheckboxItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>

			<Button
				className="shrink-0 rounded-sm block-8 inline-8"
				onClick={removeSortingRow}
				size="icon-sm"
				variant="outline"
			>
				<Trash2Icon />
			</Button>

			<Button
				className="shrink-0 rounded-sm block-8 inline-8"
				ref={handleRef}
				size="icon-sm"
				variant="outline"
			>
				<GripVerticalIcon isAnimated={false} />
			</Button>
		</li>
	)
}
