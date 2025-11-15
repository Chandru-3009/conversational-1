// File: src/components/voice/VoiceButton.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Mic, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VoiceButtonProps {
  onClick: () => void;
  isVisible: boolean;
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'compact';
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  onClick,
  isVisible,
  disabled = false,
  className = '',
  variant = 'default'
}) => {
  const buttonVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.5,
      transition: { duration: 0.2 }
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        type: 'spring',
        stiffness: 300,
        damping: 20
      }
    },
    hover: {
      scale: 1.1,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: 0.95
    }
  };

  if (variant === 'compact') {
    return (
      <motion.div
        variants={buttonVariants}
        initial="hidden"
        animate={isVisible ? 'visible' : 'hidden'}
        whileHover="hover"
        whileTap="tap"
        className={`inline-block ${className}`}
      >
        <Button
          onClick={onClick}
          disabled={disabled}
          size="icon"
          className="relative w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 p-0"
          title="Open Voice Assistant"
        >
          <Bot className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={buttonVariants}
      initial="hidden"
      animate={isVisible ? 'visible' : 'hidden'}
      whileHover="hover"
      whileTap="tap"
      className={`inline-block ${className}`}
    >
      <Button
        onClick={onClick}
        disabled={disabled}
        className="relative group bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl px-4 py-2 shadow-lg hover:shadow-xl transition-all duration-300"
        title="Open Voice Assistant"
      >
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          </div>
          <span className="text-sm font-medium">Voice Assistant</span>
        </div>
        
        {/* Ripple effect on hover */}
        <div className="absolute inset-0 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
        </div>
      </Button>
    </motion.div>
  );
};