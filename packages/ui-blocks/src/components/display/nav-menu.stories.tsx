import {
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList
} from '@awesome-tools/ui'

import preview from '#.storybook/preview'

import { NavMenu, NavMenuItem } from './nav-menu'

const meta: ReturnType<typeof preview.meta> = preview.meta({
	title: 'Components/Display/NavigationMenu',
	component: NavMenu
})

export const Default: ReturnType<typeof meta.story> = meta.story({
	render: () => (
		<NavMenu>
			<NavigationMenuList className="gap-4">
				<NavigationMenuItem className="me-auto">
					<NavigationMenuLink className="font-agustina p-0 text-3xl" href="/">
						Basant Soni
					</NavigationMenuLink>
				</NavigationMenuItem>

				<NavMenuItem active href="/">
					Home
				</NavMenuItem>
				<NavMenuItem href="/sign-in">Sign In</NavMenuItem>
			</NavigationMenuList>
		</NavMenu>
	)
})
