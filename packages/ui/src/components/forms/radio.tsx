import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { cn } from 'cn'

import { CircleIcon } from 'lucide-react'

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
	return (
		<RadioGroupPrimitive
			className={cn('grid gap-3 inline-full', className)}
			data-slot="radio-group"
			{...props}
		/>
	)
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
	return (
		<RadioPrimitive.Root
			aria-label={props['aria-label'] ?? (props.value as string)}
			className={cn(
				'group/radio-group-item peer relative flex aspect-square shrink-0 cursor-pointer rounded-full border border-input text-primary shadow-xs outline-none block-4 inline-4 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
				className
			)}
			data-slot="radio-group-item"
			{...props}
		>
			<RadioPrimitive.Indicator
				className="flex items-center justify-center text-primary block-4 inline-4 group-aria-invalid/radio-group-item:text-destructive"
				data-slot="radio-group-indicator"
			>
				<CircleIcon className="absolute inset-s-1/2 inset-bs-1/2 -translate-1/2 fill-current block-2 inline-2 rtl:translate-x-1/2" />
			</RadioPrimitive.Indicator>
		</RadioPrimitive.Root>
	)
}

export { RadioGroup, RadioGroupItem }
