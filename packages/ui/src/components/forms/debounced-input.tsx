import React from 'react'

import { X } from 'lucide-react'

import {
	Input,
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '.'

// The field shows edits immediately and reports them to the parent only after
// the user pauses typing for `debounce` ms. Clearing the field is reported
// immediately through `onClear` and never triggers `onChange`.
export function DebouncedInput<
	T extends React.ComponentProps<typeof Input>['value']
>({
	value: parentValue,
	onChange,
	onClear,
	debounce = 500,
	slot = 'input',
	...props
}: {
	value: T
	onChange: (value: T) => void
	onClear?: () => void
	slot?: 'input-group' | 'input'
	debounce?: number
} & Omit<React.ComponentProps<typeof Input>, 'onChange'>) {
	const [value, setValue] = React.useState<T>(parentValue)
	const [prevParentValue, setPrevParentValue] = React.useState<T>(parentValue)

	const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

	// Adopt a new value from the parent (undefined leaves the draft alone).
	if (!Object.is(prevParentValue, parentValue)) {
		setPrevParentValue(parentValue)

		if (parentValue !== undefined) {
			setValue(parentValue)
		}
	}

	// Drop any pending edit when the parent resets the value or on unmount.
	React.useEffect(
		() => () => {
			if (parentValue !== undefined) {
				clearTimeout(timer.current)
			}
		},
		[parentValue]
	)

	const update = (next: string) => {
		clearTimeout(timer.current)
		setValue(next as T)

		if (next === '') {
			if (value !== '' && value !== undefined) {
				onClear?.()
			}

			return
		}

		timer.current = setTimeout(() => onChange(next as T), debounce)
	}

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		update(e.target.value)
	}

	if (slot === 'input') {
		return (
			<Input
				{...props}
				data-slot="debounced-input"
				onChange={handleChange}
				value={value}
			/>
		)
	}

	return (
		<InputGroup>
			<InputGroupInput
				{...props}
				data-slot="debounced-input"
				onChange={handleChange}
				value={value}
			/>
			<InputGroupAddon align="inline-end">
				<InputGroupButton
					size="icon-xs"
					onClick={() => update('')}
					aria-label="clear the input value"
				>
					<X />
				</InputGroupButton>
			</InputGroupAddon>
		</InputGroup>
	)
}
