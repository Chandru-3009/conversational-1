import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './button';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { X, AlertCircle, Trash2, CheckCircle } from 'lucide-react';
import { Input } from './input';
import { Textarea } from './textarea';
import { Toggle } from '@/components/ui/toggle';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
  showCloseButton = true
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        
        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md"
        >
          <Card className={`professional-card rounded-2xl shadow-2xl ${className}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-xl font-bold text-gray-900">{title}</CardTitle>
              {showCloseButton && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {children}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Delete Confirmation Modal Props
interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isDeleting?: boolean;
  error?: string;
  itemType?: 'agent' | 'section' | 'intent';
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  isDeleting = false,
  error,
  itemType = 'item'
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        
        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md"
        >
          <Card className="professional-card rounded-2xl shadow-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center text-red-600 mb-2">
                <AlertCircle className="w-6 h-6 mr-2" />
                <CardTitle className="text-xl font-bold">{title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-gray-700 leading-relaxed">{message}</p>
              
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={onConfirm}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"
                      />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete {itemType}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}; 

// Section Creation Modal Props
interface SectionCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSection: (sectionData: { name: string; intro: string }) => void;
}

export const SectionCreationModal: React.FC<SectionCreationModalProps> = ({
  isOpen,
  onClose,
  onCreateSection
}) => {
  const [sectionName, setSectionName] = useState('');
  const [sectionIntro, setSectionIntro] = useState('');

  const handleCreateSection = () => {
    if (sectionName.trim() && sectionIntro.trim()) {
      onCreateSection({ 
        name: sectionName.trim(), 
        intro: sectionIntro.trim() 
      });
      // Reset form
      setSectionName('');
      setSectionIntro('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Create New Section"
      showCloseButton={false}
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="sectionName" className="block text-sm font-medium text-gray-700 mb-2">
            Section Name
          </label>
          <Input
            id="sectionName"
            value={sectionName}
            onChange={(e) => setSectionName(e.target.value)}
            placeholder="e.g., Dietary Assessment"
            className="w-full"
          />
        </div>
        
        <div>
          <label htmlFor="sectionIntro" className="block text-sm font-medium text-gray-700 mb-2">
            Section Introduction
          </label>
          <Textarea
            id="sectionIntro"
            value={sectionIntro}
            onChange={(e) => setSectionIntro(e.target.value)}
            placeholder="Provide a brief description of this section"
            className="w-full"
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateSection}
            disabled={!sectionName.trim() || !sectionIntro.trim()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            Create Section
          </Button>
        </div>
      </div>
    </Modal>
  );
}; 

// Intent Creation Modal Props
interface IntentCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateIntent: (intentData: { 
    question: string; 
    dataCaptured: string; 
    isMandatory: boolean 
  }) => void;
}

export const IntentCreationModal: React.FC<IntentCreationModalProps> = ({
  isOpen,
  onClose,
  onCreateIntent
}) => {
  const [question, setQuestion] = useState('');
  const [dataCaptured, setDataCaptured] = useState('');
  const [isMandatory, setIsMandatory] = useState(false);

  const handleCreateIntent = () => {
 
    // Trim and validate inputs
    const trimmedQuestion = question.trim();
    const trimmedDataCaptured = dataCaptured.trim();

    if (!trimmedQuestion) {
      console.warn('IntentCreationModal: Question is required');
      alert('Please enter a question for the intent.');
      return;
    }

    try {
      onCreateIntent({ 
        question: trimmedQuestion, 
        dataCaptured: trimmedDataCaptured,  // Pass the original dataCaptured
        isMandatory 
      });
      
      // Reset form
      setQuestion('');
      setDataCaptured('');
      setIsMandatory(false);
      onClose();
    } catch (error) {
      console.error('IntentCreationModal: Error creating intent', error);
      alert('Failed to create intent. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Create New Intent"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="intentQuestion" className="block text-sm font-medium text-gray-700 mb-2">
            Question
          </label>
          <Input
            id="intentQuestion"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., What is your age?"
            className="w-full"
          />
        </div>
        
        <div>
          <label htmlFor="intentDataCaptured" className="block text-sm font-medium text-gray-700 mb-2">
            Fields to Extract
          </label>
          <Input
            id="intentDataCaptured"
            value={dataCaptured}
            onChange={(e) => setDataCaptured(e.target.value)}
            placeholder="e.g., age, name, email"
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">
            Comma-separated list of fields to capture from user response
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Toggle 
            checked={isMandatory}
            onChange={(checked) => setIsMandatory(checked)}
            label="Mandatory Intent"
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateIntent}
            disabled={!question.trim() || !dataCaptured.trim()}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            Create Intent
          </Button>
        </div>
      </div>
    </Modal>
  );
}; 
// Export SaveSectionConfirmationModal
export const SaveSectionConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  sectionName?: string | null;
}> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  sectionName 
}) => {
  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Save Section"
    >
      <div className="p-4 space-y-4">
        <div className="bg-green-50 p-3 rounded-md text-center">
          <h3 className="font-semibold text-green-800 text-lg mb-2">Section Saved Successfully</h3>
          <p className="text-green-700">
            Section "{sectionName || 'Unnamed Section'}" has been saved.
          </p>
        </div>
        
        <div className="flex justify-end space-x-2 mt-4">
          <button 
            onClick={onSave}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Continue
          </button>
        </div>
      </div>
    </Modal>
  );
}; 

// Section Edit Modal Props
interface SectionEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateSection: (sectionData: { name: string; intro: string }) => void;
  sectionName: string;
  sectionIntro: string;
  sectionId?: string; // Add sectionId prop
  agentId?: string; // Add agentId prop
  onDirectUpdate?: (agentId: string, sectionId: string, updates: { name: string; about: string }) => Promise<void>; // Add direct update function
}

export const SectionEditModal: React.FC<SectionEditModalProps> = ({
  isOpen,
  onClose,
  onUpdateSection,
  sectionName,
  sectionIntro,
  sectionId,
  agentId,
  onDirectUpdate
}) => {
  const [name, setName] = useState(sectionName);
  const [intro, setIntro] = useState(sectionIntro);
  const [isUpdating, setIsUpdating] = useState(false);

  // Update local state when props change
  React.useEffect(() => {
    setName(sectionName);
    setIntro(sectionIntro);
  }, [sectionName, sectionIntro]);

  const handleUpdateSection = async () => {
    if (name.trim() && intro.trim()) {
      setIsUpdating(true);
      try {
        // First update local state
        onUpdateSection({ 
          name: name.trim(), 
          intro: intro.trim() 
        });
        
        // Then make direct API call if available
        if (onDirectUpdate && agentId && sectionId) {
          await onDirectUpdate(agentId, sectionId, {
            name: name.trim(),
            about: intro.trim()
          });
        }
        
        onClose();
      } catch (error) {
        console.error('Failed to update section:', error);
        alert('Failed to update section. Please try again.');
      } finally {
        setIsUpdating(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Edit Section"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="editSectionName" className="block text-sm font-medium text-gray-700 mb-2">
            Section Name
          </label>
          <Input
            id="editSectionName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Dietary Assessment"
            className="w-full"
          />
        </div>
        
        <div>
          <label htmlFor="editSectionIntro" className="block text-sm font-medium text-gray-700 mb-2">
            Section Introduction
          </label>
          <Textarea
            id="editSectionIntro"
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            placeholder="Provide a brief description of this section"
            className="w-full"
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateSection}
            disabled={!name.trim() || !intro.trim() || isUpdating}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {isUpdating ? 'Updating...' : 'Update Section'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// Intent Edit Modal Props
interface IntentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateIntent: (intentData: { 
    question: string; 
    dataCaptured: string; 
    isMandatory: boolean 
  }) => void;
  question: string;
  dataCaptured: string;
  isMandatory: boolean;
  sectionId?: string; // Add sectionId prop
  intentId?: string; // Add intentId prop
  agentId?: string; // Add agentId prop
  onDirectUpdate?: (agentId: string, sectionId: string, intentId: string, updates: { intent?: string; fieldsToExtract?: Array<{name: string; type: string; description: string; example: string; validation: string}>; isMandatory?: boolean }) => Promise<void>; // Add direct update function
}

export const IntentEditModal: React.FC<IntentEditModalProps> = ({
  isOpen,
  onClose,
  onUpdateIntent,
  question,
  dataCaptured,
  isMandatory,
  sectionId,
  intentId,
  agentId,
  onDirectUpdate
}) => {
  const [intentQuestion, setIntentQuestion] = useState(question);
  const [intentDataCaptured, setIntentDataCaptured] = useState(dataCaptured);
  const [intentIsMandatory, setIntentIsMandatory] = useState(isMandatory);
  const [isUpdating, setIsUpdating] = useState(false);

  // Update local state when props change
  React.useEffect(() => {
    setIntentQuestion(question);
    setIntentDataCaptured(dataCaptured);
    setIntentIsMandatory(isMandatory);
  }, [question, dataCaptured, isMandatory]);

  const handleUpdateIntent = async () => {
    const trimmedQuestion = intentQuestion.trim();
    const trimmedDataCaptured = intentDataCaptured.trim();

    if (!trimmedQuestion) {
      alert('Please enter a question for the intent.');
      return;
    }

    setIsUpdating(true);
    try {
      // First update local state
      onUpdateIntent({ 
        question: trimmedQuestion, 
        dataCaptured: trimmedDataCaptured,
        isMandatory: intentIsMandatory 
      });
      
      // Then make direct API call if available
      if (onDirectUpdate && agentId && sectionId && intentId) {
        // Convert dataCaptured to fieldsToExtract format
        const fieldsToExtract = trimmedDataCaptured.split(/[,\s]+/).filter(name => name.trim().length > 0).map(name => ({
          name: name.trim(),
          type: "string",
          description: `The ${name.trim()} provided by the user`,
          example: name.trim() === 'name' ? "John Doe" : 
                   name.trim() === 'age' ? "25" : 
                   name.trim() === 'email' ? "john.doe@example.com" : 
                   "Example value",
          validation: `${name.trim()} must be provided.`
        }));
        
        await onDirectUpdate(agentId, sectionId, intentId, {
          intent: trimmedQuestion,
          fieldsToExtract,
          isMandatory: intentIsMandatory
        });
      }
      
      onClose();
    } catch (error) {
      console.error('IntentEditModal: Error updating intent', error);
      alert('Failed to update intent. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Edit Intent"
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="editIntentQuestion" className="block text-sm font-medium text-gray-700 mb-2">
            Question
          </label>
          <Input
            id="editIntentQuestion"
            value={intentQuestion}
            onChange={(e) => setIntentQuestion(e.target.value)}
            placeholder="e.g., What is your age?"
            className="w-full"
          />
        </div>
        
        <div>
          <label htmlFor="editIntentDataCaptured" className="block text-sm font-medium text-gray-700 mb-2">
            Fields to Extract
          </label>
          <Input
            id="editIntentDataCaptured"
            value={intentDataCaptured}
            onChange={(e) => setIntentDataCaptured(e.target.value)}
            placeholder="e.g., age, name, email"
            className="w-full"
          />
          <p className="text-xs text-gray-500 mt-1">
            Comma-separated list of fields to capture from user response
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Toggle 
            checked={intentIsMandatory}
            onChange={(checked) => setIntentIsMandatory(checked)}
            label="Mandatory Intent"
          />
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateIntent}
            disabled={!intentQuestion.trim() || isUpdating}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {isUpdating ? 'Updating...' : 'Update Intent'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}; 
