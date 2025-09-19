import * as React from "react"
import { cn } from "@/lib/utils"

interface LogoWordProps {
  className?: string
  size?: "sm" | "default" | "lg" | "xl"
  variant?: "default" | "white" | "gradient"
}

export function LogoWord({ 
  className, 
  size = "default", 
  variant = "default" 
}: LogoWordProps) {
  const sizeClasses = {
    sm: "h-6",
    default: "h-8",
    lg: "h-12",
    xl: "h-16",
  }

  const getTextColor = () => {
    switch (variant) {
      case "white":
        return "text-white"
      case "gradient":
        return "text-gradient-brand"
      default:
        return "text-brand-600"
    }
  }

  return (
    <div className={cn("flex items-center", className)}>
      <svg
        className={cn(sizeClasses[size], "w-auto")}
        viewBox="0 0 200 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="ECOMMIND"
      >
        <text
          x="0"
          y="30"
          className={cn(
            "font-display font-bold tracking-tight",
            getTextColor()
          )}
          fontSize="28"
          fill="currentColor"
        >
          ECOMMIND
        </text>
      </svg>
    </div>
  )
}

// Text-based version for better accessibility and SEO
export function LogoWordText({ 
  className, 
  size = "default", 
  variant = "default" 
}: LogoWordProps) {
  const sizeClasses = {
    sm: "text-lg",
    default: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  }

  const getTextColor = () => {
    switch (variant) {
      case "white":
        return "text-white"
      case "gradient":
        return "text-gradient-brand"
      default:
        return "text-brand-600"
    }
  }

  return (
    <span
      className={cn(
        "font-display font-bold tracking-tight",
        sizeClasses[size],
        getTextColor(),
        className
      )}
    >
      ECOMMIND
    </span>
  )
}

// Animated version for special occasions
export function LogoWordAnimated({ 
  className, 
  size = "default", 
  variant = "default" 
}: LogoWordProps) {
  const sizeClasses = {
    sm: "text-lg",
    default: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  }

  const getTextColor = () => {
    switch (variant) {
      case "white":
        return "text-white"
      case "gradient":
        return "text-gradient-brand"
      default:
        return "text-brand-600"
    }
  }

  return (
    <div className={cn("overflow-hidden", className)}>
      <span
        className={cn(
          "font-display font-bold tracking-tight inline-block",
          sizeClasses[size],
          getTextColor(),
          "animate-fade-in-up"
        )}
        style={{
          animationDelay: "0.1s",
          animationFillMode: "both",
        }}
      >
        {"ECOMMIND".split("").map((letter, index) => (
          <span
            key={index}
            className="inline-block"
            style={{
              animationDelay: `${0.1 + index * 0.05}s`,
              animationFillMode: "both",
            }}
          >
            {letter}
          </span>
        ))}
      </span>
    </div>
  )
}
