import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "ghost"
  error?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = "default", error = false, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Base styles
          "flex h-10 w-full rounded-md border px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-neutral-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-base focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          // Variants
          {
            "border-semantic-danger focus-visible:ring-semantic-danger": error,
            "bg-transparent border-transparent": variant === "ghost",
            "border-neutral-border bg-neutral-surface": variant === "default" && !error,
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
