import preview from '#.storybook/preview'

import { Card, CardContent, CardHeader } from './card'
import { Skeleton } from './skeleton'

const meta = preview.meta({
	title: 'Components/Display/Skeleton',
	component: Skeleton,
	argTypes: {},
	decorators: [
		Story => (
			<div className="inline-85">
				<Story />
			</div>
		)
	]
})

export const SkeletonAvatar = meta.story({
	render: () => (
		<div className="flex items-center gap-4 inline-full">
			<Skeleton className="shrink-0 rounded-full block-10 inline-10" />
			<div className="grid gap-2">
				<Skeleton className="block-4 inline-37.5" />
				<Skeleton className="block-4 inline-25" />
			</div>
		</div>
	)
})

export const SkeletonCard = meta.story({
	render: () => (
		<Card className="inline-full">
			<CardHeader>
				<Skeleton className="block-4 inline-2/3" />
				<Skeleton className="block-4 inline-1/2" />
			</CardHeader>
			<CardContent>
				<Skeleton className="aspect-square inline-full" />
			</CardContent>
		</Card>
	)
})

export const SkeletonText = meta.story({
	render: () => (
		<div className="flex flex-col gap-2 inline-full">
			<Skeleton className="block-4 inline-full" />
			<Skeleton className="block-4 inline-full" />
			<Skeleton className="block-4 inline-3/4" />
		</div>
	)
})

export const SkeletonForm = meta.story({
	render: () => (
		<div className="flex flex-col gap-7 inline-full">
			<div className="flex flex-col gap-3">
				<Skeleton className="block-4 inline-20" />
				<Skeleton className="block-10 inline-full" />
			</div>
			<div className="flex flex-col gap-3">
				<Skeleton className="block-4 inline-24" />
				<Skeleton className="block-10 inline-full" />
			</div>
			<Skeleton className="block-9 inline-24" />
		</div>
	)
})

export const SkeletonTable = meta.story({
	render: () => (
		<div className="flex flex-col gap-2 inline-full">
			<div className="flex gap-4">
				<Skeleton className="flex-1 block-4" />
				<Skeleton className="block-4 inline-24" />
				<Skeleton className="block-4 inline-20" />
			</div>
			<div className="flex gap-4">
				<Skeleton className="flex-1 block-4" />
				<Skeleton className="block-4 inline-24" />
				<Skeleton className="block-4 inline-20" />
			</div>
			<div className="flex gap-4">
				<Skeleton className="flex-1 block-4" />
				<Skeleton className="block-4 inline-24" />
				<Skeleton className="block-4 inline-20" />
			</div>
		</div>
	)
})
