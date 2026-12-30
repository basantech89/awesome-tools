import React from 'react'

import { expect, fn, waitFor } from 'storybook/test'

import preview from '#.storybook/preview'

import { DebouncedInput } from './debounced-input'

const meta = preview.meta({
	component: DebouncedInput<string>,
	args: { value: '', onChange: fn(), 'aria-label': 'Search', debounce: 200 }
})

export const Typing = meta.story({
	play: async ({ canvas, userEvent, args }) => {
		const input = canvas.getByRole('textbox')
		await userEvent.type(input, 'aly')
		await expect(input).toHaveValue('aly')
		await expect(args.onChange).not.toHaveBeenCalled()
		await waitFor(() => expect(args.onChange).toHaveBeenCalledWith('aly'))
		await expect(args.onChange).toHaveBeenCalledTimes(1)
	}
})

export const Clearable = meta.story({
	args: { slot: 'input-group', value: 'aly', onClear: fn() },
	play: async ({ canvas, userEvent, args }) => {
		const input = canvas.getByRole('textbox')
		await userEvent.type(input, 's')

		await userEvent.click(
			canvas.getByRole('button', { name: 'clear the input value' })
		)

		await expect(input).toHaveValue('')
		await expect(args.onClear).toHaveBeenCalledTimes(1)

		await new Promise(resolve => {
			setTimeout(resolve, 300)
		})

		await expect(args.onChange).not.toHaveBeenCalled()

		await userEvent.type(input, 'aly')
		await waitFor(() => expect(args.onChange).toHaveBeenCalledWith('aly'))
		await expect(args.onChange).toHaveBeenCalledTimes(1)
	}
})

export const KeyboardClear = meta.story({
	args: { value: 'aly', onClear: fn() },
	play: async ({ canvas, userEvent, args }) => {
		const input = canvas.getByRole('textbox')
		await userEvent.clear(input)
		await expect(input).toHaveValue('')
		await expect(args.onClear).toHaveBeenCalledTimes(1)
		await expect(args.onChange).not.toHaveBeenCalled()
	}
})

export const ExternalReset = meta.story({
	render: function ResetExample(args) {
		const [value, setValue] = React.useState('aly')

		return (
			<>
				<DebouncedInput {...args} value={value} />
				<button type="button" onClick={() => setValue('')}>
					Reset
				</button>
			</>
		)
	},
	play: async ({ canvas, userEvent, args }) => {
		const input = canvas.getByRole('textbox')
		await userEvent.type(input, 's')
		await expect(input).toHaveValue('alys')
		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
		await expect(input).toHaveValue('')

		await new Promise(resolve => {
			setTimeout(resolve, 300)
		})

		await expect(args.onChange).not.toHaveBeenCalled()

		await userEvent.type(input, 'aly')
		await waitFor(() => expect(args.onChange).toHaveBeenCalledWith('aly'))
		await expect(args.onChange).toHaveBeenCalledTimes(1)
	}
})

export const Disabled = meta.story({
	args: { disabled: true, value: 'aly' }
})
