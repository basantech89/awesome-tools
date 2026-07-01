'use client'

import { Button, buttonVariants } from '@awesome-tools/ui'
import { cn } from 'cn'
import {
	ChevronDownIcon,
	ChevronLeftIcon,
	ChevronRightIcon
} from 'lucide-react'
import * as React from 'react'
import {
	type ChevronProps,
	type RootProps,
	type DayButton,
	DayPicker,
	getDefaultClassNames,
	type Locale,
	type WeekNumberProps} from 'react-day-picker';

type CalendarComponent<Props> = (props: Props) => React.JSX.Element

const CalendarContext = React.createContext<{
	locale?: Partial<Locale>
}>({})

const CalendarRoot: CalendarComponent<RootProps> = ({
	className,
	rootRef,
	...props
}) => (
	<div
		className={cn(className)}
		data-slot="calendar"
		ref={rootRef}
		{...props}
	/>
)

const CalendarChevron: CalendarComponent<ChevronProps> = ({
	className,
	orientation,
	...props
}) => {
	if (orientation === 'left') {
		return (
			<ChevronLeftIcon
				className={cn('cn-rtl-flip block-4 inline-4', className)}
				{...props}
			/>
		)
	}

	if (orientation === 'right') {
		return (
			<ChevronRightIcon
				className={cn('cn-rtl-flip block-4 inline-4', className)}
				{...props}
			/>
		)
	}

	return (
		<ChevronDownIcon className={cn('block-4 inline-4', className)} {...props} />
	)
}

function CalendarDayButton({
	className,
	day,
	modifiers,
	...props
}: React.ComponentProps<typeof DayButton>) {
	const { locale } = React.useContext(CalendarContext)
	const defaultClassNames = getDefaultClassNames()

	const ref = React.useRef<HTMLButtonElement>(null)

	React.useEffect(() => {
		if (modifiers.focused) {
			ref.current?.focus()
		}
	}, [modifiers.focused])

	return (
		<Button
			className={cn(
				'relative isolate z-10 flex aspect-square flex-col gap-1 border-0 leading-none font-normal block-auto inline-full min-inline-(--cell-size) group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-e-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-s-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70',
				defaultClassNames.day,
				className
			)}
			data-day={day.date.toLocaleDateString(locale?.code)}
			data-range-end={modifiers.range_end}
			data-range-middle={modifiers.range_middle}
			data-range-start={modifiers.range_start}
			data-selected-single={
				modifiers.selected &&
				!modifiers.range_start &&
				!modifiers.range_end &&
				!modifiers.range_middle
			}
			size="icon"
			variant="ghost"
			{...props}
		/>
	)
}

const CalendarWeekNumber: CalendarComponent<WeekNumberProps> = ({
	children,
	scope: _scope,
	...props
}) => (
	<td {...props}>
		<div className="flex items-center justify-center text-center block-(--cell-size) inline-(--cell-size)">
			{children}
		</div>
	</td>
)

