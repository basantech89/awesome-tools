import type React from 'react'

import { cn } from 'cn'

export function TypographyH1({
	children,
	className
}: React.ComponentProps<'h1'>) {
	return (
		<h1
			className={cn(
				'scroll-m-20 py-[2ch] text-center text-4xl font-extrabold tracking-tight text-balance',
				className
			)}
		>
			{children}
		</h1>
	)
}

export function TypographyH2({
	children,
	className
}: React.ComponentProps<'h2'>) {
	return (
		<h2
			className={cn(
				'scroll-m-20 pbs-[2ch] pbe-[1ch] text-3xl font-semibold tracking-tight first:mbs-0',
				className
			)}
		>
			{children}
		</h2>
	)
}

export function TypographyH3({
	children,
	className
}: React.ComponentProps<'h3'>) {
	return (
		<h3
			className={cn(
				'mbs-[2ch] scroll-m-20 text-2xl font-semibold tracking-tight',
				className
			)}
		>
			{children}
		</h3>
	)
}

export function TypographyH4({
	children,
	className
}: React.ComponentProps<'h4'>) {
	return (
		<h4
			className={cn(
				'scroll-m-20 text-xl font-semibold tracking-tight',
				className
			)}
		>
			{children}
		</h4>
	)
}

export function TypographyH5({
	children,
	className
}: React.ComponentProps<'h5'>) {
	return (
		<h4 className={cn('scroll-m-20 text-[1rem] font-semibold', className)}>
			{children}
		</h4>
	)
}

export function TypographyP({
	children,
	className
}: React.ComponentProps<'p'>) {
	return (
		<p className={cn('leading-7 not-first:mbs-6', className)}>{children}</p>
	)
}

export function TypographyBlockquote({
	children,
	className
}: React.ComponentProps<'blockquote'>) {
	return (
		<blockquote className={cn('mbs-6 border-s-2 ps-6 italic', className)}>
			{children}
		</blockquote>
	)
}

export function TypographyInlineCode({
	children,
	className
}: React.ComponentProps<'code'>) {
	return (
		<code
			className={cn(
				'relative rounded-sm bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
				className
			)}
		>
			{children}
		</code>
	)
}

export function TypographyLead({
	children,
	className
}: React.ComponentProps<'p'>) {
	return (
		<p className={cn('text-xl text-muted-foreground', className)}>{children}</p>
	)
}

export function TypographyLarge({
	children,
	className
}: React.ComponentProps<'div'>) {
	return (
		<div className={cn('text-lg font-semibold', className)}>{children}</div>
	)
}

export function TypographySmall({
	children,
	className
}: React.ComponentProps<'small'>) {
	return (
		<small className={cn('text-sm leading-none font-medium', className)}>
			{children}
		</small>
	)
}

export function TypographyMuted({
	children,
	className
}: React.ComponentProps<'p'>) {
	return (
		<p className={cn('text-sm text-muted-foreground', className)}>{children}</p>
	)
}
