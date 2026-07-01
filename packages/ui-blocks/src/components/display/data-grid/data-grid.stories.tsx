import React from 'react'

import type {
	PaginationState,
	SortingState,
	ColumnDef
} from '@tanstack/react-table'

import { faker } from '@faker-js/faker'
import { TanStackDevtools } from '@tanstack/react-devtools'
import {
	keepPreviousData,
	QueryClient,
	QueryClientProvider,
	useQuery
} from '@tanstack/react-query'
import { tableDevtoolsPlugin } from '@tanstack/react-table-devtools'
import { format } from 'date-fns'
import { expect, screen, waitFor, within } from 'storybook/test'

import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@awesome-tools/ui'

import { MoreHorizontal } from 'lucide-react'

import preview from '#.storybook/preview'
import {
	type DataGridFeatures,
	DataGrid,
	ColumnAdvancedFilter,
	ColumnFilter,
	DATA_GRID_CELL,
	DataGridTableExport,
	SortFilter,
	ViewFilter,
	createAppColumnHelper
} from '#blocks'

import { DataGridPagination } from './data-grid-pagination'
import { DataGridTable } from './data-grid-table'

const queryClient = new QueryClient()

const meta = preview.meta({
	title: 'Components/Display/DataGrid',
	component: DataGrid,
	excludeStories: ['makeData', 'fetchData', 'columns'],
	decorators: [
		Story => (
			<div className="mx-auto max-inline-275">
				<QueryClientProvider client={queryClient}>
					<Story />
					<TanStackDevtools plugins={[tableDevtoolsPlugin()]} />
				</QueryClientProvider>
			</div>
		)
	]
})

export const Default = meta.story({
	render: () => {
		type Payment = {
			id: string
			amount: number
			status: 'pending' | 'processing' | 'success' | 'failed'
			email: string
		}

		const columns: ColumnDef<DataGridFeatures, Payment>[] = [
			{
				accessorKey: 'status',
				header: 'Status'
			},
			{
				accessorKey: 'email',
				// sortingFn: 'text',
				header: 'Email'
			},
			{
				accessorKey: 'amount',
				header: () => <div className="text-end">Amount</div>,
				cell: ({ row }) => {
					const amount = Number.parseFloat(row.getValue('amount'))

					const formatted = new Intl.NumberFormat('en-US', {
						style: 'currency',
						currency: 'USD'
					}).format(amount)

					return <div className="text-end font-medium">{formatted}</div>
				}
			},
			{
				id: 'actions',
				header: 'Actions',
				cell: ({ row }) => {
					const payment = row.original

					return (
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<Button className="p-0 block-8 inline-8" variant="ghost">
										<span className="sr-only">Open menu</span>
										<MoreHorizontal className="block-4 inline-4" />
									</Button>
								}
							/>
							<DropdownMenuContent align="end">
								<DropdownMenuGroup>
									<DropdownMenuLabel>Actions</DropdownMenuLabel>
									<DropdownMenuItem
										onClick={() => navigator.clipboard.writeText(payment.id)}
									>
										Copy payment ID
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem>View customer</DropdownMenuItem>
									<DropdownMenuItem>View payment details</DropdownMenuItem>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					)
				}
			}
		]

		const data: Payment[] = [
			{
				id: 'm5gr84i9',
				amount: 316,
				status: 'success',
				email: 'ken99@example.com'
			},
			{
				id: '3u1reuv4',
				amount: 242,
				status: 'success',
				email: 'Abe45@example.com'
			},
			{
				id: 'derv1ws0',
				amount: 837,
				status: 'processing',
				email: 'Monserrat44@example.com'
			},
			{
				id: '5kma53ae',
				amount: 874,
				status: 'success',
				email: 'Silas22@example.com'
			},
			{
				id: 'bhqecj4p',
				amount: 721,
				status: 'failed',
				email: 'carmella@example.com'
			}
		]

		return (
			<DataGrid columns={columns} data={data} debugAll debugKey="default">
				<DataGridTable />
			</DataGrid>
		)
	}
})

type Person = {
	firstName: string
	lastName: string
	age: number
	visits: number
	progress: number
	status: 'relationship' | 'complicated' | 'single'
	date: Date
	file: string
	language: string[]
	subRows?: Person[]
}

const range = (len: number) => {
	const arr: number[] = []

	for (let i = 0; i < len; i++) {
		arr.push(i)
	}

	return arr
}

