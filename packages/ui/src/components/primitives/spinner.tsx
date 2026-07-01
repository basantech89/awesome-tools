import { cn } from 'cn'
import { Loader2Icon } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
	return (
		<output aria-label="Loading" className="inline-flex">
			<Loader2Icon
				data-slot="spinner"
				aria-hidden="true"
				className={cn('animate-spin block-4 inline-4', className)}
				{...props}
			/>
		</output>
	)
}

export { Spinner }
