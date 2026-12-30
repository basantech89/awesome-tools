import { ArrowRightIcon } from 'lucide-react'

import preview from '#.storybook/preview'

import {
	Badge,
	Button,
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
	Field,
	FieldLabel,
	InputGroup,
	InputGroupAddon,
	InputGroupInput
} from '..'
import { Spinner } from './spinner'

const meta = preview.meta({
	title: 'Components/Primitives/Spinner',
	component: Spinner
})

export const Default = meta.story({
	render: () => (
		<div className="flex items-center gap-6">
			<Spinner />
			<Spinner className="block-6 inline-6" />
		</div>
	)
})

export const Buttons = meta.story({
	render: () => (
		<div className="flex flex-wrap items-center gap-4">
			<Button>
				<Spinner data-icon="inline-start" /> Submit
			</Button>
			<Button disabled>
				<Spinner data-icon="inline-start" /> Disabled
			</Button>
			<Button disabled variant="outline">
				<Spinner data-icon="inline-start" /> Outline
			</Button>
			<Button disabled size="icon" variant="outline">
				<Spinner data-icon="inline-start" />
				<span className="sr-only">Loading...</span>
			</Button>
		</div>
	)
})

export const Badges = meta.story({
	render: () => (
		<div className="flex flex-wrap items-center justify-center gap-4">
			<Badge>
				<Spinner data-icon="inline-start" />
				Badge
			</Badge>
			<Badge variant="secondary">
				<Spinner data-icon="inline-start" />
				Badge
			</Badge>
			<Badge variant="destructive">
				<Spinner data-icon="inline-start" />
				Badge
			</Badge>
			<Badge variant="outline">
				<Spinner data-icon="inline-start" />
				Badge
			</Badge>
		</div>
	)
})

export const InputGroupField = meta.story({
	render: () => (
		<Field>
			<FieldLabel htmlFor="input-group-spinner">Input Group</FieldLabel>
			<InputGroup>
				<InputGroupInput id="input-group-spinner" />
				<InputGroupAddon>
					<Spinner />
				</InputGroupAddon>
			</InputGroup>
		</Field>
	)
})

export const EmptyState = meta.story({
	render: () => (
		<Empty className="min-block-75">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<Spinner />
				</EmptyMedia>
				<EmptyTitle>No projects yet</EmptyTitle>
				<EmptyDescription>
					You haven&apos;t created any projects yet. Get started by creating
					your first project.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<div className="flex gap-2">
					<Button
						nativeButton={false}
						render={<a href="/">Create project</a>}
					/>
					<Button variant="outline">Import project</Button>
				</div>
				<Button
					className="text-muted-foreground"
					nativeButton={false}
					render={
						<a href="/">
							Learn more <ArrowRightIcon />
						</a>
					}
					variant="link"
				/>
			</EmptyContent>
		</Empty>
	)
})
