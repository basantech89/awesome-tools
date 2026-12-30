import React from 'react'

import type { Column, RowData } from '@tanstack/react-table'

import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@awesome-tools/ui'
import { keys } from '@awesome-tools/utils'

import { CircleMinusIcon } from '@animateicons/react/lucide/circle-minus-icon'
import { CirclePlusIcon } from '@animateicons/react/lucide/circle-plus-icon'
import { GitBranchIcon } from '@animateicons/react/lucide/git-branch-icon'

import { type DataGridFeatures, useDataGrid } from '#blocks/components'

import type {
	BaseFilter,
	LogicalFilter
} from '../../data-grid-features/column-advanced-filters/column-advanced-filters'
import type { DataGridActionableCell } from '../filters'

import { LOGICAL_OPERATORS, isLogicalFilter } from '.'
import {
	AdvancedColumnFilterActions,
	ColumnFilterSlot
} from '../column-filter-actions'
import { ColumnFilterRow } from '../column-filter/column-filter-row'

type AdvancedColumnFilterRowProps<TData extends RowData> = {
	filterId: string
	rootId: string
	parentRef: React.RefObject<HTMLUListElement | null>
	getAvailableColumns: () => Column<DataGridFeatures, TData>[]
	getFilter: (filterId?: string) => LogicalFilter | BaseFilter
	columnsMap: Record<
		string,
		Column<DataGridFeatures, TData> & { label: string }
	>
}

function didFilterChange<TData extends RowData>(
	prevProps: AdvancedColumnFilterRowProps<TData>,
	nextProps: AdvancedColumnFilterRowProps<TData>,
	filterId: string
): boolean {
	const prevFilter = prevProps.getFilter(filterId)
	const nextFilter = nextProps.getFilter(filterId)

	const areLogicalFilters =
		isLogicalFilter(prevFilter) && isLogicalFilter(nextFilter)

	if (areLogicalFilters) {
		if (prevFilter.value !== nextFilter.value) {
			return true
		}

		if (prevFilter.childIds.length !== nextFilter.childIds.length) {
			return true
		}

		for (let idx = 0; idx < nextFilter.childIds.length; idx++) {
			const prevChildId = prevFilter.childIds[idx]
			const nextChildId = nextFilter.childIds[idx]

			if (prevChildId !== nextChildId) {
				return true
			}

			if (didFilterChange(prevProps, nextProps, nextChildId)) {
				return true
			}
		}

		return false
	}

	return prevFilter !== nextFilter
}

