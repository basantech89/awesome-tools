import type React from 'react'

import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink
} from '@awesome-tools/ui'
import { cn } from 'cn'

function NavMenu({
	className,
	...props
}: React.ComponentProps<typeof NavigationMenu>) {
	return (
		<header
			className={cn(
				'sticky inset-bs-0 z-50 border-be bg-background/95 px-4 shadow-md backdrop-blur-sm inline-full **:no-underline supports-backdrop-filter:bg-background/60 md:px-6',
				className
			)}
		>
			<NavigationMenu className="flex inline-full max-inline-full" {...props} />
		</header>
	)
}

function NavMenuItem({
	className,
	...props
}: React.ComponentProps<typeof NavigationMenuLink>) {
	return (
		<NavigationMenuItem className={cn(className)}>
			<NavigationMenuLink
				className={cn(
					'group relative inline-flex cursor-pointer items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors block-10 inline-max hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-accent/50 data-active:bg-accent/50',
					'before:absolute before:inset-x-0 before:inset-be-0 before:scale-x-0 before:bg-primary before:transition-transform before:duration-300 before:block-0.5 hover:before:scale-x-100',
					props.active && 'text-primary before:scale-x-100'
				)}
				{...props}
			/>
		</NavigationMenuItem>
	)
}

export { NavMenu, NavMenuItem }
