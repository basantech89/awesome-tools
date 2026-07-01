import * as React from 'react'

import { cn } from 'cn'

import { ChevronLeftIcon } from '@animateicons/react/lucide/chevron-left-icon'
import { ChevronRightIcon } from '@animateicons/react/lucide/chevron-right-icon'
import { EllipsisIcon } from '@animateicons/react/lucide/ellipsis-icon'

import { Button } from '../primitives/button'

function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
	return (
		<nav
			role="navigation"
			aria-label="pagination"
			data-slot="pagination"
			className={cn('mx-auto flex justify-center inline-full', className)}
			{...props}
		/>
	)
}

function PaginationContent({
	className,
	...props
}: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="pagination-content"
			className={cn('flex items-center gap-1', className)}
			{...props}
		/>
	)
}

function PaginationItem({ ...props }: React.ComponentProps<'li'>) {
	return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
	isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, 'size'> &
	React.ComponentProps<'a'>

type PaginationButtonProps = {
	isActive?: boolean
	render?: React.ReactElement<{ children?: React.ReactNode }>
} & React.ComponentProps<typeof Button>

function PaginationButton({
	className,
	isActive,
	size = 'default',
	render,
	...props
}: PaginationButtonProps) {
	let renderAs = render

	const ariaProps = {
		'aria-current': isActive ? 'page' : undefined,
		'data-active': isActive,
		'data-slot': 'pagination-button'
	} as const

	if (render) {
		renderAs = React.cloneElement(render, {
			children: render.props.children ?? props.children
		})
	}

	const btnProps: React.ComponentProps<typeof Button> = {
		className: cn(className, {
			'bg-secondary!': isActive
		}),
		size,
		variant: 'outline'
	}

	if (renderAs) {
		btnProps.render = renderAs
	}

	return <Button {...btnProps} {...props} {...ariaProps} />
}

function PaginationLink({
	className,
	isActive,
	size = 'icon',
	...props
}: PaginationLinkProps) {
	return (
		<Button
			variant={isActive ? 'outline' : 'ghost'}
			size={size}
			className={cn(className)}
			nativeButton={false}
			render={
				<a
					aria-current={isActive ? 'page' : undefined}
					data-slot="pagination-link"
					data-active={isActive}
					{...props}
				/>
			}
		/>
	)
}

function PaginationPrevious({
	className,
	text = 'Previous',
	...props
}: React.ComponentProps<typeof PaginationButton> & { text?: string }) {
	return (
		<PaginationButton
			aria-label="Go to previous page"
			size="default"
			className={cn('ps-1.5!', className)}
			{...props}
		>
			<ChevronLeftIcon data-icon="inline-start" className="rtl:rotate-180" />
			<span className="hidden sm:block">{text}</span>
		</PaginationButton>
	)
}

function PaginationNext({
	className,
	text = 'Next',
	...props
}: React.ComponentProps<typeof PaginationButton> & { text?: string }) {
	return (
		<PaginationButton
			aria-label="Go to next page"
			size="default"
			className={cn('pe-1.5!', className)}
			{...props}
		>
			<span className="hidden sm:block">{text}</span>
			<ChevronRightIcon data-icon="inline-end" className="rtl:rotate-180" />
		</PaginationButton>
	)
}

function PaginationEllipsis({
	className,
	...props
}: React.ComponentProps<typeof Button>) {
	return (
		<Button data-slot="pagination-ellipsis" variant="link" {...props}>
			<EllipsisIcon data-icon="inline-end" className="rtl:rotate-180" />
			<span className="sr-only">More pages</span>
		</Button>
	)
}

const range = (start: number, end: number) => {
	const length = end - start + 1
	return Array.from({ length }, (_, index) => index + start)
}

export enum ELLIPSIS {
	PREVIOUS = 'previous_ellipsis',
	NEXT = 'next_ellipsis'
}

function usePaginationRange({
	totalPages,
	activePage,
	siblings = 1,
	boundaries = 1
}: {
	totalPages: number
	activePage: number
	/**
	 * Siblings amount on left/right side of active page, defaults to 1.
	 */
	siblings?: number
	/**
	 * Amount of elements visible on left/right edges, defaults to 1.
	 */
	boundaries?: number
}) {
	const totalPageNumbers = siblings * 2 + 3 + boundaries * 2

	// If we don't need to show dots, then we return all the pages range [1..totalPages]
	if (totalPageNumbers >= totalPages) {
		return range(1, totalPages)
	}

	const leftSiblingIndex = Math.max(activePage - siblings, boundaries)

	const rightSiblingIndex = Math.min(
		activePage + siblings,
		totalPages - boundaries
	)

	const shouldShowLeftDots = leftSiblingIndex > boundaries + 2
	const shouldShowRightDots = rightSiblingIndex < totalPages - (boundaries + 1)

	if (!shouldShowLeftDots && shouldShowRightDots) {
		const leftItemCount = siblings * 2 + boundaries + 2

		return [
			...range(1, leftItemCount),
			ELLIPSIS.NEXT,
			...range(totalPages - (boundaries - 1), totalPages)
		] as const
	}

	if (shouldShowLeftDots && !shouldShowRightDots) {
		const rightItemCount = boundaries + 1 + 2 * siblings

		return [
			...range(1, boundaries),
			ELLIPSIS.PREVIOUS,
			...range(totalPages - rightItemCount, totalPages)
		] as const
	}

	return [
		...range(1, boundaries),
		ELLIPSIS.PREVIOUS,
		...range(leftSiblingIndex, rightSiblingIndex),
		ELLIPSIS.NEXT,
		...range(totalPages - boundaries + 1, totalPages)
	] as const
}

export {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationButton,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
	usePaginationRange
}
