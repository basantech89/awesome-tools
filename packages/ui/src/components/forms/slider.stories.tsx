import React from 'react'

import preview from '#.storybook/preview'

import { Label } from './label'
import { Slider } from './slider'

const meta = preview.meta({
	title: 'Components/Forms/Slider',
	component: Slider,
	decorators: [
		Story => (
			<div className="p-10 min-inline-80">
				<Story />
			</div>
		)
	]
})

export const Default = meta.story({
	render: () => <Slider defaultValue={50} max={100} step={1} />
})

export const Range = meta.story({
	render: () => <Slider defaultValue={[25, 50]} max={100} step={5} />
})

export const Multiple = meta.story({
	render: () => <Slider defaultValue={[10, 20, 70]} max={100} step={10} />
})

export const Vertical = meta.story({
	render: () => (
		<div className="flex items-center gap-6 block-30">
			<Slider
				className="block-40"
				defaultValue={[50]}
				max={100}
				orientation="vertical"
				step={1}
			/>
			<Slider
				className="block-40"
				defaultValue={[25]}
				max={100}
				orientation="vertical"
				step={1}
			/>
		</div>
	)
})

export const Controlled = meta.story({
	render: function ControlledRender() {
		const [value, setValue] = React.useState([0.3, 0.7])

		return (
			<div className="grid gap-3 inline-full">
				<div className="flex items-center justify-between gap-2">
					<Label htmlFor="slider-demo-temperature">Temperature</Label>
					<span className="text-sm text-muted-foreground">
						{value.join(', ')}
					</span>
				</div>
				<Slider
					id="slider-demo-temperature"
					max={1}
					min={0}
					onValueChange={value => setValue(value as number[])}
					step={0.1}
					value={value}
				/>
			</div>
		)
	}
})

export const Disabled = meta.story({
	render: () => <Slider defaultValue={[50]} disabled max={100} step={1} />
})
