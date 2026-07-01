import React from 'react'

import type { Column, RowData } from '@tanstack/react-table'
import type { DateRange } from 'react-day-picker'

import { format } from 'date-fns'

import {
	Badge,
	Button,
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxContent,
	ComboboxItem,
	ComboboxList,
	ComboboxValue,
	DebouncedInput,
	InputGroup,
	InputGroupButton,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	useComboboxAnchor
} from '@awesome-tools/ui'

import { CalendarIcon, ChevronDownIcon, XIcon } from 'lucide-react'

import { Calendar, type DataGridFeatures } from '#blocks'

import type { FilterValue } from './filters'

const getFilterOptions = <TData extends RowData>(
	column: Column<DataGridFeatures, TData>
) => {
	const configuredOptions = column.columnDef.meta?.options

	if (configuredOptions && configuredOptions.length > 0) {
		return Array.from(new Set(configuredOptions))
	}

	return Array.from(column.getFacetedUniqueValues().keys()) as string[]
}

const today = new Date()

export function DataGridMultiSelectFilter<TData extends RowData>({
	filterValue,
	column,
	updateValue,
	...props
}: React.ComponentProps<typeof Combobox> & {
	column: Column<DataGridFeatures, TData>
	filterValue: FilterValue
	updateValue: React.ComponentProps<typeof Combobox>['onValueChange']
}) {
	const anchor = useComboboxAnchor()

	const uniqueFilterValues = getFilterOptions(column)

	const handleValueChange: typeof updateValue = (value, eventDetails) => {
		if (Array.isArray(value) && value.length === 0) {
			updateValue?.('', eventDetails)
		} else {
			updateValue?.(value, eventDetails)
		}
	}

	const resetColumnFilter = () => {
		updateValue?.('', {} as Parameters<typeof updateValue>[1])
	}

	return (
		<Combobox
			multiple
			items={uniqueFilterValues}
			value={filterValue?.value || ''}
			onValueChange={handleValueChange}
			{...props}
		>
			<ComboboxChips ref={anchor} className="inline-full max-inline-xs">
				<ComboboxValue>
					{(values: string[]) => (
						<React.Fragment>
							{values?.length > 1 ? (
								<Tooltip>
									<TooltipTrigger
										render={
											<Badge variant="secondary" className="rounded-md">
												{values.length} selected
												<Button
													size="icon-xs"
													variant="ghost"
													onClick={resetColumnFilter}
												>
													<XIcon className="pointer-events-none" />
												</Button>
											</Badge>
										}
									/>
									<TooltipContent>{values.join(', ')}</TooltipContent>
								</Tooltip>
							) : (
								values?.map?.((value: string) => (
									<ComboboxChip key={value}>{value}</ComboboxChip>
								))
							)}
							<ComboboxChipsInput
								placeholder={`Search... (${uniqueFilterValues.length})`}
							/>
						</React.Fragment>
					)}
				</ComboboxValue>
			</ComboboxChips>
			<ComboboxContent anchor={anchor}>
				<ComboboxList>
					{(item: string) => (
						<ComboboxItem key={item} value={item}>
							{item}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	)
}

export function DataGridNumberFilter<TData extends RowData>({
	needRangeInput,
	updateValue,
	filterValue,
	column,
	...props
}: Partial<React.ComponentProps<typeof DebouncedInput>> & {
	needRangeInput?: boolean
	column: Column<DataGridFeatures, TData>
	filterValue: FilterValue
	updateValue: (value: unknown) => void
}) {
	const updateMinValue = React.useCallback(
		(minValue: number | '') => {
			updateValue([minValue, (filterValue?.value as [number, number])?.[1]])
		},
		[updateValue, filterValue]
	)

	const updateMaxValue = React.useCallback(
		(maxValue: number | '') => {
			updateValue([(filterValue?.value as [number, number])?.[0], maxValue])
		},
		[updateValue, filterValue]
	)

	const facetedMinMaxValues = column.getFacetedMinMaxValues()

	if (needRangeInput) {
		return (
			<div className="flex gap-4">
				<DebouncedInput
					{...props}
					slot="input-group"
					type="number"
					min={Number(facetedMinMaxValues?.[0] ?? '')}
					max={Number(facetedMinMaxValues?.[1] ?? '')}
					onChange={updateMinValue}
					onClear={() => updateMinValue('')}
					placeholder={`Min ${
						facetedMinMaxValues?.[0] !== undefined
							? `(${facetedMinMaxValues?.[0]})`
							: ''
					}`}
					value={(filterValue?.value as [number, number])?.[0]}
				/>
				<DebouncedInput
					{...props}
					slot="input-group"
					type="number"
					min={Number(facetedMinMaxValues?.[0] ?? '')}
					max={Number(facetedMinMaxValues?.[1] ?? '')}
					onChange={updateMaxValue}
					onClear={() => updateMaxValue('')}
					placeholder={`Max ${facetedMinMaxValues?.[1] ? `(${facetedMinMaxValues?.[1]})` : ''}`}
					value={(filterValue?.value as [number, number])?.[1]}
				/>
			</div>
		)
	}

	return (
		<DebouncedInput
			{...props}
			slot="input-group"
			type="number"
			min={Number(facetedMinMaxValues?.[0] ?? '')}
			max={Number(facetedMinMaxValues?.[1] ?? '')}
			onChange={updateValue}
			onClear={() => updateValue('')}
			placeholder="Type a number..."
			value={filterValue?.value as number}
		/>
	)
}

export function DataGridDateFilter({
	filterValue,
	needDateInput,
	updateValue
}: {
	filterValue: FilterValue
	needDateInput?: boolean
	updateValue: (value: unknown) => void
}) {
	const resetColumnFilter = (event: React.MouseEvent<HTMLButtonElement>) => {
		if (filterValue?.value) {
			event.stopPropagation()
		}

		updateValue('')
	}

	if (needDateInput) {
		const date = filterValue?.value as Date

		return (
			<Popover>
				<PopoverTrigger
					nativeButton={false}
					render={
						<InputGroup>
							<InputGroupButton className="flex-1 rounded-e-none font-normal min-inline-36 has-[>svg]:px-2">
								<CalendarIcon data-icon="inline-start" />
								{date ? format(date, 'PPP') : <span>Pick a date</span>}
								<ChevronDownIcon className="ms-auto" data-icon="inline-start" />
							</InputGroupButton>
							<InputGroupButton
								className="rounded-s-none"
								onClick={resetColumnFilter}
							>
								<XIcon />
							</InputGroupButton>
						</InputGroup>
					}
				/>
				<PopoverContent>
					<Calendar
						required
						captionLayout="dropdown"
						mode="single"
						onSelect={updateValue}
						selected={(filterValue?.value || today) as Date}
					/>
				</PopoverContent>
			</Popover>
		)
	}

	const range = filterValue?.value as DateRange

	return (
		<Popover>
			<PopoverTrigger
				nativeButton={false}
				render={
					<InputGroup>
						<InputGroupButton
							className="flex-1 font-normal min-inline-36"
							id="date-picker-range"
							variant="outline"
						>
							<CalendarIcon data-icon="inline-start" />
							{range?.from ? (
								range.to ? (
									<>
										{format(range.from, 'LLL dd, y')} -{' '}
										{format(range.to, 'LLL dd, y')}
									</>
								) : (
									format(range.from, 'LLL dd, y')
								)
							) : (
								<span>Pick a date range</span>
							)}
							<ChevronDownIcon className="ms-auto" data-icon="inline-start" />
						</InputGroupButton>
						<InputGroupButton
							className="rounded-s-none"
							onClick={resetColumnFilter}
						>
							<XIcon />
						</InputGroupButton>
					</InputGroup>
				}
			/>
			<PopoverContent>
				<Calendar
					required
					defaultMonth={range?.from}
					mode="range"
					numberOfMonths={2}
					onSelect={updateValue}
					selected={range}
				/>
			</PopoverContent>
		</Popover>
	)
}
