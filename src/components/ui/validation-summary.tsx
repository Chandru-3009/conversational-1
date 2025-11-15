import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ValidationSummaryProps {
  isValid: boolean;
  errorCount: number;
  className?: string;
}

export const ValidationSummary: React.FC<ValidationSummaryProps> = ({
  isValid,
  errorCount,
  className
}) => {
  if (isValid) {
    return (
      <div className={cn(
        "flex items-center gap-2 text-sm text-green-600 bg-green-50 border border-green-200 rounded-xl p-3 animate-in",
        className
      )}>
        <CheckCircle className="w-4 h-4 flex-shrink-0" />
        <span className="font-medium">Form is valid and ready to save</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3 animate-in",
      className
    )}>
      <XCircle className="w-4 h-4 flex-shrink-0" />
      <span className="font-medium">
        {errorCount === 1 
          ? 'Please fix the validation error below' 
          : `Please fix the ${errorCount} validation errors below`
        }
      </span>
    </div>
  );
}; 