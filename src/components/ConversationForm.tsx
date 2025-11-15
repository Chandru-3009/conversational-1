import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useApp } from '@/context/AppContext';
import { Section, Agent } from '@/types';
import { conversationFormSchema, ConversationFormData } from '@/lib/validation';
import { ValidationSummary } from '@/components/ui/validation-summary';
import { AgentDetails } from './AgentDetails';
import { Sections } from './Sections';
import { SectionSaveModal } from './SectionSaveModal';
import { ConversationFormHeader } from './ConversationFormHeader';
import { ConversationFormTabs } from './ConversationFormTabs';
import { AnimatedBackground, AnimationStyles } from './AnimatedBackground';

// Helper function to check if an ID is a MongoDB ObjectId
const isMongoObjectId = (id: string): boolean => {
  return Boolean(id && typeof id === 'string' && id.length === 24 && /^[0-9a-fA-F]+$/.test(id));
};

// Debounce utility function
const debounce = <T extends (...args: Parameters<T>) => void>(
  func: T,
  delay: number
) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

interface ConversationFormProps {
  onGoToDashboard: () => Promise<void>;
  onShowResults: () => void;
  editingAgent?: Agent | null;
}

type LegacyEditingAgent = {
  agentName?: string;
  objective?: string;
  sections?: Section[];
};

