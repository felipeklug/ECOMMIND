import * as React from "react"
import { cn } from "@/lib/utils"
import { LogoMark } from "./LogoMark"
import { LogoWordText } from "./LogoWord"

interface LogoLockupProps {
  className?: string
  size?: "sm" | "default" | "lg" | "xl"
  variant?: "default" | "white" | "gradient"
  orientation?: "horizontal" | "vertical"
  showTagline?: boolean
}

export function LogoLockup({ 
  className, 
  size = "default", 
  variant = "default",
  orientation = "horizontal",
  showTagline = false
}: LogoLockupProps) {
  const isHorizontal = orientation === "horizontal"

  const containerClasses = cn(
    "flex items-center",
    {
      "flex-row gap-3": isHorizontal,
      "flex-col gap-2": !isHorizontal,
    }
  )

  const taglineClasses = cn(
    "text-caption font-medium",
    {
      "text-text-brand-400": variant === "default",
      "text-white/80": variant === "white",
      "text-gradient-purple": variant === "gradient",
    }
  )

  return (
    <div className={cn(containerClasses, className)}>
      {/* Logo Mark + Word */}
      <div className={cn(
        "flex items-center",
        {
          "gap-3": isHorizontal,
          "gap-2 flex-col": !isHorizontal,
        }
      )}>
        <LogoMark 
          size={size} 
          variant={variant}
        />
        <LogoWordText 
          size={size} 
          variant={variant}
        />
      </div>

      {/* Tagline */}
      {showTagline && (
        <div className={cn(
          taglineClasses,
          {
            "ml-4 pl-4 border-l border-brand-700": isHorizontal && variant === "default",
            "ml-4 pl-4 border-l border-white/30": isHorizontal && variant === "white",
            "mt-1": !isHorizontal,
          }
        )}>
          Gestão Inteligente para E-commerce
        </div>
      )}
    </div>
  )
}

// Compact version for headers and navigation
export function LogoLockupCompact({ 
  className, 
  variant = "default",
  href = "/",
}: {
  className?: string
  variant?: "default" | "white" | "gradient"
  href?: string
}) {
  const content = (
    <div className="flex items-center gap-2">
      <LogoMark size="sm" variant={variant} />
      <LogoWordText size="sm" variant={variant} />
    </div>
  )

  if (href) {
    return (
      <a 
        href={href}
        className={cn(
          "flex items-center transition-opacity hover:opacity-80",
          className
        )}
        aria-label="ECOMMIND - Página inicial"
      >
        {content}
      </a>
    )
  }

  return (
    <div className={cn("flex items-center", className)}>
      {content}
    </div>
  )
}

// Full lockup for hero sections and marketing
export function LogoLockupHero({ 
  className,
  variant = "gradient"
}: {
  className?: string
  variant?: "default" | "white" | "gradient"
}) {
  return (
    <div className={cn("text-center space-y-4", className)}>
      <div className="flex justify-center">
        <LogoLockup 
          size="xl"
          variant={variant}
          orientation="vertical"
        />
      </div>
      
      <div className={cn(
        "text-body font-medium max-w-md mx-auto",
        {
          "text-text-brand-400": variant === "default",
          "text-white/80": variant === "white",
          "text-gradient-purple": variant === "gradient",
        }
      )}>
        A única plataforma que transforma seu WhatsApp no centro de comando 
        do seu e-commerce, unindo BI em tempo real, gestão de equipe e alertas 
        inteligentes numa experiência conversacional premium.
      </div>
    </div>
  )
}

// Minimal version for favicons and small spaces
export function LogoLockupMinimal({ 
  className,
  variant = "default"
}: {
  className?: string
  variant?: "default" | "white" | "gradient"
}) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <LogoMark size="sm" variant={variant} />
      <span className={cn(
        "font-display font-bold text-sm tracking-tight",
        {
          "text-brand-600": variant === "default",
          "text-white": variant === "white",
          "text-gradient-brand": variant === "gradient",
        }
      )}>
        E
      </span>
    </div>
  )
}
