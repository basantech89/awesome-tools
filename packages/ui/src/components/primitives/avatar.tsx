import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { cn } from 'cn'
import * as React from 'react'

function Avatar({
	className,
	size = 'default',
	...props
}: AvatarPrimitive.Root.Props & {
	size?: 'default' | 'sm' | 'lg'
}) {
	return (
		<AvatarPrimitive.Root
			data-slot="avatar"
			data-size={size}
			className={cn(
				'group/avatar relative flex shrink-0 rounded-full select-none block-8 inline-8 after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:block-10 data-[size=lg]:inline-10 data-[size=sm]:block-6 data-[size=sm]:inline-6 dark:after:mix-blend-lighten',
				className
			)}
			{...props}
		/>
	)
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
	return (
		<AvatarPrimitive.Image
			data-slot="avatar-image"
			className={cn(
				'aspect-square rounded-full object-cover block-full inline-full',
				className
			)}
			{...props}
		/>
	)
}

function AvatarFallback({
	className,
	...props
}: AvatarPrimitive.Fallback.Props) {
	return (
		<AvatarPrimitive.Fallback
			data-slot="avatar-fallback"
			className={cn(
				'flex items-center justify-center rounded-full bg-muted text-sm text-muted-foreground block-full inline-full group-data-[size=sm]/avatar:text-xs',
				className
			)}
			{...props}
		/>
	)
}

function AvatarBadge({ className, ...props }: React.ComponentProps<'span'>) {
	return (
		<span
			data-slot="avatar-badge"
			className={cn(
				'absolute inset-e-0 inset-be-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none',
				'group-data-[size=sm]/avatar:block-2 group-data-[size=sm]/avatar:inline-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
				'group-data-[size=default]/avatar:block-2.5 group-data-[size=default]/avatar:inline-2.5 group-data-[size=default]/avatar:[&>svg]:block-2 group-data-[size=default]/avatar:[&>svg]:inline-2',
				'group-data-[size=lg]/avatar:block-3 group-data-[size=lg]/avatar:inline-3 group-data-[size=lg]/avatar:[&>svg]:block-2 group-data-[size=lg]/avatar:[&>svg]:inline-2',
				className
			)}
			{...props}
		/>
	)
}

function AvatarGroup({ className, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="avatar-group"
			className={cn(
				'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
				className
			)}
			{...props}
		/>
	)
}

function AvatarGroupCount({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="avatar-group-count"
			className={cn(
				'relative flex shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background block-8 inline-8 group-has-data-[size=lg]/avatar-group:block-10 group-has-data-[size=lg]/avatar-group:inline-10 group-has-data-[size=sm]/avatar-group:block-6 group-has-data-[size=sm]/avatar-group:inline-6 [&>svg]:block-4 [&>svg]:inline-4 group-has-data-[size=lg]/avatar-group:[&>svg]:block-5 group-has-data-[size=lg]/avatar-group:[&>svg]:inline-5 group-has-data-[size=sm]/avatar-group:[&>svg]:block-3 group-has-data-[size=sm]/avatar-group:[&>svg]:inline-3',
				className
			)}
			{...props}
		/>
	)
}

export {
	Avatar,
	AvatarImage,
	AvatarFallback,
	AvatarGroup,
	AvatarGroupCount,
	AvatarBadge
}
