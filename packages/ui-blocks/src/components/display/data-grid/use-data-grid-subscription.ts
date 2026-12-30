'use client'

import { keys as getKeys } from '@awesome-tools/utils'
import type { Atoms } from '@tanstack/react-table'
import React from 'react'

import { type DataGridFeatures,useDataGrid} from './data-grid';

type AtomValues<TKey extends keyof Atoms<DataGridFeatures>> = {
	[K in TKey]: ReturnType<Atoms<DataGridFeatures>[K]['get']>
}

export default function useDataGridSubscription<
	TAtoms extends Array<keyof Atoms<DataGridFeatures>>
>(...atomKeys: TAtoms) {
	const table = useDataGrid()

	const atoms: {
		get: () => unknown
		subscribe: (notify: () => void) => { unsubscribe: () => void }
	}[] = atomKeys.map(atomKey => table.atoms[atomKey])

	const snapshotRef = React.useRef<AtomValues<TAtoms[number]> | undefined>(
		undefined
	)

	const subscribe = React.useCallback(
		(notify: () => void) => {
			const subscriptions = atoms.map(atom => atom.subscribe(notify))

			return () =>
				subscriptions.forEach(subscription => subscription.unsubscribe())
		},
		[atoms]
	)

	const getSnapshot = React.useCallback(() => {
		const next = Object.fromEntries(
			atoms.map((atom, index) => [atomKeys[index], atom.get()])
		) as AtomValues<TAtoms[number]>

		const previous = snapshotRef.current
		const keys = getKeys(next)

		if (
			previous &&
			Object.keys(previous).length === keys.length &&
			keys.every(
				key =>
					Object.hasOwn(previous, key) && Object.is(previous[key], next[key])
			)
		) {
			return previous
		}

		snapshotRef.current = next
		return next
	}, [atoms, atomKeys])

	return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
