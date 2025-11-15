import React from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface StatusIndicatorProps {
  status: 'completed' | 'in-progress' | 'pending' | 'error';
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = 'md'
}) => {
  const statusConfig = {
    completed: {
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      label: 'Completed'
    },
    'in-progress': {
      icon: null,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      label: 'In Progress'
    },
    pending: {
      icon: null,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
      label: 'Pending'
    },
    error: {
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      label: 'Error'
    }
  };

  const config = statusConfig[status];

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`p-1 rounded-full ${config.bgColor}`}>
        {config.icon && <config.icon className={`${sizeClasses[size]} ${config.color}`} />}
      </div>
      {label && (
        <span className="text-sm text-gray-600">{label}</span>
      )}
    </div>
  );
}; 