export const ConversationForm: React.FC<ConversationFormProps> = ({
  onGoToDashboard,
  onShowResults,
  editingAgent
}) => {
  const { 
    currentAgent,
    setCurrentAgent,
    createSection,
    updateSection: apiUpdateSection,
    deleteSection: apiDeleteSection,
    createIntent: apiCreateIntent,
    updateIntent: apiUpdateIntent,
    deleteIntent: apiDeleteIntent,
    loadAgent,
    loading,
  } = useApp();
  
  const [sections, setSections] = useState<Section[]>([]);
  const [activeTab, setActiveTabState] = useState<'details' | 'sections'>('details');
  
  const setActiveTab = (tab: 'details' | 'sections') => {
    setActiveTabState(tab);
  };
  
  // State for inline forms (replacing modals)
  const [showInlineSectionForm, setShowInlineSectionForm] = useState(false);
  const [showInlineIntentForm, setShowInlineIntentForm] = useState<string | null>(null);

  // Helper function to convert new backend format to legacy form format
  const convertToFormFormat = useCallback((sections: Section[]) => {
    return sections.map(section => ({
      id: String(section.id),
      name: section.name,
      intro: section.intro || section.about || '',
      intents: section.intents.map(intent => ({
        id: String(intent.id),
        question: intent.question || intent.intent || '',
        dataCaptured: intent.dataCaptured || (Array.isArray(intent.fieldsToExtract) 
          ? intent.fieldsToExtract.map(f => f.name).join(',') 
          : ''),
        isMandatory: intent.isMandatory
      }))
    }));
  }, []);

  const methods = useForm<ConversationFormData>({
    resolver: zodResolver(conversationFormSchema),
    mode: 'onBlur', // Validate on blur for better UX
    defaultValues: {
      agentName: '',
      objective: '',
      sections: []
    }
  });

  const { setValue, formState: { isValid, isDirty, errors } } = methods;
  
  // Debug logging (can be removed in production)
  // console.log('Form errors:', errors);
  // console.log('Form state:', { isValid, isDirty });
  
  // Only show validation errors when:
  // 1. Form is dirty (has changes)
  // 2. Form is not valid
  // 3. There are actual errors to show (not just incomplete fields)
  const hasActualErrors = Object.keys(errors).length > 0;
  const shouldShowValidation = isDirty && !isValid && hasActualErrors;
  const errorCount = shouldShowValidation ? Object.keys(errors).length : 0;

  // Initialize form with editing agent data
  useEffect(() => {
    if (editingAgent) {
      const legacy = editingAgent as Agent & LegacyEditingAgent;
      setValue('agentName', legacy.name || legacy.agentName || '');
      setValue('objective', legacy.about || legacy.objective || '');
      setSections(legacy.sections || []);
      setValue('sections', convertToFormFormat(legacy.sections || []));
      setCurrentAgent(editingAgent);
    }
  }, [editingAgent, setValue, setCurrentAgent, convertToFormFormat]);

  // Sync with current agent from context
  useEffect(() => {
    if (currentAgent && !editingAgent) {
      setValue('agentName', currentAgent.name || '');
      setValue('objective', currentAgent.about || '');
      setSections(currentAgent.sections || []);
      setValue('sections', convertToFormFormat(currentAgent.sections || []));
    }
  }, [currentAgent, setValue, editingAgent, convertToFormFormat]);

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Modified to show inline form instead of modal
  const addSection = useCallback(() => {
    if (!currentAgent?.id) return;
    setShowInlineSectionForm(true);
  }, [currentAgent?.id]);

  // Handle section creation from inline form
  const handleCreateSection = useCallback(async (sectionData: { name: string; intro: string }) => {
    if (!currentAgent?.id) return;

    try {
      const newSection = await createSection(currentAgent.id, sectionData);
      
      setSections(prev => [...prev, newSection]);
      setValue('sections', convertToFormFormat([...sections, newSection]));
      setShowInlineSectionForm(false);
    } catch (error) {
      console.error('Failed to create section:', error);
    }
  }, [currentAgent?.id, createSection, sections, setValue, convertToFormFormat]);

  // Debounced update handlers
  const debouncedUpdateSection = debounce(async (agentId: string, sectionId: string, field: string, value: string) => {
    try {
      await apiUpdateSection(agentId, sectionId, { [field]: value });
    } catch (error) {
      console.error('Failed to update section:', error);
    }
  }, 1000);

  const debouncedUpdateIntent = debounce(async (agentId: string, sectionId: string, intentId: string, field: string, value: string | boolean) => {
    try {
      await apiUpdateIntent(agentId, sectionId, intentId, { [field]: value });
    } catch (error) {
      console.error('Failed to update intent:', error);
    } 
  }, 1000);

  const handleUpdateSection = useCallback((sectionId: string, field: keyof Section | 'both', value: string | { name: string; intro: string }) => {
    // Update local state immediately
    
    if (field === 'both' && typeof value === 'object') {
      // Handle updating both fields at once
      setSections(prev => prev.map(section => 
        String(section.id) === String(sectionId) 
          ? { ...section, name: value.name, intro: value.intro, about: value.intro }
          : section
      ));

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId) 
          ? { ...section, name: value.name, intro: value.intro, about: value.intro }
          : section
      );
      setValue('sections', convertToFormFormat(updatedSections));

      // API update for both fields
      if (currentAgent?.id && sectionId && isMongoObjectId(String(sectionId))) {
        const apiPayload = {
          name: value.name,
          about: value.intro
        };
        
        apiUpdateSection(currentAgent.id, String(sectionId), apiPayload)
          .then(response => {
            console.log('Section update successful:', response);
            // Reload the agent to get the updated data
            if (currentAgent?.id) {
              loadAgent(currentAgent.id);
            }
          })
          .catch(error => {
            console.error('Failed to update section:', error);
            alert('Failed to update section. Please try again.');
          });
      }
    } else if (typeof value === 'string') {
      // Handle single field update
      setSections(prev => prev.map(section => 
        String(section.id) === String(sectionId) 
          ? { ...section, [field as keyof Section]: value }
          : section
      ));

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId) 
          ? { ...section, [field as keyof Section]: value }
          : section
      );
      setValue('sections', convertToFormFormat(updatedSections));

      // Debounced API update for existing sections
      if (currentAgent?.id && sectionId && isMongoObjectId(String(sectionId))) {
        const apiField = field === 'intro' ? 'about' : field as string;
        debouncedUpdateSection(currentAgent.id, String(sectionId), apiField, value);
      }
    }
  }, [currentAgent?.id, sections, setValue, debouncedUpdateSection, apiUpdateSection, loadAgent, convertToFormFormat]);

  const handleRemoveSection = useCallback(async (sectionId: string) => {
    if (!currentAgent?.id) return;

    try {
      await apiDeleteSection(currentAgent.id, String(sectionId));
      
      setSections(prev => prev.filter(section => String(section.id) !== String(sectionId)));
      const updatedSections = sections.filter(section => String(section.id) !== String(sectionId));
      setValue('sections', convertToFormFormat(updatedSections));
    } catch (error) {
      console.error('Failed to delete section:', error);
      throw error;
    }
  }, [currentAgent?.id, apiDeleteSection, sections, setValue, convertToFormFormat]);

  // Modified to show inline form instead of modal
  const handleAddIntent = useCallback((sectionId: string) => {
    if (!currentAgent?.id) return;
    setShowInlineIntentForm(sectionId);
  }, [currentAgent?.id]);

  // Handle intent creation from inline form
  const handleCreateIntent = useCallback(async (sectionId: string, intentData: { 
    question: string; 
    dataCaptured: string; 
    isMandatory: boolean 
  }) => {
    if (!currentAgent?.id || !sectionId) return;

    try {
      // Ensure all required fields are present and valid
      if (!intentData.question || intentData.question.trim() === '') {
        throw new Error('Question is required');
      }

      const newIntent = await apiCreateIntent(currentAgent.id, String(sectionId), {
        question: intentData.question,  // Explicitly pass question
        dataCaptured: intentData.dataCaptured,  // Pass original dataCaptured
        isMandatory: intentData.isMandatory
      });

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId) 
          ? { ...section, intents: [...section.intents, newIntent] }
          : section
      );

      setSections(updatedSections);
      setValue('sections', convertToFormFormat(updatedSections));
      setShowInlineIntentForm(null);
    } catch (error) {
      console.error('Failed to create intent:', error);
      // If error is an instance of Error, log its details
      if (error instanceof Error) {
        console.error('Error Details:', {
          message: error.message,
          name: error.name,
          stack: error.stack
        });
        // Show user-friendly error message
        alert(error.message || 'Failed to create intent. Please try again.');
      }
    }
  }, [currentAgent?.id, sections, setValue, apiCreateIntent, convertToFormFormat]);

  const handleUpdateIntent = useCallback((sectionId: string, intentId: string, field: 'question' | 'dataCaptured' | 'isMandatory' | 'all', value: string | boolean | { question: string; dataCaptured: string; isMandatory: boolean }) => {
    
    // Update local state immediately
    if (field === 'all' && typeof value === 'object' && 'question' in value) {
      // Handle updating all fields at once
      setSections(prev => prev.map(section => 
        String(section.id) === String(sectionId)
          ? {
              ...section,
              intents: section.intents.map(intent => 
                String(intent.id) === String(intentId) 
                  ? { 
                      ...intent, 
                      question: value.question,
                      intent: value.question, // Also update intent field
                      dataCaptured: value.dataCaptured,
                      isMandatory: value.isMandatory
                    }
                  : intent
              )
            }
          : section
      ));

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId)
          ? {
              ...section,
              intents: section.intents.map(intent => 
                String(intent.id) === String(intentId) 
                  ? { 
                      ...intent, 
                      question: value.question,
                      intent: value.question, // Also update intent field
                      dataCaptured: value.dataCaptured,
                      isMandatory: value.isMandatory
                    }
                  : intent
              )
            }
          : section
      );
      setValue('sections', convertToFormFormat(updatedSections));

      // API update for all fields at once
      if (currentAgent?.id && isMongoObjectId(String(intentId))) {
        // Convert dataCaptured to fieldsToExtract format
        const fieldsToExtract = value.dataCaptured.split(/[,\s]+/)
          .filter(name => name.trim().length > 0)
          .map(name => ({
            name: name.trim(),
            type: "string",
            description: `The ${name.trim()} provided by the user`,
            example: name.trim() === 'name' ? "John Doe" : 
                     name.trim() === 'age' ? "25" : 
                     name.trim() === 'email' ? "john.doe@example.com" : 
                     "Example value",
            validation: `${name.trim()} must be provided.`
          }));

        const apiPayload = {
          intent: value.question, // API expects 'intent' not 'question'
          fieldsToExtract: fieldsToExtract,
          isMandatory: value.isMandatory
        };
        
        apiUpdateIntent(currentAgent.id, String(sectionId), String(intentId), apiPayload)
          .then(response => {
            console.log('Intent update successful:', response);
            // Reload the agent to get the updated data
            if (currentAgent?.id) {
              loadAgent(currentAgent.id);
            }
          })
          .catch(error => {
            console.error('Failed to update intent:', error);
            alert('Failed to update intent. Please try again.');
          });
      }
    } else {
      // Handle single field update
      setSections(prev => prev.map(section => 
        String(section.id) === String(sectionId)
          ? {
              ...section,
              intents: section.intents.map(intent => 
                String(intent.id) === String(intentId) 
                  ? { ...intent, [field as string]: value }
                  : intent
              )
            }
          : section
      ));

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId)
          ? {
              ...section,
              intents: section.intents.map(intent => 
                String(intent.id) === String(intentId) 
                  ? { ...intent, [field as string]: value }
                  : intent
              )
            }
          : section
      );
      setValue('sections', convertToFormFormat(updatedSections));

      // Debounced API update for existing intents
      if (currentAgent?.id && isMongoObjectId(String(intentId))) {
        let apiField = field as string;
        if (field === 'question') apiField = 'intent';
        if (field === 'dataCaptured') apiField = 'fieldsToExtract';
        
        debouncedUpdateIntent(
          currentAgent.id,
          String(sectionId),
          String(intentId),
          apiField,
          value as string | boolean
        );
      }
    }
  }, [currentAgent?.id, sections, setValue, debouncedUpdateIntent, apiUpdateIntent, loadAgent, convertToFormFormat]);

  const handleRemoveIntent = useCallback(async (sectionId: string, intentId: string) => {
    if (!currentAgent?.id) return;

    try {
      await apiDeleteIntent(currentAgent.id, String(sectionId), String(intentId));
      
      setSections(prev => prev.map(section => 
        String(section.id) === String(sectionId)
          ? { ...section, intents: section.intents.filter(intent => String(intent.id) !== String(intentId)) }
          : section
      ));

      const updatedSections = sections.map(section => 
        String(section.id) === String(sectionId)
          ? { ...section, intents: section.intents.filter(intent => String(intent.id) !== String(intentId)) }
          : section
      );
      setValue('sections', convertToFormFormat(updatedSections));
    } catch (error) {
      console.error('Failed to delete intent:', error);
      throw error;
    }
  }, [currentAgent?.id, apiDeleteIntent, sections, setValue, convertToFormFormat]);

  const handleGoToSections = useCallback(() => {
    setActiveTab('sections');
    // Removed auto-opening behavior - user must click "Add Section" button
  }, []);

  // Modify handleSaveSection to save section and show confirmation modal
  const handleSaveSection = useCallback(async (sectionId: string) => {
    const section = sections.find(s => String(s.id) === String(sectionId));
    if (!section || !currentAgent?.id) return;

    try {
      // Collect unsaved intents
      const unsavedIntents = section.intents.filter(intent => !isMongoObjectId(String(intent.id)));

      // Create intents if any are unsaved
      for (const intent of unsavedIntents) {
        const newIntentData = {
          question: intent.question!.trim(),
          dataCaptured: intent.dataCaptured!.trim(),
          isMandatory: intent.isMandatory
        };

        await apiCreateIntent(currentAgent.id, String(sectionId), newIntentData);
      }
      
      // Show the confirmation modal with proper buttons
      const savedIntents = section.intents.filter(intent => isMongoObjectId(String(intent.id)));
      setSectionSaveModal({
        isOpen: true,
        sectionName: section.name || 'Unnamed Section',
        intentCount: savedIntents.length
      });
    } catch (error) {
      console.error('Failed to save section:', error);
      alert('Failed to save section. Please try again.');
    }
  }, [sections, currentAgent?.id, apiCreateIntent]);

  // Section save modal state
  const [sectionSaveModal, setSectionSaveModal] = useState<{
    isOpen: boolean;
    sectionName: string;
    intentCount: number;
  }>({
    isOpen: false,
    sectionName: '',
    intentCount: 0
  });

  const containerVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <FormProvider {...methods}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 relative overflow-hidden"
      >
        <AnimatedBackground />

        <div className="max-w-4xl mx-auto relative z-10">
          <ConversationFormHeader 
            onGoToDashboard={onGoToDashboard} 
            itemVariants={itemVariants} 
          />

          <ConversationFormTabs 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            currentAgent={currentAgent}
            sections={sections}
            itemVariants={itemVariants}
            onShowSectionForm={() => setShowInlineSectionForm(true)}
          />

          {/* Validation Summary */}
          {shouldShowValidation && (
            <motion.div variants={itemVariants} className="mb-6">
              <ValidationSummary isValid={isValid} errorCount={errorCount} />
            </motion.div>
          )}

          {/* Tab Content */}
          <motion.div variants={itemVariants}>
            <AnimatePresence mode="wait">
              {activeTab === 'details' && (
                <AgentDetails
                  onGoToSections={handleGoToSections}
                />
              )}

              {activeTab === 'sections' && (
                <Sections
                  sections={sections}
                  onAddSection={addSection}
                  onUpdateSection={handleUpdateSection}
                  onRemoveSection={handleRemoveSection}
                  onAddIntent={handleAddIntent}
                  onUpdateIntent={handleUpdateIntent}
                  onRemoveIntent={handleRemoveIntent}
                  onSaveSection={(sectionId) => {
                    if (typeof sectionId === 'string') {
                      handleSaveSection(sectionId);
                    } else if (sectionId === true) {
                      onGoToDashboard().catch(error => {
                        console.error('Failed to navigate to dashboard:', error);
                      });
                    }
                  }}
                  onShowResults={onShowResults}
                  isEditMode={!!editingAgent}
                  showInlineSectionForm={showInlineSectionForm}
                  onCloseInlineSectionForm={() => setShowInlineSectionForm(false)}
                  onCreateSection={handleCreateSection}
                  showInlineIntentForm={showInlineIntentForm}
                  onCloseInlineIntentForm={() => setShowInlineIntentForm(null)}
                  onCreateIntent={handleCreateIntent}
                />
              )}
            </AnimatePresence>
          </motion.div>
        </div>


        <SectionSaveModal 
          isOpen={sectionSaveModal.isOpen}
          sectionName={sectionSaveModal.sectionName}
          intentCount={sectionSaveModal.intentCount}
          onClose={() => setSectionSaveModal({ isOpen: false, sectionName: '', intentCount: 0 })}
          onGoToDashboard={onGoToDashboard}
          onCreateNewSection={addSection}
          onShowResults={onShowResults}
        />

        {/* Loading Overlay */}
        {loading.creating && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Creating...</p>
            </div>
          </div>
        )}

        <AnimationStyles />
      </motion.div>
    </FormProvider>
  );
};