const newPerson = (): Person => {
	return {
		firstName: faker.person.firstName(),
		lastName: faker.person.lastName(),
		age: faker.number.int(40),
		visits: faker.number.int(1000),
		progress: faker.number.int(100),
		status: faker.helpers.shuffle<Person['status']>([
			'relationship',
			'complicated',
			'single'
		])[0],
		date: new Date(faker.date.past()),
		file: faker.system.fileName(),
		language: faker.helpers.arrayElements(
			['English', 'French', 'Spanish', 'German', 'Chinese'],
			{
				min: 1,
				max: 4
			}
		)
	}
}

export function makeData(...lens: number[]) {
	const makeDataLevel = (depth = 0): Person[] => {
		const len = lens[depth]

		return range(len).map((_i): Person => {
			return Object.assign(newPerson(), {
				subRows: lens[depth + 1] ? makeDataLevel(depth + 1) : undefined
			})
		})
	}

	return makeDataLevel()
}

export const ColumnGrouping = meta.story({
	parameters: {
		a11y: {
			config: {
				rules: [{ id: 'empty-table-header', enabled: false }]
			}
		}
	},
	render: () => {
		const columnHelper = createAppColumnHelper<Person>()

		const columns = columnHelper.columns([
			columnHelper.group({
				header: 'Name',
				footer: props => props.column.id,
				columns: columnHelper.columns([
					columnHelper.accessor('firstName', {
						header: 'First Name',
						cell: info => info.getValue(),
						footer: props => props.column.id
					}),
					columnHelper.accessor(row => row.lastName, {
						id: 'lastName',
						cell: info => info.getValue(),
						header: () => <span>Last Name</span>,
						footer: props => props.column.id
					})
				])
			}),
			columnHelper.group({
				header: 'Info',
				footer: props => props.column.id,
				columns: columnHelper.columns([
					columnHelper.accessor('age', {
						header: () => 'Age',
						footer: props => props.column.id
					}),
					columnHelper.accessor('visits', {
						header: () => <span>Visits</span>,
						footer: props => props.column.id
					}),
					columnHelper.accessor('status', {
						header: 'Status',
						footer: props => props.column.id
					}),
					columnHelper.accessor('progress', {
						header: 'Profile Progress',
						footer: props => props.column.id
					})
				])
			})
		])

		return (
			<DataGrid
				columns={columns}
				data={makeData(10)}
				debugAll
				debugKey="column-grouping"
			>
				<DataGridTable />
			</DataGrid>
		)
	}
})

const columnHelper = createAppColumnHelper<Person>()

const columns = columnHelper.columns([
	columnHelper.accessor('firstName', {
		header: 'First Name',
		cell: info => info.getValue(),
		footer: props => props.column.id,
		meta: { label: 'First Name' }
	}),
	columnHelper.accessor(row => row.lastName, {
		id: 'lastName',
		cell: info => info.getValue(),
		header: () => <span>Last Name</span>,
		footer: props => props.column.id,
		meta: { label: 'Last Name' }
	}),
	columnHelper.accessor('age', {
		header: () => 'Age',
		footer: props => props.column.id,
		meta: { label: 'Age', type: DATA_GRID_CELL.Number }
	}),
	columnHelper.accessor('visits', {
		header: () => <span>Visits</span>,
		footer: props => props.column.id,
		meta: { label: 'Visits', type: DATA_GRID_CELL.Number }
	}),
	columnHelper.accessor('status', {
		header: 'Status',
		footer: props => props.column.id,
		meta: { type: DATA_GRID_CELL.Select }
	}),
	columnHelper.accessor('language', {
		header: 'Languages',
		footer: props => props.column.id,
		cell: ({ getValue }) => <span>{getValue().join(', ')}</span>,
		meta: {
			options: ['English', 'Spanish', 'French', 'German', 'Chinese'],
			type: DATA_GRID_CELL.MultiSelect
		}
	}),
	columnHelper.accessor('progress', {
		header: 'Profile Progress',
		footer: props => props.column.id,
		meta: { type: DATA_GRID_CELL.Number }
	}),
	columnHelper.accessor('date', {
		header: 'Date',
		footer: props => props.column.id,
		cell: info => format(info.getValue(), 'PP'),
		meta: { type: DATA_GRID_CELL.Date }
	}),
	columnHelper.accessor('file', {
		header: 'File',
		footer: props => props.column.id,
		meta: { type: DATA_GRID_CELL.File }
	}),
	columnHelper.display({
		id: 'actions',
		header: 'Actions',
		meta: { type: DATA_GRID_CELL.Actions },
		cell: () => {
			return (
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button className="justify-end" size="icon-xs" variant="ghost">
								<span className="sr-only">Open menu</span>
								<MoreHorizontal className="block-4 inline-4" />
							</Button>
						}
					/>
					<DropdownMenuContent align="end" className="min-inline-50">
						<DropdownMenuGroup>
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuItem
								onClick={() => navigator.clipboard.writeText('copied id')}
							>
								Copy payment ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem>View customer</DropdownMenuItem>
							<DropdownMenuItem>View payment details</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			)
		}
	})
])

