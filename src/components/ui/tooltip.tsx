'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface TooltipProps {
  children: React.ReactNode
  content: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  ({ children, content, side = 'top', className }, ref) => {
    const [isVisible, setIsVisible] = React.useState(false)

    const getSideClasses = () => {
      switch (side) {
        case 'top':
          return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2'
        case 'bottom':
          return 'top-full left-1/2 transform -translate-x-1/2 mt-2'
        case 'left':
          return 'right-full top-1/2 transform -translate-y-1/2 mr-2'
        case 'right':
          return 'left-full top-1/2 transform -translate-y-1/2 ml-2'
        default:
          return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2'
      }
    }

    const getArrowClasses = () => {
      switch (side) {
        case 'top':
          return 'top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent border-t-gray-900'
        case 'bottom':
          return 'bottom-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent border-b-gray-900'
        case 'left':
          return 'left-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent border-l-gray-900'
        case 'right':
          return 'right-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent border-r-gray-900'
        default:
          return 'top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent border-t-gray-900'
      }
    }

    return (
      <div
        ref={ref}
        className="relative inline-block"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
      >
        {children}
        {isVisible && (
          <div
            className={cn(
              'absolute z-50 px-2 py-1 text-xs text-white bg-gray-900 rounded shadow-lg whitespace-nowrap',
              getSideClasses(),
              className
            )}
            role="tooltip"
          >
            {content}
            <div
              className={cn(
                'absolute w-0 h-0 border-4',
                getArrowClasses()
              )}
            />
          </div>
        )}
      </div>
    )
  }
)

Tooltip.displayName = 'Tooltip'

export { Tooltip }
