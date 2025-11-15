import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorMessageProps {
  message?: string;
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  className 
}) => {
  if (!message) return null;

  return (
    <div className={cn(
      "flex items-center gap-2 text-sm text-red-600 mt-1 animate-in fade-in duration-200",
      className
    )}>
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );
}; 