export const ColumnPinning: ReturnType<typeof meta.story> = meta.story({
	render: function ColumnPinningRender() {
		const data = React.useMemo(() => makeData(10), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				debugAll
				debugKey="column-pinning"
			>
				<DataGridTable />
			</DataGrid>
		)
	},
	play: async ({ canvas, userEvent }) => {
		const header = canvas.getByRole('columnheader', { name: /Last Name/ })

		await userEvent.click(
			within(header).getByRole('button', { name: 'trigger column actions' })
		)

		await userEvent.click(
			await screen.findByRole('menuitem', { name: 'Pin to right' })
		)

		await expect(canvas.getAllByRole('columnheader').at(-1)).toHaveTextContent(
			'Last Name'
		)

		await expect(
			canvas.getAllByRole('row')[1].lastElementChild
		).toHaveAttribute('data-cell-id', '0_lastName')
	}
})

export const RowSelection: ReturnType<typeof meta.story> = meta.story({
	render: function RowSelectionRender() {
		const data = React.useMemo(() => makeData(10), [])

		return (
			<DataGrid columns={columns} data={data} debugAll debugKey="row-selection">
				<DataGridTable />
			</DataGrid>
		)
	},
	play: async ({ canvas, userEvent }) => {
		const all = canvas.getByRole('checkbox', { name: 'Select all rows' })
		const rows = canvas.getAllByRole('checkbox', { name: 'Select this row' })
		await userEvent.click(rows[0])
		await expect(rows[0]).toBeChecked()

		await expect(rows[0].closest('tr')).toHaveAttribute(
			'data-state',
			'selected'
		)

		await expect(all).toBePartiallyChecked()
		await userEvent.click(all)
		await expect(all).toBeChecked()
		await expect(rows[1]).toBeChecked()
		await userEvent.click(all)
		await expect(rows[0]).not.toBeChecked()
	}
})

