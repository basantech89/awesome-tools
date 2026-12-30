import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "cn"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:block-px data-horizontal:inline-full data-vertical:self-stretch data-vertical:inline-px",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