function Calendar({
	className,
	classNames,
	showOutsideDays = true,
	captionLayout = 'label',
	buttonVariant = 'ghost',
	locale,
	formatters,
	components,
	...props
}: React.ComponentProps<typeof DayPicker> & {
	buttonVariant?: React.ComponentProps<typeof Button>['variant']
}) {
	const defaultClassNames = getDefaultClassNames()
	const calendarContextValue = React.useMemo(() => ({ locale }), [locale])

	return (
		<CalendarContext value={calendarContextValue}>
			<DayPicker
				captionLayout={captionLayout}
				className={cn(
					'group/calendar bg-background p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent',
					String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
					String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
					className
				)}
				classNames={{
					root: cn('inline-fit', defaultClassNames.root),
					months: cn(
						'relative flex flex-col gap-4 md:flex-row',
						defaultClassNames.months
					),
					month: cn('flex flex-col gap-4 inline-full', defaultClassNames.month),
					nav: cn(
						'absolute inset-x-0 inset-bs-0 flex items-center justify-between gap-1 inline-full',
						defaultClassNames.nav
					),
					button_previous: cn(
						buttonVariants({ variant: buttonVariant }),
						'p-0 select-none block-(--cell-size) inline-(--cell-size) aria-disabled:opacity-50',
						defaultClassNames.button_previous
					),
					button_next: cn(
						buttonVariants({ variant: buttonVariant }),
						'p-0 select-none block-(--cell-size) inline-(--cell-size) aria-disabled:opacity-50',
						defaultClassNames.button_next
					),
					month_caption: cn(
						'flex items-center justify-center px-(--cell-size) block-(--cell-size) inline-full',
						defaultClassNames.month_caption
					),
					dropdowns: cn(
						'flex items-center justify-center gap-4 text-sm font-medium block-(--cell-size) inline-full',
						defaultClassNames.dropdowns
					),
					dropdown_root: cn(
						'cn-calendar-dropdown-root relative rounded-(--cell-radius)',
						defaultClassNames.dropdown_root
					),
					dropdown: cn(
						'absolute inset-0 bg-popover opacity-0',
						defaultClassNames.dropdown
					),
					months_dropdown: cn(
						'cursor-pointer',
						defaultClassNames.months_dropdown
					),
					years_dropdown: cn(
						'cursor-pointer',
						defaultClassNames.years_dropdown
					),
					caption_label: cn(
						'font-medium select-none',
						captionLayout === 'label'
							? 'text-sm'
							: 'cn-calendar-caption-label flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:text-muted-foreground [&>svg]:block-3.5 [&>svg]:inline-3.5',
						defaultClassNames.caption_label
					),
					month_grid: cn(
						'border-collapse inline-full',
						defaultClassNames.month_grid
					),
					weekdays: cn('flex', defaultClassNames.weekdays),
					weekday: cn(
						'flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none',
						defaultClassNames.weekday
					),
					week: cn('mbs-2 flex inline-full', defaultClassNames.week),
					week_number_header: cn(
						'select-none inline-(--cell-size)',
						defaultClassNames.week_number_header
					),
					week_number: cn(
						'text-[0.8rem] text-muted-foreground select-none',
						defaultClassNames.week_number
					),
					day: cn(
						'group/day relative aspect-square rounded-(--cell-radius) p-0 text-center select-none block-full inline-full [&:last-child[data-selected=true]_button]:rounded-e-(--cell-radius)',
						props.showWeekNumber
							? '[&:nth-child(2)[data-selected=true]_button]:rounded-s-(--cell-radius)'
							: '[&:first-child[data-selected=true]_button]:rounded-s-(--cell-radius)',
						defaultClassNames.day
					),
					range_start: cn(
						'relative isolate z-0 rounded-s-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:inset-e-0 after:bg-muted after:inline-4',
						defaultClassNames.range_start
					),
					range_middle: cn('rounded-none', defaultClassNames.range_middle),
					range_end: cn(
						'relative isolate z-0 rounded-e-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:inset-s-0 after:bg-muted after:inline-4',
						defaultClassNames.range_end
					),
					today: cn(
						'rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none',
						defaultClassNames.today
					),
					outside: cn(
						'text-muted-foreground aria-selected:text-muted-foreground',
						defaultClassNames.outside
					),
					disabled: cn(
						'text-muted-foreground opacity-50',
						defaultClassNames.disabled
					),
					hidden: cn('invisible', defaultClassNames.hidden),
					...classNames
				}}
				components={{
					Root: CalendarRoot,
					Chevron: CalendarChevron,
					DayButton: CalendarDayButton,
					WeekNumber: CalendarWeekNumber,
					...components
				}}
				formatters={{
					formatMonthDropdown: date =>
						date.toLocaleString(locale?.code, { month: 'short' }),
					...formatters
				}}
				locale={locale}
				showOutsideDays={showOutsideDays}
				{...props}
			/>
		</CalendarContext>
	)
}

export { Calendar, CalendarDayButton }
