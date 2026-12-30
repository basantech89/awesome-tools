'use client'

import { useButtonSounds } from 'button-sounds/react'
import * as React from 'react'

import { SOUNDS } from './constants'

export interface AnimationIconHandle {
	startAnimation: () => void
	stopAnimation: () => void
}

export function useInputIconFocus() {
	const ref = React.useRef<AnimationIconHandle>(null)

	const startAnimation = () => {
		ref.current?.startAnimation()
	}

	const stopAnimation = () => {
		ref.current?.stopAnimation()
	}

	return {
		ref,
		triggerProps: { onFocus: startAnimation, onBlur: stopAnimation }
	}
}

export function useButtonSound<T extends HTMLElement>(
	sound: SOUNDS = SOUNDS.HI75_SOFT,
	options: { volume: number } = { volume: 0.3 }
) {
	const ref = React.useRef<T | null>(null)
	useButtonSounds(ref, sound, options)

	return ref
}

export function useMergedRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
	return React.useCallback(
		(node: T | null) => {
			refs.forEach(ref => {
				if (typeof ref === 'function') {
					ref(node)
				} else if (ref != null) {
					ref.current = node
				}
			})
		},
		[refs]
	)
}
