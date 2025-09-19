import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Input, InputProps } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle, Info } from "lucide-react"

interface FormFieldProps {
  label?: string
  hint?: string
  error?: string
  success?: string
  required?: boolean
  optional?: boolean
  children?: React.ReactNode
  className?: string
  labelClassName?: string
  id?: string
}

export function FormField({
  label,
  hint,
  error,
  success,
  required,
  optional,
  children,
  className,
  labelClassName,
  id,
}: FormFieldProps) {
  const fieldId = id || React.useId()
  const hasError = !!error
  const hasSuccess = !!success
  const hasHint = !!hint

  return (
    <div className={cn("space-y-2", className)}>
      {/* Label */}
      {label && (
        <div className="flex items-center justify-between">
          <Label
            htmlFor={fieldId}
            className={cn(
              "text-sm font-medium text-foreground",
              {
                "text-danger": hasError,
                "text-success": hasSuccess,
              },
              labelClassName
            )}
          >
            {label}
            {required && (
              <span className="text-danger ml-1" aria-label="required">
                *
              </span>
            )}
          </Label>
          
          {optional && (
            <Badge variant="neutral" size="sm">
              Opcional
            </Badge>
          )}
        </div>
      )}

      {/* Input/Children */}
      <div className="relative">
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, {
              id: fieldId,
              error: hasError,
              success: hasSuccess,
              "aria-describedby": cn(
                hasError && `${fieldId}-error`,
                hasSuccess && `${fieldId}-success`,
                hasHint && `${fieldId}-hint`
              ).trim() || undefined,
              "aria-invalid": hasError,
              "aria-required": required,
            } as any)
          }
          return child
        })}
      </div>

      {/* Hint */}
      {hint && !error && !success && (
        <div
          id={`${fieldId}-hint`}
          className="flex items-start gap-2 text-caption text-muted-foreground"
        >
          <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{hint}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          id={`${fieldId}-error`}
          className="flex items-start gap-2 text-caption text-danger"
          role="alert"
          aria-live="polite"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div
          id={`${fieldId}-success`}
          className="flex items-start gap-2 text-caption text-success"
          role="status"
          aria-live="polite"
        >
          <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </div>
  )
}

// Convenience components for common field types
interface TextFieldProps extends Omit<FormFieldProps, "children"> {
  inputProps?: Omit<InputProps, "error" | "success">
  placeholder?: string
  type?: string
}

export function TextField({
  inputProps,
  placeholder,
  type = "text",
  ...fieldProps
}: TextFieldProps) {
  return (
    <FormField {...fieldProps}>
      <Input
        type={type}
        placeholder={placeholder}
        {...inputProps}
      />
    </FormField>
  )
}

interface TextareaFieldProps extends Omit<FormFieldProps, "children"> {
  textareaProps?: React.ComponentProps<typeof Textarea>
  placeholder?: string
  rows?: number
}

export function TextareaField({
  textareaProps,
  placeholder,
  rows = 4,
  ...fieldProps
}: TextareaFieldProps) {
  return (
    <FormField {...fieldProps}>
      <Textarea
        placeholder={placeholder}
        rows={rows}
        {...textareaProps}
      />
    </FormField>
  )
}

// Field group for related fields
interface FieldGroupProps {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
}

export function FieldGroup({
  title,
  description,
  children,
  className,
}: FieldGroupProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {(title || description) && (
        <div className="space-y-1">
          {title && (
            <h3 className="text-h4 font-semibold text-foreground">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-body text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}
      
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

// Form section with divider
interface FormSectionProps {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
}

export function FormSection({
  title,
  description,
  children,
  className,
}: FormSectionProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {(title || description) && (
        <div className="space-y-2 pb-4 border-b border-brand-800">
          {title && (
            <h2 className="text-h3 font-semibold text-foreground">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-body text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}
      
      {children}
    </div>
  )
}
