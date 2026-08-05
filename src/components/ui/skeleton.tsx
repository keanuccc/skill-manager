import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-shimmer rounded-md bg-gradient-to-r from-primary/[0.04] via-primary/[0.13] to-primary/[0.04] ring-1 ring-border/40",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
