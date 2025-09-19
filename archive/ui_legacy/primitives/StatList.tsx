/**
 * StatList Component - ECOMMIND Design System
 * List of statistics with icons and descriptions
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface StatItem {
  id: string;
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: "up" | "down" | "neutral";
  delta?: string;
  variant?: "default" | "success" | "warning" | "error";
}

export interface StatListProps extends React.HTMLAttributes<HTMLDivElement> {
  items: StatItem[];
  orientation?: "vertical" | "horizontal";
  size?: "sm" | "default" | "lg";
}

const StatList = React.forwardRef<HTMLDivElement, StatListProps>(
  ({ className, items, orientation = "vertical", size = "default", ...props }, ref) => {
    const isHorizontal = orientation === "horizontal";
    
    const containerClasses = cn(
      "space-y-4",
      isHorizontal && "flex flex-wrap gap-6 space-y-0",
      className
    );

    const itemClasses = cn(
      "flex items-center gap-3 p-3 rounded-xl border border-primary-800 bg-surface-2 transition-all hover:border-primary-700 hover:shadow-soft",
      size === "sm" && "p-2 gap-2",
      size === "lg" && "p-4 gap-4",
      isHorizontal && "flex-1 min-w-[200px]"
    );

    const getVariantColor = (variant?: string) => {
      switch (variant) {
        case "success":
          return "text-success";
        case "warning":
          return "text-warning";
        case "error":
          return "text-error";
        default:
          return "text-primary-400";
      }
    };

    return (
      <div ref={ref} className={containerClasses} {...props}>
        {items.map((item) => (
          <div key={item.id} className={itemClasses}>
            {/* Icon */}
            {item.icon && (
              <div className={cn("flex-shrink-0", getVariantColor(item.variant))}>
                {item.icon}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={cn(
                  "text-sm font-medium text-muted-foreground truncate",
                  size === "sm" && "text-xs",
                  size === "lg" && "text-base"
                )}>
                  {item.label}
                </p>
                
                {item.delta && (
                  <Badge 
                    variant={
                      item.trend === "up" ? "success" : 
                      item.trend === "down" ? "error" : 
                      "secondary"
                    }
                    className="text-xs"
                  >
                    {item.delta}
                  </Badge>
                )}
              </div>
              
              <p className={cn(
                "font-bold text-foreground",
                size === "sm" && "text-lg",
                size === "default" && "text-xl",
                size === "lg" && "text-2xl"
              )}>
                {item.value}
              </p>
              
              {item.description && (
                <p className={cn(
                  "text-xs text-muted-foreground mt-1 leading-relaxed",
                  size === "sm" && "text-xs",
                  size === "lg" && "text-sm"
                )}>
                  {item.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }
);

StatList.displayName = "StatList";

export { StatList };