function InternalColumnAdvancedFilterRow<TData extends RowData>({
	filterId,
	getFilter,
	...props
}: AdvancedColumnFilterRowProps<TData>) {
	const table = useDataGrid()

	const filter = getFilter(filterId)

	const isLogical = isLogicalFilter(filter)
	// console.log('dd', filter)

	const updateAndOrOperator = (event: React.MouseEvent<HTMLElement>) => {
		const dataFilter = event.currentTarget.dataset
			.filter as unknown as LOGICAL_OPERATORS

		if (dataFilter) {
			table.setColumnAdvancedFilters(prev => ({
				...prev,
				nodes: {
					...prev.nodes,
					[filter.id]: {
						...prev.nodes[filter.id],
						value: dataFilter
					} as LogicalFilter
				}
			}))
		}
	}

	const columns = props.getAvailableColumns()

	const firstAvailableColumn = columns[0]
	const filters = firstAvailableColumn.getFilters()

	const id = React.useId()

	const addBasicFilter = () => {
		let parent = getFilter(filter.parentId) as LogicalFilter
		parent = isLogical ? filter : parent

		const newFilter = {
			id: `${parent.id}-basic-${parent.childIds.length}-${id}`,
			columnId: firstAvailableColumn.id,
			parentId: parent.id,
			depth: parent.depth + 1,
			value: {
				type: firstAvailableColumn.cellType as DataGridActionableCell,
				operator: filters[0].operator,
				value: ''
			}
		}

		const filterIdx = parent.childIds.indexOf(filterId)

		table.setColumnAdvancedFilters(prev => ({
			...prev,
			nodes: {
				...prev.nodes,
				[newFilter.id]: newFilter,
				[parent.id]: {
					...prev.nodes[parent.id],
					childIds: isLogical
						? [newFilter.id, ...parent.childIds]
						: [
								...parent.childIds.slice(0, filterIdx + 1),
								newFilter.id,
								...parent.childIds.slice(filterIdx + 1)
							]
				}
			}
		}))
	}

	const addLogicalFilter = () => {
		let parent = getFilter(filter.parentId) as LogicalFilter
		parent = isLogical ? filter : parent

		const newFilter = {
			id: `${parent.id}-logical-${parent.childIds.length}-${id}`,
			parentId: parent.id,
			childIds: [],
			value: LOGICAL_OPERATORS.AND,
			depth: parent.depth + 1
		}

		const filterIdx = parent.childIds.indexOf(filterId)

		table.setColumnAdvancedFilters(prev => ({
			...prev,
			nodes: {
				...prev.nodes,
				[newFilter.id]: newFilter,
				[parent.id]: {
					...prev.nodes[parent.id],
					childIds: isLogical
						? [newFilter.id, ...parent.childIds]
						: [
								...parent.childIds.slice(0, filterIdx + 1),
								newFilter.id,
								...parent.childIds.slice(filterIdx + 1)
							]
				}
			}
		}))
	}

	const removeFilter = () => {
		const parent = getFilter(filter.parentId)
		const isRoot = props.rootId === filter.id

		const root = getFilter(props.rootId) as LogicalFilter
		const isLastFilter = parent.id === props.rootId && root.childIds.length <= 1

		if (!(isRoot || isLastFilter)) {
			table.setColumnAdvancedFilters(prev => {
				const updatedNodes = { ...prev.nodes }
				delete updatedNodes[filter.id]

				if (isLogicalFilter(parent)) {
					updatedNodes[parent.id] = {
						...parent,
						childIds: parent.childIds.filter((id: string) => id !== filter.id)
					}
				}

				return {
					...prev,
					nodes: updatedNodes
				}
			})
		} else {
			table.resetColumnAdvancedFilters()
		}
	}

	const column =
		props.columnsMap[(filter as unknown as BaseFilter).columnId || '']

	return (
		<>
			<li
				className={
					isLogical ? 'flex justify-between' : 'flex flex-col gap-4 md:flex-row'
				}
				style={{ paddingLeft: filter.depth * 16 }}
			>
				{isLogical ? (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button variant="outline" className="px-6 inline-fit">
									{filter.value}
								</Button>
							}
						/>
						<DropdownMenuContent>
							{keys(LOGICAL_OPERATORS).map(andOrFilter => (
								<DropdownMenuItem
									key={andOrFilter}
									data-filter={andOrFilter}
									onClick={updateAndOrOperator}
								>
									{andOrFilter}
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				) : (
					<AdvancedColumnFilterActions filter={filter}>
						<ColumnFilterRow
							slot={ColumnFilterSlot.ADVANCED}
							getAvailableColumns={props.getAvailableColumns}
							column={column}
							filterValue={filter.value}
						/>
					</AdvancedColumnFilterActions>
				)}
				<div className="flex">
					<Button
						className="me-2 rounded-sm"
						size="icon-sm"
						variant="outline"
						onClick={addLogicalFilter}
					>
						<GitBranchIcon />
					</Button>
					<Button
						className="me-2 rounded-sm"
						size="icon-sm"
						variant="outline"
						onClick={addBasicFilter}
					>
						<CirclePlusIcon />
					</Button>
					<Button
						className="rounded-sm"
						size="icon-sm"
						variant="outline"
						onClick={removeFilter}
					>
						<CircleMinusIcon />
					</Button>
				</div>
			</li>

			{isLogical &&
				filter.childIds.map(childFilterId => (
					<ColumnAdvancedFilterRow
						{...props}
						key={childFilterId}
						filterId={childFilterId}
						getFilter={getFilter}
					/>
				))}
		</>
	)
}

export const ColumnAdvancedFilterRow = React.memo(
	InternalColumnAdvancedFilterRow,
	(prevProps, nextProps) => {
		if (
			prevProps.filterId !== nextProps.filterId ||
			prevProps.rootId !== nextProps.rootId ||
			prevProps.parentRef !== nextProps.parentRef ||
			prevProps.columnsMap !== nextProps.columnsMap ||
			prevProps.getAvailableColumns !== nextProps.getAvailableColumns
		) {
			return false
		}

		return !didFilterChange(prevProps, nextProps, nextProps.filterId)
	}
) as typeof InternalColumnAdvancedFilterRow
