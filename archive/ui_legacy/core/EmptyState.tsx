import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { fadeInUp } from "@/lib/motion"

interface EmptyStateAction {
  label: string
  onClick?: () => void
  href?: string
  variant?: "default" | "outline" | "ghost"
  icon?: React.ReactNode
}

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: EmptyStateAction
  secondaryAction?: EmptyStateAction
  children?: React.ReactNode
  className?: string
  size?: "sm" | "default" | "lg"
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  children,
  className,
  size = "default",
}: EmptyStateProps) {
  const sizeClasses = {
    sm: "py-8 px-4",
    default: "py-12 px-6",
    lg: "py-16 px-8",
  }

  const iconSizeClasses = {
    sm: "h-12 w-12",
    default: "h-16 w-16",
    lg: "h-20 w-20",
  }

  const titleSizeClasses = {
    sm: "text-h4",
    default: "text-h3",
    lg: "text-h2",
  }

  return (
    <motion.div
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        sizeClasses[size],
        className
      )}
    >
      {/* Icon */}
      {icon && (
        <div className={cn(
          "flex items-center justify-center rounded-2xl bg-brand-900 text-text-brand-400 mb-6",
          iconSizeClasses[size]
        )}>
          {icon}
        </div>
      )}

      {/* Content */}
      <div className="max-w-md space-y-3">
        {/* Title */}
        <h3 className={cn(
          "font-semibold text-text-brand-100",
          titleSizeClasses[size]
        )}>
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-body text-text-brand-400 leading-relaxed">
            {description}
          </p>
        )}

        {/* Custom Children */}
        {children && (
          <div className="mt-4">
            {children}
          </div>
        )}

        {/* Actions */}
        {(action || secondaryAction) && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            {action && (
              <EmptyStateAction {...action} />
            )}
            {secondaryAction && (
              <EmptyStateAction {...secondaryAction} />
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function EmptyStateAction({
  label,
  onClick,
  href,
  variant = "default",
  icon,
}: EmptyStateAction) {
  const content = (
    <>
      {icon && icon}
      {label}
    </>
  )

  if (href) {
    return (
      <Button asChild variant={variant}>
        <a href={href}>
          {content}
        </a>
      </Button>
    )
  }

  return (
    <Button onClick={onClick} variant={variant}>
      {content}
    </Button>
  )
}

// Predefined empty states for common scenarios
export function NoDataEmptyState({
  title = "Nenhum dado encontrado",
  description = "Não há dados para exibir no momento. Tente ajustar os filtros ou aguarde novos dados.",
  action,
  ...props
}: Partial<EmptyStateProps>) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      }
      title={title}
      description={description}
      action={action}
      {...props}
    />
  )
}

export function NoResultsEmptyState({
  title = "Nenhum resultado encontrado",
  description = "Sua pesquisa não retornou resultados. Tente usar termos diferentes ou remover alguns filtros.",
  action,
  ...props
}: Partial<EmptyStateProps>) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      }
      title={title}
      description={description}
      action={action}
      {...props}
    />
  )
}

export function ErrorEmptyState({
  title = "Algo deu errado",
  description = "Ocorreu um erro ao carregar os dados. Tente novamente ou entre em contato com o suporte.",
  action = {
    label: "Tentar novamente",
    variant: "default" as const,
  },
  ...props
}: Partial<EmptyStateProps>) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      }
      title={title}
      description={description}
      action={action}
      {...props}
    />
  )
}

// Export individual components for flexibility
export { EmptyStateAction }
