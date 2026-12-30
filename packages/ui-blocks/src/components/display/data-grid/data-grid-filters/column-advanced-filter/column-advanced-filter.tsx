'use client'

import { SlidersHorizontalIcon } from '@animateicons/react/lucide/sliders-horizontal-icon'
import {
	Badge,
	Button,
	Popover,
	PopoverContent,
	PopoverTrigger,
	TypographyH5,
	TypographyMuted
} from '@awesome-tools/ui'
import { move } from '@dnd-kit/helpers'
import { DragDropProvider } from '@dnd-kit/react'
import React from 'react'

import { type LogicalFilter,useDataGrid} from '#blocks';

import { LOGICAL_OPERATORS } from '.'
import useDataGridSubscription from '../../use-data-grid-subscription'
import type { DataGridActionableCell } from '../filters'
import { ColumnAdvancedFilterRow } from './column-advanced-filter-row'

export function ColumnAdvancedFilter() {
	const table = useDataGrid()

	const areAdvancedFiltersDisabled =
		table.options.enableColumnAdvancedFilters === false

	const { columnAdvancedFilters } = useDataGridSubscription(
		'columnAdvancedFilters'
	)

	const columns = table.getAllLeafColumns()

	const listRef = React.useRef<HTMLUListElement>(null)

	const { filterableColumns, columnsMap } = React.useMemo(() => {
		const filterableColumns: (typeof columns)[0][] = []
		const columnsMap: Record<string, (typeof columns)[0]> = {}

		columns.forEach(column => {
			if (!column.getCanFilter()) {
				return
			}

			columnsMap[column.id] = column
			filterableColumns.push(column)
		})

		return { filterableColumns, columnsMap }
	}, [columns])

	const filterableColumnsRef = React.useRef(filterableColumns)

	const getAvailableColumns = React.useCallback(
		() => filterableColumnsRef.current,
		[]
	)

	const id = React.useId()
	const rootId = `logical-${id}`

	const addFilter = React.useCallback(() => {
		const firstAvailableColumn = filterableColumns[0]
		const filters = firstAvailableColumn.getFilters()

		if (!columnAdvancedFilters.rootId) {
			table.setColumnFilters([])
			const childId = `logical-0-basic-${id}`

			table.setColumnAdvancedFilters({
				rootId,
				nodes: {
					[rootId]: {
						id: rootId,
						value: LOGICAL_OPERATORS.AND,
						childIds: [childId],
						depth: 0
					},
					[childId]: {
						id: childId,
						parentId: rootId,
						columnId: firstAvailableColumn.id,
						depth: 1,
						value: {
							type: firstAvailableColumn.cellType as DataGridActionableCell,
							operator: filters[0].operator,
							value: ''
						}
					}
				}
			})
		} else {
			const childId = `${columnAdvancedFilters.rootId}-logical-${id}`

			table.setColumnAdvancedFilters(prev => ({
				...prev,
				nodes: {
					...prev.nodes,
					[prev.rootId]: {
						...prev.nodes[prev.rootId],
						childIds: [
							childId,
							...((prev.nodes[prev.rootId] as LogicalFilter)?.childIds || [])
						]
					},
					[childId]: {
						id: childId,
						parentId: columnAdvancedFilters.rootId,
						childIds: [],
						value: LOGICAL_OPERATORS.AND,
						depth: 1
					}
				}
			}))
		}
	}, [table, columnAdvancedFilters, filterableColumns, id, rootId])

	const resetFilters = React.useCallback(() => {
		table.resetColumnAdvancedFilters()
	}, [table])

	const filtersLength = Object.keys(columnAdvancedFilters.nodes).length

	const getFilter = React.useCallback(
		(filterId?: string) => columnAdvancedFilters.nodes[filterId || rootId],
		[columnAdvancedFilters, rootId]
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
						<SlidersHorizontalIcon className="text-muted-foreground block-3 inline-3" />
						Advanced Filter
						{filtersLength > 0 && (
							<Badge
								className="rounded-[3.5px] px-[5.12px] font-mono text-[10.4px] font-normal block-[18.24px]"
								variant="outline"
							>
								{filtersLength}
							</Badge>
						)}
					</Button>
				}
			/>
			<PopoverContent align="start" side="inline-end">
				<div className="flex flex-col gap-1">
					<TypographyH5>
						{filtersLength > 0 ? 'Filters' : 'No filters applied'}
					</TypographyH5>
					<TypographyMuted>
						{filtersLength > 0 ? 'Modify' : 'Add'} filters to refine your rows
					</TypographyMuted>
					{filtersLength > 0 && (
						<DragDropProvider
							onDragEnd={event => {
								table.setColumnFilters(prev => move(prev, event))
							}}
						>
							<ul
								className="flex flex-col gap-4 overflow-auto pbs-2 max-block-[50vh]"
								ref={listRef}
							>
								<ColumnAdvancedFilterRow
									parentRef={listRef}
									getAvailableColumns={getAvailableColumns}
									columnsMap={columnsMap}
									getFilter={getFilter}
									filterId={rootId}
									rootId={rootId}
								/>
							</ul>
						</DragDropProvider>
					)}
				</div>
				<div className="mbs-2 flex gap-4">
					<Button disabled={areAdvancedFiltersDisabled} onClick={addFilter}>
						Add filter
					</Button>
					<Button
						disabled={filtersLength === 0}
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
