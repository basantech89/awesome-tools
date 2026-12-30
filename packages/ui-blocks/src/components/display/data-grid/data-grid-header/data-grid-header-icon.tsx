import type { AnimationIconHandle } from '@awesome-tools/ui'
import type { SortDirection } from '@tanstack/react-table'
import {
	type LucideProps,
	ArrowDown01,
	ArrowDownAZ,
	ArrowUp10,
	ArrowUpZA,
	CalendarIcon,
	CalendarArrowDown,
	CalendarArrowUp,
	FileIcon,
	HashIcon,
	List,
	ListChecks,
	SwordsIcon,
	SquareCheckBig,
	BaselineIcon} from 'lucide-react';

import { type DataGridCell,DATA_GRID_CELL } from '../data-grid-filters';

export default function DataGridHeaderIcon({
	cellType,
	...rest
}: {
	cellType: DataGridCell
	className?: string
} & LucideProps) {
	if (cellType === DATA_GRID_CELL.Number) {
		return <HashIcon {...rest} />
	}

	if (cellType === DATA_GRID_CELL.Date) {
		return <CalendarIcon {...rest} />
	}

	if (cellType === DATA_GRID_CELL.Select) {
		return <List {...rest} />
	}

	if (cellType === DATA_GRID_CELL.MultiSelect) {
		return <ListChecks {...rest} />
	}

	if (cellType === DATA_GRID_CELL.Checkbox) {
		return <SquareCheckBig {...rest} />
	}

	if (cellType === DATA_GRID_CELL.File) {
		return <FileIcon {...rest} />
	}

	if (cellType === DATA_GRID_CELL.String) {
		return <BaselineIcon {...rest} />
	}

	if (cellType === DATA_GRID_CELL.Actions) {
		return <SwordsIcon {...rest} />
	}

	return null
}

export enum Sort {
	ASC = 'asc',
	DESC = 'desc'
}

export function getDataGridSortIcon({
	cellType,
	sortDirection,
	...props
}: LucideProps & {
	cellType: DataGridCell
	sortDirection: false | SortDirection
	className?: string
	ref?: React.Ref<AnimationIconHandle>
}) {
	if (sortDirection === 'asc') {
		if (cellType === DATA_GRID_CELL.Number) {
			return <ArrowDown01 {...props} />
		}

		if (cellType === DATA_GRID_CELL.Date) {
			return <CalendarArrowDown {...props} />
		}

		return <ArrowDownAZ {...props} />
	}

	if (sortDirection === 'desc') {
		if (cellType === DATA_GRID_CELL.Number) {
			return <ArrowUp10 {...props} />
		}

		if (cellType === DATA_GRID_CELL.Date) {
			return <CalendarArrowUp {...props} />
		}

		return <ArrowUpZA {...props} />
	}

	return null
}
