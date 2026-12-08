import type { Column, RowData } from '@tanstack/react-table'

import {
	Button,
	Combobox,
	ComboboxContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
	CommandBox,
	DebouncedInput
} from '@awesome-tools/ui'
import { ChevronsUpDown } from 'lucide-react'
import React from 'react'

import {
	DATA_GRID_CELL,
	DataGridFeatures,
	DataGridTableFilter,
	useTableContext
} from '#blocks'
import { cn } from '#blocks/lib/utils.js'

import {
	DataGridDateFilter,
	DataGridMultiSelectFilter,
	DataGridNumberFilter
} from './data-grid-filters'
import { type FilterValue, isDataGridActionableCell, Operator } from './filters'

export function DataGridFilterContent<TData extends RowData>({
	updateFilter,
	column,
	filterValue: filterValueProp
}: React.ComponentProps<typeof CommandBox> & {
	updateFilter: (updates: Partial<FilterValue>) => void
	column: Column<DataGridFeatures, TData>
	filterValue?: FilterValue
}) {
	const table = useTableContext()
	const filterValueRef = React.useRef(filterValueProp)

	const dataGridFilters = table.dataGridFilters

	const cellType = column.cellType
	const filters = column.getFilters()

	const filterValue = (filterValueProp ??
		column.getFilterValue()) as FilterValue

	const filtersForCellType = isDataGridActionableCell(cellType)
		? dataGridFilters[cellType]
		: {}

	const selectedOperator = filtersForCellType?.[filterValue?.operator]

	const filterNeedInput = selectedOperator?.needInput ?? true

	const updateOperator = React.useCallback(
		(newOperator: DataGridTableFilter<Operator> | null) => {
			updateFilter({ operator: newOperator?.operator as Operator, value: '' })
		},
		[updateFilter]
	)

	const updateValue = React.useCallback(
		(value: unknown) => {
			updateFilter({ value } as { value: string })
		},
		[updateFilter]
	)

	return (
		<>
			<Combobox items={filters} onValueChange={updateOperator} autoHighlight>
				<ComboboxTrigger
					aria-label="Select an operator"
					className={cn({
						'w-52': !!filterValueRef.current,
						'min-w-52': !filterValueRef.current
					})}
					render={
						<Button className="min-w-36 justify-between" variant="outline">
							<span className="truncate">
								<ComboboxValue />
							</span>
							<ChevronsUpDown className="opacity-50" />
						</Button>
					}
				/>
				<ComboboxContent className="p-0">
					<ComboboxInput placeholder="Search operators..." />
					<ComboboxList>
						{(item: DataGridTableFilter<Operator>) => (
							<ComboboxItem key={item.operator} value={item}>
								{item.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>

			{filterNeedInput &&
				(cellType === DATA_GRID_CELL.Number ? (
					<DataGridNumberFilter
						needRangeInput={selectedOperator?.needRangeInput}
						column={column}
						updateValue={updateValue}
					/>
				) : cellType === DATA_GRID_CELL.Select ? (
					<DataGridMultiSelectFilter
						column={column}
						updateValue={updateValue}
					/>
				) : cellType === DATA_GRID_CELL.MultiSelect ? (
					<DataGridMultiSelectFilter
						column={column}
						updateValue={updateValue}
					/>
				) : cellType === DATA_GRID_CELL.Date ? (
					<DataGridDateFilter
						column={column}
						needDateInput={selectedOperator?.needDateInput}
						updateValue={updateValue}
					/>
				) : (
					<DebouncedInput
						slot="input-group"
						onChange={updateValue}
						placeholder={`Search... (${column.getFacetedUniqueValues().size})`}
						value={(filterValue?.value as string) || ''}
						className="min-w-36"
					/>
				))}
		</>
	)
}
