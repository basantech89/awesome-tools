import React from 'react'

import type { Column, ColumnFilter, RowData } from '@tanstack/react-table'

import {
	Button,
	CommandBox,
	CommandBoxContent,
	CommandBoxList,
	CommandInput,
	PopoverTrigger
} from '@awesome-tools/ui'

import { useIconHover } from '@animateicons/react'
import { ChevronsUpDownIcon } from '@animateicons/react/lucide/chevrons-up-down-icon'

import type { DataGridFeatures } from '../../data-grid'
import type { FilterValue } from '../filters'

import {
	type ColumnFilterSlot,
	useColumnFilters
} from '../column-filter-actions'
import { DataGridFilterContent } from '../data-grid-filter-content'

export interface ColumnFilterRowFilter extends ColumnFilter {
	id: string
	value: FilterValue
}

function ColumnFilterRowInternal<TData extends RowData>({
	getAvailableColumns,
	column,
	slot,
	filterValue
}: React.ComponentProps<'li'> & {
	column: Column<DataGridFeatures, TData>
	getAvailableColumns: () => Column<DataGridFeatures, TData>[]
	slot: ColumnFilterSlot
	filterValue?: FilterValue
}) {
	const { updateColumn, updateFilter } = useColumnFilters<TData>(slot)
	const { ref, triggerProps } = useIconHover({ trigger: 'hover' })

	return (
		<>
			<CommandBox>
				<PopoverTrigger
					render={
						<Button
							className="justify-between inline-36"
							variant="outline"
							{...triggerProps}
						>
							<span className="truncate">{column.label}</span>
							<ChevronsUpDownIcon className="opacity-50" ref={ref} />
						</Button>
					}
				/>
				<CommandBoxContent className="p-0">
					<CommandInput placeholder="Search columns..." />
					<CommandBoxList
						emptyMessage="No columns found."
						items={getAvailableColumns().map(column => ({
							id: column.id,
							label: <span className="truncate">{column.label}</span>,
							value: column.id,
							onSelect: () => updateColumn(column),
							className: '[&>svg]:stroke-muted-foreground'
						}))}
					/>
				</CommandBoxContent>
			</CommandBox>

			<DataGridFilterContent
				column={column}
				updateFilter={updateFilter}
				filterValue={filterValue}
			/>
		</>
	)
}

const ColumnFilterRow = React.memo(
	ColumnFilterRowInternal
) as typeof ColumnFilterRowInternal

export { ColumnFilterRow }
