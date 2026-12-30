import type { VariantProps } from 'class-variance-authority'
import {
	AtSign,
	Bell,
	Check,
	CircleDashed,
	CircleDotDashed,
	Mail,
	MessageCircle,
	X
} from 'lucide-react'

import preview from '#.storybook/preview'

import { Badge, type badgeVariants } from './badge'
import { Button } from './button'

type BadgeVariants = VariantProps<typeof badgeVariants>

const variants: NonNullable<BadgeVariants['variant']>[] = [
	'default',
	'secondary',
	'outline',
	'ghost',
	'link',
	'destructive'
]

const meta = preview.meta({
	title: 'Components/Primitives/Badge',
	component: Badge,
	argTypes: {
		variant: {
			control: { type: 'select' },
			description: 'The variant of the badge',
			options: variants,
			table: {
				category: 'variants',
				defaultValue: { summary: 'default' }
			}
		}
	}
})

export const Default = meta.story({
	args: {
		children: 'Badge'
	}
})

export const Variants = meta.story({
	render: args => (
		<div className="flex flex-wrap gap-4">
			{variants.map(variant => (
				<Badge key={variant} {...args} variant={variant}>
					{variant.charAt(0).toUpperCase() + variant.slice(1)}
				</Badge>
			))}
		</div>
	)
})

export const Status = meta.story({
	render: () => (
		<div className="flex flex-wrap justify-center gap-2 inline-full">
			<Badge className="gap-2" variant="secondary">
				<CircleDashed /> Todo
			</Badge>
			<Badge className="gap-2 bg-amber-500/15 text-amber-500 dark:bg-amber-500/10">
				<CircleDotDashed /> In Progress
			</Badge>
			<Badge className="gap-2 bg-green-500/15 text-green-500 dark:bg-green-500/10">
				<Check strokeWidth={2.5} /> Done
			</Badge>
			<Badge className="gap-2 bg-red-500/10 text-red-500 dark:bg-red-500/20">
				<X /> Cancelled
			</Badge>
		</div>
	)
})

export const Image = meta.story({
	render: () => (
		<div className="flex flex-wrap justify-center gap-2 inline-full">
			<Badge className="rounded-full ps-0.75" variant="outline">
				<img
					alt="shadcn"
					className="rounded-full block-5 inline-5"
					height={20}
					src="https://github.com/shadcn.png"
					width={20}
				/>
				shadcn
			</Badge>
			<Badge className="rounded-full pe-0.75" variant="outline">
				shadcn
				{/** biome-ignore lint/performance/noImgElement: This is just for the example */}
				<img
					alt="shadcn"
					className="rounded-full block-5 inline-5"
					height={20}
					src="https://github.com/shadcn.png"
					width={20}
				/>
			</Badge>
		</div>
	)
})

export const Indicator = meta.story({
	render: () => (
		<div className="flex flex-col gap-15">
			<div className="flex flex-wrap justify-center gap-6 inline-full">
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Bell />
					<Badge indicator="outset" variant="destructive" />
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Bell />
					<Badge indicator="outset" variant="destructive">
						5
					</Badge>
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Mail />
					<Badge indicator="outset" variant="destructive">
						99+
					</Badge>
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<MessageCircle />
					<Badge indicator="outset" variant="destructive">
						<AtSign className="block-3 inline-3" />
					</Badge>
				</Button>
			</div>

			<div className="flex flex-wrap justify-center gap-6 inline-full">
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Bell />
					<Badge indicator="inset" variant="destructive" />
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Bell />
					<Badge indicator="inset" variant="destructive">
						5
					</Badge>
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<Mail />
					<Badge indicator="inset" variant="destructive">
						99+
					</Badge>
				</Button>
				<Button
					aria-label="notification indicator"
					className="relative"
					size="icon"
					variant="outline"
				>
					<MessageCircle />
					<Badge indicator="inset" variant="destructive">
						<AtSign className="block-3 inline-3" />
					</Badge>
				</Button>
			</div>
		</div>
	)
})
