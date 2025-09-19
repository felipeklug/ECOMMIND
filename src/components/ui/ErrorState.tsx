'use client'

import * as React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'
import { Alert } from './Alert'

interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  message: string
  onRetry?: () => void
  retryLabel?: string
  variant?: 'default' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

const ErrorState = React.forwardRef<HTMLDivElement, ErrorStateProps>(
  ({ 
    className, 
    title = 'Erro ao carregar dados', 
    message, 
    onRetry, 
    retryLabel = 'Tentar novamente',
    variant = 'danger',
    size = 'md',
    ...props 
  }, ref) => {
    const sizeClasses = {
      sm: 'py-4',
      md: 'py-6',
      lg: 'py-8',
    }

    const iconSizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center text-center',
          sizeClasses[size],
          className
        )}
        {...props}
      >
        <Alert variant={variant} className="max-w-md">
          <AlertTriangle className={cn('text-danger', iconSizeClasses[size])} />
          <div className="ml-3 flex-1">
            <h4 className="font-medium text-danger">{title}</h4>
            <p className="text-sm text-danger/80 mt-1">{message}</p>
            
            {onRetry && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="text-danger border-danger hover:bg-danger hover:text-white"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {retryLabel}
                </Button>
              </div>
            )}
          </div>
        </Alert>
      </div>
    )
  }
)

ErrorState.displayName = 'ErrorState'

export { ErrorState }
