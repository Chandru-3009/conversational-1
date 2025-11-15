import * as React from "react"
import { cn } from "@/lib/utils"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  success?: boolean;
  loading?: boolean;
  label?: string;
  helperText?: string;
  showValidation?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, success, loading, label, helperText, showValidation = false, ...props }, ref) => {
    const getValidationIcon = () => {
      if (loading) {
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
      }
      if (success && showValidation) {
        return <CheckCircle className="w-4 h-4 text-green-500" />
      }
      if (error && showValidation) {
        return <AlertCircle className="w-4 h-4 text-red-500" />
      }
      return null
    }

    return (
      <div className="relative">
        {/* Label above the field */}
        {label && (
          <label
            className={cn(
              "block text-sm font-medium mb-2",
              error ? "text-red-500" : success ? "text-green-500" : "text-gray-700"
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          <input
            type={type}
            className={cn(
              "flex h-12 w-full rounded-lg border bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
              error && "border-red-500 focus-visible:ring-red-500",
              success && "border-green-500 focus-visible:ring-green-500",
              !error && !success && "border-gray-300 focus:border-blue-500 focus-visible:ring-blue-500",
              className
            )}
            ref={ref}
            {...props}
          />

          {/* Validation Icon */}
          {getValidationIcon() && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              {getValidationIcon()}
            </div>
          )}
        </div>

        {/* Helper Text */}
        {helperText && (
          <p className={cn(
            "mt-1 text-xs",
            error ? "text-red-500" : success ? "text-green-500" : "text-gray-500"
          )}>
            {helperText}
          </p>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }