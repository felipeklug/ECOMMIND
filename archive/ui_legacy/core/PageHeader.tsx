import * as React from "react"
import { motion } from "framer-motion"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { fadeInUp } from "@/lib/motion"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageHeaderAction {
  label: string
  onClick?: () => void
  href?: string
  variant?: "default" | "outline" | "ghost"
  icon?: React.ReactNode
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: PageHeaderAction[]
  children?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  subtitle,
  description,
  breadcrumbs,
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      className={cn(
        "flex flex-col gap-6 pb-8 border-b border-brand-800",
        className
      )}
    >
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-sm">
          {breadcrumbs.map((item, index) => (
            <React.Fragment key={index}>
              {index > 0 && (
                <ChevronRight className="h-4 w-4 text-text-brand-400" />
              )}
              {item.href ? (
                <a
                  href={item.href}
                  className="text-text-brand-400 hover:text-text-brand-200 transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <span className="text-text-brand-200 font-medium">
                  {item.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Header Content */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1 space-y-3">
          {/* Subtitle/Eyebrow */}
          {subtitle && (
            <div className="text-sm font-medium text-accent-brand-600 uppercase tracking-wide">
              {subtitle}
            </div>
          )}

          {/* Title */}
          <h1 className="text-h1 font-bold text-text-brand-100 tracking-tight">
            {title}
          </h1>

          {/* Description */}
          {description && (
            <p className="text-body text-text-brand-400 max-w-3xl">
              {description}
            </p>
          )}
        </div>

        {/* Actions */}
        {actions && actions.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            {actions.map((action, index) => (
              <PageHeaderAction key={index} {...action} />
            ))}
          </div>
        )}
      </div>

      {/* Custom Children */}
      {children && (
        <div className="mt-4">
          {children}
        </div>
      )}
    </motion.div>
  )
}

function PageHeaderAction({ 
  label, 
  onClick, 
  href, 
  variant = "default", 
  icon 
}: PageHeaderAction) {
  const baseClasses = cn(
    "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-240 ease-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 cursor-pointer",
    {
      "bg-brand-600 text-white shadow-brand hover:bg-brand-700 hover:shadow-lg active:scale-[0.98]": variant === "default",
      "border border-brand-700 bg-transparent text-brand-200 hover:bg-brand-800 hover:text-white hover:border-brand-600 active:scale-[0.98]": variant === "outline",
      "text-text-brand-200 hover:bg-brand-800 hover:text-white active:scale-[0.98]": variant === "ghost",
    }
  )

  const content = (
    <>
      {icon && icon}
      {label}
    </>
  )

  if (href) {
    return (
      <a href={href} className={baseClasses}>
        {content}
      </a>
    )
  }

  return (
    <button onClick={onClick} className={baseClasses}>
      {content}
    </button>
  )
}

// Export individual components for flexibility
export { PageHeaderAction }
