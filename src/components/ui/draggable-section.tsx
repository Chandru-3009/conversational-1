import React from 'react';
import { motion } from 'framer-motion';
import { GripVertical, CheckCircle } from 'lucide-react';
import { Section } from '@/types';

interface DraggableSectionProps {
  section: Section;
  index: number;
  isCompleted: boolean;
  onRemove: () => void;
  children: React.ReactNode;
}

export const DraggableSection: React.FC<DraggableSectionProps> = ({
  section,
  index,
  isCompleted,
  onRemove,
  children
}) => {

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      className="relative"
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r-full opacity-0 hover:opacity-100 transition-opacity" />
      
      <div className="flex items-center space-x-2 p-2">
        <div className="flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              {index + 1}
            </div>
            <span className="font-semibold text-gray-800">
              {section.name || `Section ${index + 1}`}
            </span>
            {isCompleted && (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
            <span className="text-sm text-gray-500">
              {section.intents.length} intent{section.intents.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        
        <button
          onClick={onRemove}
          className="p-1 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
        >
          Remove
        </button>
      </div>
      
      {children}
    </motion.div>
  );
}; 