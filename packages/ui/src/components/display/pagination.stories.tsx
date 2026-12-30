import preview from '#.storybook/preview'

import {
	Field,
	FieldLabel,
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '..'
import {
	Pagination,
	PaginationButton,
	PaginationContent,
	PaginationEllipsis,
	PaginationNext,
	PaginationPrevious
} from './pagination'

const meta = preview.meta({
	title: 'Components/Display/Pagination',
	component: Pagination
})

export const Default = meta.story({
	render: () => (
		<Pagination>
			<PaginationContent>
				<PaginationPrevious />
				<PaginationButton>1</PaginationButton>
				<PaginationButton isActive>2</PaginationButton>
				<PaginationButton>3</PaginationButton>
				<PaginationEllipsis />
				<PaginationNext />
			</PaginationContent>
		</Pagination>
	)
})

export const WithSelect = meta.story({
	render: () => (
		<div className="flex items-center justify-between gap-4">
			<Field className="inline-fit" orientation="horizontal">
				<FieldLabel htmlFor="select-rows-per-page">Rows per page</FieldLabel>
				<Select defaultValue="25">
					<SelectTrigger className="inline-20" id="select-rows-per-page">
						<SelectValue />
					</SelectTrigger>
					<SelectContent align="start">
						<SelectGroup>
							<SelectItem value="10">10</SelectItem>
							<SelectItem value="25">25</SelectItem>
							<SelectItem value="50">50</SelectItem>
							<SelectItem value="100">100</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</Field>
			<Pagination className="mx-0 inline-auto">
				<PaginationContent>
					<PaginationPrevious />
					<PaginationNext />
				</PaginationContent>
			</Pagination>
		</div>
	)
})
