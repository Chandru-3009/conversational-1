import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface ConversationFormHeaderProps {
  onGoToDashboard: () => void;
  itemVariants: any;
}

export const ConversationFormHeader: React.FC<ConversationFormHeaderProps> = ({ 
  onGoToDashboard, 
  itemVariants 
}) => {
  const { currentAgent } = useApp();

  return (
    <motion.div variants={itemVariants} className="mb-8">
      <div className="flex items-center justify-between professional-card rounded-2xl p-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="primary"
            onClick={onGoToDashboard}
            className="text-white border-gray-300 hover:bg-gray-50 px-6 py-3 rounded-xl hover:scale-105 transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="ml-[100px] text-3xl font-bold text-gray-900">
              {currentAgent ? 'Edit Agent Flow' : 'Create New Agent Flow'}
            </h1>
            <p className="ml-[60px] mt-[10px] text-gray-600">
              Build an intelligent conversation flow for nutrition guidance
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};