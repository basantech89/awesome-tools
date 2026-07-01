import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const badgeVariants = cva(
	'group/badge inline-flex shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all block-5 inline-fit focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:block-3! [&>svg]:inline-3!',
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
				secondary:
					'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
				destructive:
					'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20',
				outline:
					'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
				ghost:
					'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
				link: 'text-primary underline-offset-4 hover:underline'
			},
			indicator: {
				outset:
					'absolute inset-e-0 inset-bs-0 translate-x-1/2 -translate-y-1/2 rounded-full p-0 px-0.5 block-5 min-inline-5 empty:block-2.5 empty:min-inline-2.5',
				inset:
					'absolute inset-e-1 inset-bs-1.75 translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-slate-500 p-0 block-1.5 inline-1.5 empty:block-2.5 empty:min-inline-2.5'
			}
		},
		defaultVariants: {
			variant: 'default',
			indicator: undefined
		}
	}
)

function Badge({
	className,
	variant = 'default',
	indicator,
	render,
	...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
	return useRender({
		defaultTagName: 'span',
		props: mergeProps<'span'>(
			{
				className: cn(badgeVariants({ variant, indicator }), className)
			},
			props
		),
		render,
		state: {
			slot: 'badge',
			variant,
			indicator
		}
	})
}

export { Badge, badgeVariants }
