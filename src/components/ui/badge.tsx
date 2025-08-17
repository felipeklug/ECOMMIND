import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-xl border px-2.5 py-0.5 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary-500 text-white shadow-soft hover:bg-primary-400",
        secondary:
          "border-transparent bg-surface-2 text-foreground hover:bg-primary-800",
        accent:
          "border-transparent bg-accent-500 text-white shadow-soft hover:bg-pink-400",
        success:
          "border-transparent bg-success text-white hover:bg-green-600",
        warning:
          "border-transparent bg-warning text-white hover:bg-yellow-600",
        error:
          "border-transparent bg-error text-white hover:bg-red-600",
        outline:
          "border-primary-400 text-primary-400 hover:bg-primary-500 hover:text-white",
        ghost:
          "border-transparent text-primary-400 hover:bg-primary-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
