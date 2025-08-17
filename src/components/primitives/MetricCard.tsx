/**
 * MetricCard Component - ECOMMIND Design System
 * Premium metric display with trend indicators
 */

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const metricCardVariants = cva(
  "transition-all hover:shadow-glow",
  {
    variants: {
      size: {
        default: "p-6",
        sm: "p-4",
        lg: "p-8",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

export interface MetricCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof metricCardVariants> {
  label: string;
  value: string | number;
  delta?: string | number;
  trend?: "up" | "down" | "neutral";
  icon?: React.ReactNode;
  description?: string;
  loading?: boolean;
}

const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  ({ 
    className, 
    size, 
    label, 
    value, 
    delta, 
    trend = "neutral", 
    icon, 
    description,
    loading = false,
    ...props 
  }, ref) => {
    const getTrendIcon = () => {
      switch (trend) {
        case "up":
          return <TrendingUp className="w-3 h-3" />;
        case "down":
          return <TrendingDown className="w-3 h-3" />;
        default:
          return <Minus className="w-3 h-3" />;
      }
    };

    const getTrendVariant = () => {
      switch (trend) {
        case "up":
          return "success";
        case "down":
          return "error";
        default:
          return "secondary";
      }
    };

    if (loading) {
      return (
        <Card ref={ref} className={cn(metricCardVariants({ size, className }))} {...props}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-primary-800 rounded animate-pulse w-20" />
              {icon && <div className="h-5 w-5 bg-primary-800 rounded animate-pulse" />}
            </div>
            <div className="h-8 bg-primary-800 rounded animate-pulse w-24" />
            {delta && <div className="h-4 bg-primary-800 rounded animate-pulse w-16" />}
            {description && <div className="h-3 bg-primary-800 rounded animate-pulse w-full" />}
          </div>
        </Card>
      );
    }

    return (
      <Card ref={ref} className={cn(metricCardVariants({ size, className }))} {...props}>
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            {icon && (
              <div className="text-primary-400">
                {icon}
              </div>
            )}
          </div>

          {/* Value */}
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            
            {/* Delta */}
            {delta && (
              <div className="flex items-center gap-1">
                <Badge variant={getTrendVariant()} className="text-xs px-1.5 py-0.5">
                  {getTrendIcon()}
                  {delta}
                </Badge>
              </div>
            )}
          </div>

          {/* Description */}
          {description && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </Card>
    );
  }
);

MetricCard.displayName = "MetricCard";

export { MetricCard, metricCardVariants };
