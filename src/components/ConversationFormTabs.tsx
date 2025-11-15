import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Bot, List } from 'lucide-react';
import { Agent, Section } from '@/types';
import { Variants } from 'framer-motion';

interface ConversationFormTabsProps {
  activeTab: 'details' | 'sections';
  setActiveTab: (tab: 'details' | 'sections') => void;
  currentAgent: Agent | null;
  sections: Section[];
  itemVariants: Variants;
  onShowSectionForm: () => void;
}

export const ConversationFormTabs: React.FC<ConversationFormTabsProps> = ({
  activeTab,
  setActiveTab,
  currentAgent,
  sections,
  itemVariants,
  onShowSectionForm
}) => {
  const [showWarning, setShowWarning] = React.useState(false);

  React.useEffect(() => {
    if (showWarning) {
      const timer = setTimeout(() => {
        setShowWarning(false);
      }, 3000); // Hide after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [showWarning]);

  const tabs = [
    { id: 'details', label: 'Agent Overview', icon: Bot },
    { id: 'sections', label: 'Intents', icon: List }
  ];

  return (
    <motion.div variants={itemVariants} className="mb-6">
      <div className="flex space-x-2 professional-card rounded-2xl p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'primary' : 'ghost'}
              onClick={() => {
                if (tab.id === 'sections') {
                  if (!currentAgent) { // Check if no agent exists
                    setShowWarning(true);
                    return;
                  }
                  if (sections.length === 0) {
                    onShowSectionForm();
                  }
                }
                setActiveTab(tab.id as 'details' | 'sections');
              }}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300"
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Button>
          );
        })}
      </div>
      {showWarning && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="mt-4 p-3 bg-yellow-100 border border-yellow-300 text-yellow-800 rounded-lg text-sm text-center shadow-md"
        >
          Please create a SAC Car Service Intent first.
        </motion.div>
      )}
    </motion.div>
  );
};