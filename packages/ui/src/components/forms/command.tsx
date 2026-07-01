'use client'

import * as React from 'react'

import { Command as CommandPrimitive } from 'cmdk-base'
import { cn } from 'cn'

import { SearchIcon } from '@animateicons/react/lucide/search-icon'
import { CheckIcon } from 'lucide-react'

import { useInputIconFocus } from '../../hooks'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from '../primitives/dialog'
import { InputGroup, InputGroupAddon } from './input-group'

function Command({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive>) {
	return (
		<CommandPrimitive
			data-slot="command"
			className={cn(
				'flex flex-col overflow-hidden rounded-3xl bg-popover p-1 text-popover-foreground block-full inline-full',
				className
			)}
			{...props}
		/>
	)
}

function CommandDialog({
	title = 'Command Palette',
	description = 'Search for a command to run...',
	children,
	className,
	showCloseButton = false,
	...props
}: Omit<React.ComponentProps<typeof Dialog>, 'children'> & {
	title?: string
	description?: string
	className?: string
	showCloseButton?: boolean
	children: React.ReactNode
}) {
	return (
		<Dialog {...props}>
			<DialogHeader className="sr-only">
				<DialogTitle>{title}</DialogTitle>
				<DialogDescription>{description}</DialogDescription>
			</DialogHeader>
			<DialogContent
				className={cn(
					'inset-bs-1/3 translate-y-0 overflow-hidden rounded-3xl! p-0',
					className
				)}
				showCloseButton={showCloseButton}
			>
				{children}
			</DialogContent>
		</Dialog>
	)
}

function CommandInput({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
	const { ref, triggerProps } = useInputIconFocus()

	return (
		<div data-slot="command-input-wrapper" className="p-1 pbe-0">
			<InputGroup className="bg-input/50 block-8!">
				<CommandPrimitive.Input
					data-slot="command-input"
					className={cn(
						'text-sm outline-hidden inline-full disabled:cursor-not-allowed disabled:opacity-50',
						className
					)}
					{...props}
					onFocus={event => {
						props.onFocus?.(event)
						triggerProps.onFocus()
					}}
					onBlur={event => {
						props.onBlur?.(event)
						triggerProps.onBlur()
					}}
				/>
				<InputGroupAddon>
					<SearchIcon
						className="shrink-0 opacity-50 block-4 inline-4"
						ref={ref}
					/>
				</InputGroupAddon>
			</InputGroup>
		</div>
	)
}

function CommandList({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
	return (
		<CommandPrimitive.List
			data-slot="command-list"
			className={cn(
				'no-scrollbar scroll-py-1 overflow-x-hidden overflow-y-auto outline-none max-block-72',
				className
			)}
			{...props}
		/>
	)
}

function CommandEmpty({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
	return (
		<CommandPrimitive.Empty
			data-slot="command-empty"
			className={cn('py-6 text-center text-sm', className)}
			{...props}
		/>
	)
}

function CommandGroup({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
	return (
		<CommandPrimitive.Group
			data-slot="command-group"
			className={cn(
				'overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground',
				className
			)}
			{...props}
		/>
	)
}

function CommandSeparator({
	className,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
	return (
		<CommandPrimitive.Separator
			data-slot="command-separator"
			className={cn('my-1 bg-border/50 block-px', className)}
			{...props}
		/>
	)
}

function CommandItem({
	className,
	children,
	...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
	return (
		<CommandPrimitive.Item
			data-slot="command-item"
			className={cn(
				"group/command-item relative flex cursor-default items-center gap-2 rounded-xl p-option-gap text-sm outline-hidden select-none min-block-7 in-data-[slot=dialog-content]:rounded-2xl data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='block-'])]:block-4 [&_svg:not([class*='inline-'])]:inline-4 data-selected:*:[svg]:text-foreground",
				className
			)}
			{...props}
		>
			{children}
			<CheckIcon className="ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
		</CommandPrimitive.Item>
	)
}

function CommandShortcut({
	className,
	...props
}: React.ComponentProps<'span'>) {
	return (
		<span
			data-slot="command-shortcut"
			className={cn(
				'ms-auto text-xs tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground',
				className
			)}
			{...props}
		/>
	)
}

export {
	Command,
	CommandDialog,
	CommandInput,
	CommandList,
	CommandEmpty,
	CommandGroup,
	CommandItem,
	CommandShortcut,
	CommandSeparator
}
