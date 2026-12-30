import React from 'react'

import { useSortable } from '@dnd-kit/react/sortable'
import { type RowData, flexRender, type Header } from '@tanstack/react-table'
import { cn } from 'cn'

import {
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Popover,
	PopoverContent,
	PopoverTrigger,
	TableHead,
	Tooltip,
	TooltipContent,
	TooltipTrigger
} from '@awesome-tools/ui'
import { toPascalCase } from '@awesome-tools/utils'

import { ChevronDownIcon } from '@animateicons/react/lucide/chevron-down-icon'
import { ListFilterIcon } from '@animateicons/react/lucide/list-filter-icon'
import { Pin, PinOff, XIcon, EyeOff } from 'lucide-react'

import { type DataGridFeatures, useDataGrid } from '../data-grid'
import {
	type FilterValue,
	DATA_GRID_CELL,
	DataGridFilterContent,
	isEmpty
} from '../data-grid-filters'
import useDataGridSubscription from '../use-data-grid-subscription'
import DataGridHeaderIcon, {
	getDataGridSortIcon,
	Sort
} from './data-grid-header-icon'

function DataGridHeaderImpl<TData extends RowData>({
	header
}: {
	header: Header<DataGridFeatures, TData>
}) {
	'use no memo'

	const table = useDataGrid()

	useDataGridSubscription(
		'sorting',
		'columnFilters',
		'columnPinning',
		'columnResizing'
	)

	const column = header.column
	const cellType = column.cellType

	const pinLeft = () => column.pin('start')
	const pinRight = () => column.pin('end')
	const unpin = () => column.pin(false)

	const { ref, handleRef, isDragging } = useSortable({
		id: column.id,
		index: header.index,
		group: 'columns'
	})

	const canHide = column.getCanHide()
	const canPin = column.getCanPin()
	const canFilter = column.getCanFilter() && cellType !== DATA_GRID_CELL.Actions
	const canSort = column.getCanSort() && cellType !== DATA_GRID_CELL.Actions

	const shouldShowOnlyTitle =
		cellType === DATA_GRID_CELL.RowNumber ||
		(!canFilter && !canSort && !canHide && !canPin)

	const pinnedTo = column.getIsPinned()
	const sortDirection = column.getIsSorted()

	const onSortingChange = (direction: Sort) =>
		column.toggleSorting(direction === Sort.DESC, true)

	const isColumnFiltered = column.getIsFiltered()

	const resetColumnFilter = React.useCallback(
		(open: boolean) => {
			const filters = column.getFilters()
			const filterValue = column.getFilterValue() as FilterValue

			if (open) {
				table.resetColumnAdvancedFilters()

				if (!filterValue?.value && !filterValue?.operator) {
					column.setFilterValue((prev: FilterValue) => ({
						...prev,
						operator: filters[0].operator,
						value: '',
						type: cellType
					}))
				}
			} else {
				if (isColumnFiltered && isEmpty(filterValue.value)) {
					column.setFilterValue(undefined)
				}
			}
		},
		[column, cellType, table, isColumnFiltered]
	)

	const updateFilter = React.useCallback(
		(updates: Partial<FilterValue>) => {
			column.setFilterValue((prev: FilterValue) => ({
				...prev,
				...updates
			}))
		},
		[column]
	)

	const className = cn({
		'opacity-40': isDragging,
		'z-1': isDragging
	})

	const style = {
		inlineSize: `calc(var(--header-${header?.id}-size) * 1px)`
	}

	const resizeHandler = (event: React.MouseEvent | React.TouchEvent) => {
		event.stopPropagation()
		header.getResizeHandler()(event)
	}

	const resizingProps = {
		onDoubleClick: () => header.column.resetSize(),
		onMouseDown: resizeHandler,
		onTouchStart: resizeHandler
	}

	const clearSorting = () => column.clearSorting()

	if (header.subHeaders.length >= 1) {
		return (
			<TableHead
				style={style}
				className={cn(
					className,
					'relative border-s-0 border-e border-bs-0 border-be text-center'
				)}
				colSpan={header.colSpan}
				key={header.id}
			>
				{header.isPlaceholder
					? null
					: flexRender(column.columnDef.header, header.getContext())}
				<div
					{...resizingProps}
					className={cn(
						'absolute inset-e-0 inset-bs-0 cursor-col-resize touch-none select-none block-full inline-1.25',
						{
							'bg-sidebar-ring': header.column.getIsResizing()
						}
					)}
				/>
			</TableHead>
		)
	}

	if (shouldShowOnlyTitle) {
		return (
			<TableHead
				style={style}
				className={cn(
					className,
					'relative border-s-0 border-e border-bs-0 border-be text-center text-xs text-muted-foreground'
				)}
				colSpan={header.colSpan}
				key={header.id}
			>
				{header.isPlaceholder ? null : (
					<span className="block truncate">
						{flexRender(column.columnDef.header, header.getContext())}
					</span>
				)}
				<div
					{...resizingProps}
					className={cn(
						'absolute inset-e-0 inset-bs-0 cursor-col-resize touch-none select-none block-full inline-1.25',
						{
							'bg-sidebar-ring': header.column.getIsResizing()
						}
					)}
				/>
			</TableHead>
		)
	}

	return (
		<TableHead
			style={style}
			className={cn(
				className,
				'relative border-s-0 border-e border-bs-0 border-be last:border-e-0'
			)}
			colSpan={header.colSpan}
			key={header.id}
			ref={ref}
		>
			<div className="flex items-center justify-between gap-2 min-inline-0">
				<div className="flex items-center min-inline-0">
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									className="cursor-grab"
									aria-label="change column order"
									size="icon-sm"
									variant="ghost"
									ref={handleRef}
								>
									<DataGridHeaderIcon
										cellType={cellType}
										className="text-muted-foreground"
									/>
								</Button>
							}
						/>
						<TooltipContent>
							{cellType === 'string' ? 'Text' : toPascalCase(cellType)}
						</TooltipContent>
					</Tooltip>

					{header.isPlaceholder ? null : (
						<Button
							className={cn('relative shrink ps-0 min-inline-0', {
								'cursor-pointer': canSort,
								'pointer-events-none cursor-auto': !canSort
							})}
							variant="ghost"
							onClick={column.getToggleSortingHandler()}
						>
							{flexRender(column.columnDef.header, header.getContext())}
							{getDataGridSortIcon({
								cellType,
								sortDirection,
								className:
									'text-muted-foreground absolute top-0 -right-1 translate-x-1/2 translate-y-1/2',
								size: 16
							})}
						</Button>
					)}
				</div>

				<div className="flex shrink-0 items-center gap-1">
					{canFilter && (
						<Popover onOpenChange={resetColumnFilter}>
							<PopoverTrigger
								className="relative"
								aria-label="trigger filters"
								render={
									isColumnFiltered ? (
										<Button variant="secondary" size="icon-xs">
											<ListFilterIcon
												className="text-muted-foreground"
												size={16}
											/>
											<Badge indicator="inset" variant="ghost">
												<div />
											</Badge>
										</Button>
									) : (
										<Button variant="link" size="icon-xs">
											<ListFilterIcon
												className="text-muted-foreground"
												size={18}
											/>
										</Button>
									)
								}
							/>
							<PopoverContent align="start" aria-label={`Filter ${column.id}`}>
								<DataGridFilterContent
									column={column}
									updateFilter={updateFilter}
									filteredFromHeader
								/>
							</PopoverContent>
						</Popover>
					)}

					<DropdownMenu>
						<DropdownMenuTrigger
							className="flex justify-between gap-1 inline-full"
							aria-label="trigger column actions"
						>
							<ChevronDownIcon className="text-muted-foreground" size={16} />
						</DropdownMenuTrigger>
						<DropdownMenuContent
							alignOffset={-8}
							className="min-inline-45"
							sideOffset={11}
						>
							{canSort && (
								<>
									{sortDirection === Sort.ASC ? (
										<DropdownMenuItem onClick={clearSorting}>
											<XIcon className="text-muted-foreground" />
											Remove sort asc
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem onClick={() => onSortingChange(Sort.ASC)}>
											{getDataGridSortIcon({
												cellType,
												sortDirection: Sort.ASC,
												className: 'text-muted-foreground',
												size: 16
											})}
											Sort asc
										</DropdownMenuItem>
									)}

									{sortDirection === Sort.DESC ? (
										<DropdownMenuItem onClick={clearSorting}>
											<XIcon className="text-muted-foreground" />
											Remove sort desc
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem
											onClick={() => onSortingChange(Sort.DESC)}
										>
											{getDataGridSortIcon({
												cellType,
												sortDirection: Sort.DESC,
												className: 'text-muted-foreground',
												size: 16
											})}
											Sort desc
										</DropdownMenuItem>
									)}
									<DropdownMenuSeparator />
								</>
							)}

							{canPin && (
								<>
									{pinnedTo === 'start' ? (
										<DropdownMenuItem onClick={unpin}>
											<PinOff className="text-muted-foreground" size={16} />
											Unpin from left
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem onClick={pinLeft}>
											<Pin className="text-muted-foreground" size={16} />
											Pin to left
										</DropdownMenuItem>
									)}

									{pinnedTo === 'end' ? (
										<DropdownMenuItem onClick={unpin}>
											<PinOff className="text-muted-foreground" size={16} />
											Unpin from right
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem onClick={pinRight}>
											<Pin className="text-muted-foreground" size={16} />
											Pin to right
										</DropdownMenuItem>
									)}
									<DropdownMenuSeparator />
								</>
							)}

							{canHide && (
								<DropdownMenuItem onClick={column.getToggleVisibilityHandler()}>
									<EyeOff className="text-muted-foreground" size={16} />
									Hide column
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
			<div
				{...resizingProps}
				className={cn(
					'absolute inset-e-0 inset-bs-0 cursor-col-resize touch-none select-none block-full inline-1.25',
					{
						'bg-sidebar-ring': header.column.getIsResizing()
					}
				)}
			/>
		</TableHead>
	)
}

const DataGridHeader = React.memo(DataGridHeaderImpl)

export default DataGridHeader
