import type React from 'react'

import {
	Button,
	Card,
	CardAction,
	CardContent,
	CardFooter,
	CardHeader,
	Field,
	type FieldGroup,
	FieldSeparator
} from '@awesome-tools/ui'
import { cn } from 'cn'

import type { FormValue } from '#blocks/hooks/use-form'
import type { Provider } from '#blocks/types'

import { FormBuilder, type FormBuilderProps } from '#blocks/components'

import { icons } from './icons'

function Auth({ className, ...props }: React.ComponentProps<typeof Card>) {
	return (
		<Card
			className={cn('mx-auto inline-full max-inline-sm', className)}
			{...props}
		/>
	)
}

function AuthHeader({
	children,
	className,
	...props
}: React.ComponentProps<typeof CardHeader>) {
	return (
		<CardHeader
			{...props}
			className={cn('justify-items-center-safe *:text-center', className)}
		>
			{children}
		</CardHeader>
	)
}

function AuthFooter({
	className,
	...props
}: React.ComponentProps<typeof CardFooter>) {
	return <CardFooter {...props} className={cn('justify-center', className)} />
}

const defaultProviders: Provider[] = []

function AuthAction({
	children,
	className,
	providers = defaultProviders,
	...rest
}: React.ComponentProps<typeof CardFooter> & {
	providers?: Provider[]
}) {
	return (
		children ?? (
			<CardAction
				className={cn(
					'flex flex-col gap-8 px-6 inline-full',
					{ hidden: !providers.length },
					className
				)}
				{...rest}
			>
				<FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
					Or continue with
				</FieldSeparator>
				<Field className="flex flex-row flex-wrap [&>button]:inline-fit">
					{providers.map(provider => (
						<Button
							className="flex-1 min-inline-20"
							key={provider.name}
							type="button"
							variant="outline"
						>
							{provider.icon ?? icons[provider.name]}
						</Button>
					))}
				</Field>
			</CardAction>
		)
	)
}

function AuthContent<K extends string, V extends FormValue, T>({
	className,
	...props
}: React.ComponentProps<typeof FieldGroup> & FormBuilderProps<K, V, T>) {
	return (
		<CardContent className={className}>
			<FormBuilder {...props} />
		</CardContent>
	)
}

export { Auth, AuthHeader, AuthFooter, AuthAction, AuthContent }
