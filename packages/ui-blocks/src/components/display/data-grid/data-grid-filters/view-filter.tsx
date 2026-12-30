import { ToggleRightIcon } from '@animateicons/react/lucide/toggle-right-icon'
import {
	Button,
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@awesome-tools/ui'

import { useDataGrid } from '../data-grid'
import useDataGridSubscription from '../use-data-grid-subscription'

export function ViewFilter() {
	'use no memo'

	const table = useDataGrid()

	useDataGridSubscription('columnVisibility', 'columnOrder')
	const columns = table.getAllLeafColumns()

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						aria-label="View columns"
						className="justify-between font-normal"
						variant="outline"
					>
						<ToggleRightIcon className="text-muted-foreground" />
						View
					</Button>
				}
			/>

			<PopoverContent
				align="start"
				aria-label="Column visibility"
				className="p-0"
			>
				<Command>
					<CommandInput placeholder="Search columns..." />
					<CommandList>
						<CommandEmpty>No columns found.</CommandEmpty>
						<CommandGroup>
							{columns.map(column => (
								<CommandItem
									className="[&>svg]:stroke-muted-foreground"
									data-checked={column.getIsVisible()}
									key={column.id}
									onSelect={() =>
										column.toggleVisibility(!column.getIsVisible())
									}
								>
									<span className="truncate">{column.label}</span>
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	)
}
