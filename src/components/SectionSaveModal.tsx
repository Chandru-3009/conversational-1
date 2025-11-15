import React from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, Home, Plus, BarChart3 } from 'lucide-react';

interface SectionSaveModalProps {
  isOpen: boolean;
  sectionName: string;
  intentCount: number;
  onClose: () => void;
  onGoToDashboard: () => void;
  onCreateNewSection: () => void;
  onShowResults: () => void;
}

export const SectionSaveModal: React.FC<SectionSaveModalProps> = ({
  isOpen,
  sectionName,
  intentCount,
  onClose,
  onGoToDashboard,
  onCreateNewSection,
  onShowResults
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Section Saved Successfully!</h3>
          <p className="text-gray-600">
            "{sectionName}" has been saved with {intentCount} intent{intentCount !== 1 ? 's' : ''}.
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => {
              onClose();
              onGoToDashboard();
            }}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 hover:scale-105"
          >
            <Home className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
          
          <Button
            onClick={() => {
              onClose();
              onCreateNewSection();
            }}
            variant="outline"
            className="w-full py-3 rounded-xl transition-all duration-300 hover:scale-105"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Section
          </Button>
          
          <Button
            onClick={() => {
              onClose();
              onShowResults();
            }}
            variant="outline"
            className="w-full py-3 rounded-xl transition-all duration-300 hover:scale-105"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            View Results
          </Button>
        </div>
      </div>
    </div>
  );
};