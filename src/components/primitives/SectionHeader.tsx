/**
 * SectionHeader Component - ECOMMIND Design System
 * Premium section header with eyebrow, title, description and CTA
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title: string;
  description?: string;
  cta?: {
    text: string;
    href?: string;
    onClick?: () => void;
    variant?: "default" | "outline" | "ghost";
  };
  align?: "left" | "center" | "right";
  size?: "sm" | "default" | "lg";
}

const SectionHeader = React.forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ 
    className, 
    eyebrow, 
    title, 
    description, 
    cta, 
    align = "left", 
    size = "default",
    ...props 
  }, ref) => {
    const alignmentClasses = {
      left: "text-left",
      center: "text-center",
      right: "text-right"
    };

    const titleSizes = {
      sm: "text-xl md:text-2xl",
      default: "text-2xl md:text-3xl lg:text-4xl",
      lg: "text-3xl md:text-4xl lg:text-5xl"
    };

    const descriptionSizes = {
      sm: "text-sm",
      default: "text-base md:text-lg",
      lg: "text-lg md:text-xl"
    };

    return (
      <div 
        ref={ref} 
        className={cn(
          "space-y-4",
          alignmentClasses[align],
          className
        )} 
        {...props}
      >
        {/* Eyebrow */}
        {eyebrow && (
          <Badge variant="outline" className="inline-flex">
            {eyebrow}
          </Badge>
        )}

        {/* Title */}
        <h2 className={cn(
          "font-bold leading-tight tracking-tight text-foreground",
          titleSizes[size]
        )}>
          {title}
        </h2>

        {/* Description */}
        {description && (
          <p className={cn(
            "text-muted-foreground leading-relaxed max-w-3xl",
            descriptionSizes[size],
            align === "center" && "mx-auto",
            align === "right" && "ml-auto"
          )}>
            {description}
          </p>
        )}

        {/* CTA */}
        {cta && (
          <div className={cn(
            "pt-2",
            align === "center" && "flex justify-center",
            align === "right" && "flex justify-end"
          )}>
            {cta.href ? (
              <Button 
                asChild 
                variant={cta.variant || "default"}
                size={size === "lg" ? "lg" : "default"}
              >
                <a href={cta.href}>
                  {cta.text}
                </a>
              </Button>
            ) : (
              <Button 
                onClick={cta.onClick}
                variant={cta.variant || "default"}
                size={size === "lg" ? "lg" : "default"}
              >
                {cta.text}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }
);

SectionHeader.displayName = "SectionHeader";

export { SectionHeader };
