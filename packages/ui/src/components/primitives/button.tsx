'use client'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

import { useButtonSound } from '../../hooks'

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 not-aria-[haspopup]:active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='block-'])]:block-4 [&_svg:not([class*='inline-'])]:inline-4",
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground hover:bg-primary/80',
				outline:
					'border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
				secondary:
					'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
				ghost:
					'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
				destructive:
					'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
				link: 'text-primary underline-offset-4 hover:underline'
			},
			size: {
				default:
					'gap-1.5 px-2.5 block-8 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2',
				xs: "gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs block-6 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='block-'])]:block-3 [&_svg:not([class*='inline-'])]:inline-3",
				sm: "gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] block-7 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='block-'])]:block-3.5 [&_svg:not([class*='inline-'])]:inline-3.5",
				lg: 'gap-1.5 px-2.5 block-9 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2',
				icon: 'block-8 inline-8',
				'icon-xs':
					"rounded-[min(var(--radius-md),10px)] block-6 inline-6 in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='block-'])]:block-3 [&_svg:not([class*='inline-'])]:inline-3",
				'icon-sm':
					'rounded-[min(var(--radius-md),12px)] block-7 inline-7 in-data-[slot=button-group]:rounded-lg',
				'icon-lg': 'block-9 inline-9'
			}
		},
		defaultVariants: {
			variant: 'default',
			size: 'default'
		}
	}
)

export type ButtonVariants = VariantProps<typeof buttonVariants>

function Button({
	className,
	variant = 'default',
	size = 'default',
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	const buttonRef = useButtonSound<HTMLButtonElement>()

	return (
		<ButtonPrimitive
			data-slot="button"
			ref={buttonRef}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	)
}

export { Button, buttonVariants }