export const ClientSidePagination = meta.story({
	render: function ClientSidePaginationRender() {
		const data = React.useMemo(() => makeData(98), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				debugAll
				debugKey="client-side-pagination"
			>
				<div className="flex flex-col gap-5">
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

export const ManyPagesPagination = meta.story({
	render: function ManyPagesPaginationRender() {
		const data = React.useMemo(() => makeData(10000), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				debugAll
				debugKey="many-pages-pagination"
			>
				<div className="flex flex-col gap-5">
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

export const Scrollable = meta.story({
	render: function ScrollableRender() {
		const data = React.useMemo(() => makeData(200), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				initialState={{
					pagination: {
						pageIndex: 0,
						pageSize: 20
					}
				}}
				debugAll
				debugKey="scrollable"
			>
				<div className="flex flex-col gap-5 max-block-150">
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

export const SortViewFilters: ReturnType<typeof meta.story> = meta.story({
	render: function SortViewFiltersRender() {
		const data = React.useMemo(() => makeData(200), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				enableColumnPinning
				enableRowSelection
				debugAll
				debugKey="sort-view-filters"
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex gap-2 self-end">
						<SortFilter />
						<ViewFilter />
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'View columns' }))
		const option = await screen.findByRole('option', { name: 'First Name' })
		await userEvent.click(option)
		await expect(option).toHaveAttribute('data-checked', 'false')

		await expect(
			canvas.queryByRole('columnheader', { name: /First Name/ })
		).not.toBeInTheDocument()

		await userEvent.click(option)
		await expect(option).toHaveAttribute('data-checked', 'true')

		await expect(
			canvas.getByRole('columnheader', { name: /First Name/ })
		).toBeInTheDocument()
	}
})

export const ColumnFilters = meta.story({
	render: function ColumnFiltersRender() {
		const data = React.useMemo(() => makeData(200), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				debugAll
				debugKey="column-filters"
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex gap-2 self-end">
						<ColumnFilter />
						<SortFilter />
						<ViewFilter />
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

async function fetchData(
	options: { pageIndex: number; pageSize: number },
	seed?: number
) {
	await new Promise(r => {
		setTimeout(r, 500)
	})

	if (seed !== undefined) {
		faker.seed(seed)
	}

	const data = makeData(200)

	return {
		rows: data.slice(
			options.pageIndex * options.pageSize,
			(options.pageIndex + 1) * options.pageSize
		),
		pageCount: Math.ceil(data.length / options.pageSize),
		rowCount: data.length
	}
}

export const ServerSideSorting: ReturnType<typeof meta.story> = meta.story({
	render: function ServerSideSortingRender() {
		const [sorting, setSorting] = React.useState<SortingState>([])

		const { data } = useQuery({
			queryKey: ['server-side-sorting', sorting],
			queryFn: async () => {
				const names = ['Mia', 'Ada', 'Zoe']

				if (sorting.length) {
					names.sort()
					if (sorting[0].desc) names.reverse()
				}

				return names.map(firstName => ({ firstName }))
			},
			placeholderData: keepPreviousData
		})

		// Keep the child stable so only subscriptions can refresh the rows.
		const table = React.useMemo(() => <DataGridTable />, [])

		return (
			<DataGrid
				columns={[{ accessorKey: 'firstName', header: 'First Name' }]}
				data={data ?? []}
				manualSorting
				state={{ sorting }}
				onSortingChange={setSorting}
			>
				{table}
			</DataGrid>
		)
	},
	play: async ({ canvas, userEvent }) => {
		await canvas.findByRole('cell', { name: 'Mia' })
		const header = canvas.getByText('First Name')
		const firstName = () => canvas.getAllByRole('row')[1]
		await userEvent.click(header)
		await waitFor(() => expect(firstName()).toHaveTextContent('Ada'))
		await userEvent.click(header)
		await waitFor(() => expect(firstName()).toHaveTextContent('Zoe'))
	}
})

export const ServerSidePagination = meta.story({
	render: function ServerSidePaginationRender() {
		const [pagination, setPagination] = React.useState<PaginationState>({
			pageIndex: 0,
			pageSize: 10
		})

		const dataQuery = useQuery({
			queryKey: ['data', pagination],
			queryFn: () => fetchData(pagination),
			placeholderData: keepPreviousData // don't have 0 rows flash while changing pages/loading next page
		})

		const defaultData = React.useMemo(() => [], [])

		return (
			<DataGrid
				columns={columns}
				data={dataQuery.data?.rows ?? defaultData}
				isLoading={dataQuery.isPlaceholderData}
				rowCount={dataQuery.data?.rowCount}
				manualPagination={true}
				state={{ pagination }}
				onPaginationChange={setPagination}
				debugAll
				debugKey="server-side-pagination"
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex gap-2 self-end">
						<ColumnFilter />
						<SortFilter />
						<ViewFilter />
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

export const Export = meta.story({
	render: function ExportRender() {
		const data = React.useMemo(() => makeData(200), [])

		return (
			<DataGrid
				columns={columns}
				data={data}
				initialState={{ pagination: { pageIndex: 0, pageSize: 20 } }}
				debugAll
				debugKey="export"
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex gap-2 self-end">
						<DataGridTableExport fileName="users" />
						<ColumnFilter />
						<SortFilter />
						<ViewFilter />
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})

export const AdvancedFilters: ReturnType<typeof meta.story> = meta.story({
	render: function AdvancedFiltersRender() {
		const dataQuery = useQuery({
			queryKey: ['data'],
			queryFn: () => fetchData({ pageIndex: 0, pageSize: 500 }, 0),
			placeholderData: keepPreviousData // don't have 0 rows flash while changing pages/loading next page
		})

		const defaultData = React.useMemo(() => [], [])

		return (
			<DataGrid
				columns={columns}
				data={dataQuery.data?.rows ?? defaultData}
				isLoading={dataQuery.isPlaceholderData}
				debugKey="advanced-filters"
				debugAll
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex justify-between">
						<ColumnAdvancedFilter />
						<div className="flex gap-2 self-end">
							<ColumnFilter />
							<SortFilter />
							<ViewFilter />
						</div>
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	},
	play: async ({ canvas, userEvent }) => {
		const triggerFiltersBtn = within(
			canvas.getByRole('columnheader', { name: /First Name/ })
		).getByRole('button', { name: 'trigger filters' })

		await userEvent.click(triggerFiltersBtn)

		const trigger = await screen.findByRole('combobox', {
			name: 'Select an operator'
		})

		await userEvent.click(trigger)

		const list = await screen.findByRole('listbox')

		// A broken anchor only drifts after the first frames, so let it settle
		await new Promise(resolve => {
			setTimeout(resolve, 500)
		})

		await expect(
			Math.abs(
				list.getBoundingClientRect().left - trigger.getBoundingClientRect().left
			)
		).toBeLessThan(20)

		await userEvent.click(screen.getByRole('option', { name: 'Contains' }))
		await expect(trigger).toHaveTextContent('Contains')

		await userEvent.type(
			screen.getByRole('textbox', { name: 'filter value' }),
			'aly'
		)

		await expect(
			screen.getByRole('textbox', { name: 'filter value' })
		).toHaveValue('aly')

		const alyssa = await screen.findAllByRole('cell', { name: 'Alyssa' })
		const evalyn = await screen.findAllByRole('cell', { name: 'Evalyn' })

		await expect(
			screen.getByRole('textbox', { name: 'filter value' })
		).toHaveAttribute('placeholder', 'Search... (196)')

		await expect(alyssa).toHaveLength(1)
		await expect(evalyn).toHaveLength(1)

		await expect(alyssa[0]).toBeInTheDocument()
		await expect(evalyn[0]).toBeInTheDocument()

		const previousPageBtn = screen.getByRole('button', {
			name: 'Go to previous page'
		})

		const nextPageBtn = screen.getByRole('button', { name: 'Go to next page' })
		const firstPageBtn = screen.getByRole('button', { name: 'Go to page 1' })
		const secondPageBtn = screen.queryByRole('button', { name: 'Go to page 2' })

		await expect(previousPageBtn).toBeDisabled()
		await expect(nextPageBtn).toBeDisabled()
		await expect(firstPageBtn).toBeEnabled()
		await expect(secondPageBtn).not.toBeInTheDocument()

		const clearBtn = screen.getByRole('button', {
			name: 'clear the input value'
		})

		await userEvent.click(clearBtn)

		await expect(
			screen.getByRole('textbox', { name: 'filter value' })
		).toHaveValue('')

		const page20Btn = await screen.findByRole('button', {
			name: 'Go to page 20'
		})

		await expect(previousPageBtn).toBeDisabled()
		await expect(nextPageBtn).toBeEnabled()
		await expect(firstPageBtn).toBeEnabled()
		await expect(page20Btn).toBeInTheDocument()

		await userEvent.click(triggerFiltersBtn)
		await userEvent.click(nextPageBtn)
		await waitFor(() => expect(previousPageBtn).toBeEnabled())

		await expect(
			canvas.getByRole('button', { name: 'Go to page 2' })
		).toHaveAttribute('aria-current', 'page')

		await userEvent.click(previousPageBtn)
		await expect(firstPageBtn).toHaveAttribute('aria-current', 'page')
		await expect(previousPageBtn).toBeDisabled()
	}
})

export const FullClientSideGrid = meta.story({
	render: function FullClientSideGridRender() {
		const dataQuery = useQuery({
			queryKey: ['data'],
			queryFn: () => fetchData({ pageIndex: 0, pageSize: 500 }, 0),
			placeholderData: keepPreviousData // don't have 0 rows flash while changing pages/loading next page
		})

		const defaultData = React.useMemo(() => [], [])

		return (
			<DataGrid
				columns={columns}
				data={dataQuery.data?.rows ?? defaultData}
				isLoading={dataQuery.isPlaceholderData}
				debugKey="full-client-side-grid"
				debugAll
			>
				<div className="flex flex-col gap-5 max-block-150">
					<div className="flex justify-between">
						<ColumnAdvancedFilter />
						<div className="flex gap-2 self-end">
							<DataGridTableExport fileName="users" />
							<ColumnFilter />
							<SortFilter />
							<ViewFilter />
						</div>
					</div>
					<DataGridTable />
					<DataGridPagination />
				</div>
			</DataGrid>
		)
	}
})
