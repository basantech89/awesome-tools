import type { Column, RowData } from '@tanstack/react-table'

import { useIconHover } from '@animateicons/react'
import { ChevronsUpDownIcon } from '@animateicons/react/lucide/chevrons-up-down-icon'
import {
	type CommandBox,
	Button,
	Combobox,
	ComboboxContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
	DebouncedInput} from '@awesome-tools/ui';
import { cn } from 'cn'
import React from 'react'

import {
	type DataGridFeatures,
	type DataGridTableFilter,
	DATA_GRID_CELL,
	useDataGrid} from '#blocks';

import useDataGridSubscription from '../use-data-grid-subscription'
import {
	DataGridDateFilter,
	DataGridMultiSelectFilter,
	DataGridNumberFilter
} from './data-grid-filters'
import { type Operator,type FilterValue,isDataGridActionableCell } from './filters';

export function DataGridFilterContent<TData extends RowData>({
	updateFilter,
	column,
	filterValue: filterValueProp
}: React.ComponentProps<typeof CommandBox> & {
	updateFilter: (updates: Partial<FilterValue>) => void
	column: Column<DataGridFeatures, TData>
	filteredFromHeader?: boolean
	filterValue?: FilterValue
}) {
	const table = useDataGrid()

	const dataGridFilters = table.dataGridFilters

	const cellType = column.cellType
	const filters = column.getFilters()

	const { columnFilters } = useDataGridSubscription('columnFilters')

	const filterValue = (filterValueProp ??
		columnFilters.find(filter => filter.id === column.id)?.value) as FilterValue

	const filtersForCellType = isDataGridActionableCell(cellType)
		? dataGridFilters[cellType]
		: {}

	const selectedOperator = filtersForCellType?.[filterValue?.operator]
	const filterNeedInput = selectedOperator?.needInput ?? true

	const updateOperator = React.useCallback(
		(newOperator: DataGridTableFilter<Operator> | null) => {
			updateFilter({ operator: newOperator?.operator, value: '' })
		},
		[updateFilter]
	)

	const updateValue = React.useCallback(
		(value: unknown) => {
			updateFilter({ value } as { value: string })
		},
		[updateFilter]
	)

	const { ref, triggerProps } = useIconHover({ trigger: 'hover' })

	return (
		<>
			<Combobox items={filters} onValueChange={updateOperator} autoHighlight>
				<ComboboxTrigger
					aria-label="Select an operator"
					className={cn('min-inline-52', { 'inline-52': !!filterValueProp })}
					render={
						<Button
							className="justify-between"
							variant="outline"
							{...triggerProps}
						>
							<span className="truncate">
								<ComboboxValue>{selectedOperator?.label}</ComboboxValue>
							</span>
							<ChevronsUpDownIcon className="opacity-50" ref={ref} />
						</Button>
					}
				/>
				<ComboboxContent className="p-1">
					<ComboboxInput placeholder="Search operator..." />
					<ComboboxList>
						{(item: DataGridTableFilter<Operator>) => (
							<ComboboxItem
								key={item.operator}
								value={item}
								data-highlighted={item.operator === filterValue?.operator}
							>
								{item.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>

			{filterNeedInput &&
				(cellType === DATA_GRID_CELL.Number ? (
					<DataGridNumberFilter
						filterValue={filterValue}
						needRangeInput={selectedOperator?.needRangeInput}
						column={column}
						updateValue={updateValue}
						className="field-sizing-content"
					/>
				) : cellType === DATA_GRID_CELL.Select ||
				  cellType === DATA_GRID_CELL.MultiSelect ? (
					<DataGridMultiSelectFilter
						filterValue={filterValue}
						column={column}
						updateValue={updateValue}
					/>
				) : cellType === DATA_GRID_CELL.Date ? (
					<DataGridDateFilter
						filterValue={filterValue}
						needDateInput={selectedOperator?.needDateInput}
						updateValue={updateValue}
					/>
				) : (
					<DebouncedInput
						slot="input-group"
						aria-label="filter value"
						onChange={updateValue}
						onClear={() => updateValue('')}
						placeholder={`Search... (${column.getFacetedUniqueValues().size})`}
						value={(filterValue?.value as string) || ''}
						className="min-inline-36"
					/>
				))}
		</>
	)
}
