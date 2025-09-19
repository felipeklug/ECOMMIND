import * as React from "react"
import { cn } from "@/lib/utils"

interface LogoMarkProps {
  className?: string
  size?: "sm" | "default" | "lg" | "xl"
  variant?: "default" | "white" | "gradient"
}

export function LogoMark({ 
  className, 
  size = "default", 
  variant = "default" 
}: LogoMarkProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    default: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16",
  }

  const getColors = () => {
    switch (variant) {
      case "white":
        return {
          primary: "#FFFFFF",
          secondary: "#EDE9FE",
          accent: "#F0ABFC",
        }
      case "gradient":
        return {
          primary: "url(#logo-gradient-primary)",
          secondary: "url(#logo-gradient-secondary)",
          accent: "url(#logo-gradient-accent)",
        }
      default:
        return {
          primary: "#6D28D9", // brand-600
          secondary: "#8B5CF6", // brand-500
          accent: "#DB2777",   // accent-600
        }
    }
  }

  const colors = getColors()

  return (
    <svg
      className={cn(sizeClasses[size], className)}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ECOMMIND Logo"
    >
      {variant === "gradient" && (
        <defs>
          <linearGradient
            id="logo-gradient-primary"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient
            id="logo-gradient-secondary"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
          <linearGradient
            id="logo-gradient-accent"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#DB2777" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
      )}
      
      {/* Main E shape */}
      <path
        d="M4 6C4 4.89543 4.89543 4 6 4H24C25.1046 4 26 4.89543 26 6V8C26 9.10457 25.1046 10 24 10H10V14H22C23.1046 14 24 14.8954 24 16V18C24 19.1046 23.1046 20 22 20H10V24H26C27.1046 24 28 24.8954 28 26C28 27.1046 27.1046 28 26 28H6C4.89543 28 4 27.1046 4 26V6Z"
        fill={colors.primary}
      />
      
      {/* Mind connection dots */}
      <circle
        cx="20"
        cy="8"
        r="2"
        fill={colors.accent}
      />
      <circle
        cx="24"
        cy="12"
        r="1.5"
        fill={colors.secondary}
      />
      <circle
        cx="20"
        cy="16"
        r="1"
        fill={colors.accent}
      />
      
      {/* Connection lines */}
      <path
        d="M20 10L22.5 11.5M22.5 12.5L20 14"
        stroke={colors.secondary}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Alternative simplified version
export function LogoMarkSimple({ 
  className, 
  size = "default", 
  variant = "default" 
}: LogoMarkProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    default: "h-8 w-8",
    lg: "h-12 w-12",
    xl: "h-16 w-16",
  }

  const getColor = () => {
    switch (variant) {
      case "white":
        return "#FFFFFF"
      case "gradient":
        return "url(#simple-gradient)"
      default:
        return "#6D28D9" // brand-600
    }
  }

  return (
    <svg
      className={cn(sizeClasses[size], className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ECOMMIND Logo"
    >
      {variant === "gradient" && (
        <defs>
          <linearGradient
            id="simple-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#DB2777" />
          </linearGradient>
        </defs>
      )}
      
      {/* Simplified E with modern touch */}
      <path
        d="M3 4C3 3.44772 3.44772 3 4 3H20C20.5523 3 21 3.44772 21 4V6C21 6.55228 20.5523 7 20 7H7V10H17C17.5523 10 18 10.4477 18 11V13C18 13.5523 17.5523 14 17 14H7V17H21C21.5523 17 22 17.4477 22 18V20C22 20.5523 21.5523 21 21 21H4C3.44772 21 3 20.5523 3 20V4Z"
        fill={getColor()}
      />
    </svg>
  )
}
