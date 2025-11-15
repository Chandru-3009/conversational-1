import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ErrorMessage } from '@/components/ui/error-message';
import { Card, CardContent } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { Section, VoiceData } from '@/types';
import { ConversationFormData } from '@/lib/validation';
import { Plus, CheckCircle, Home, PlusCircle, BarChart3, Save } from 'lucide-react';
import { SectionItem } from './SectionItem';
import { useApp } from '@/context/AppContext';
import { VoiceButton } from './ui/voice/VoiceButton';
import { VoiceAssistantModal } from './ui/voice/VoiceAssistantModal';

interface SectionsProps {
  sections: Section[];
  onAddSection: () => void;
  onUpdateSection: (sectionId: string, field: keyof Section | 'both', value: string | { name: string; intro: string }) => void;
  onRemoveSection: (sectionId: string) => void;
  onAddIntent: (sectionId: string) => void;
  onUpdateIntent: (sectionId: string, intentId: string, field: 'question' | 'dataCaptured' | 'isMandatory' | 'all', value: string | boolean | { question: string; dataCaptured: string; isMandatory: boolean }) => void;
  onRemoveIntent: (sectionId: string, intentId: string) => void;
  onSaveSection?: (sectionId: string | boolean) => void;
  onShowResults?: () => void;
  isEditMode?: boolean;
  showInlineSectionForm?: boolean;
  onCloseInlineSectionForm?: () => void;
  onCreateSection?: (sectionData: { name: string; intro: string }) => void;
  showInlineIntentForm?: string | null;
  onCloseInlineIntentForm?: () => void;
  onCreateIntent?: (sectionId: string, intentData: { question: string; dataCaptured: string; isMandatory: boolean }) => void;
}

export const Sections: React.FC<SectionsProps> = ({
  sections,
  onAddSection,
  onUpdateSection,
  onRemoveSection,
  onAddIntent,
  onUpdateIntent,
  onRemoveIntent,
  onSaveSection,
  onShowResults,
  isEditMode = false,
  showInlineSectionForm = false,
  onCloseInlineSectionForm,
  onCreateSection,
  showInlineIntentForm,
  onCloseInlineIntentForm,
  onCreateIntent
}) => {
  const { formState: { errors } } = useFormContext<ConversationFormData>();
  const { loading, error, clearError, currentAgent } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [expandedIntents, setExpandedIntents] = useState<Set<string>>(new Set());
  
  // Inline section form state
  const [sectionName, setSectionName] = useState('');
  const [sectionIntro, setSectionIntro] = useState('');
  
  // Inline intent form state
  const [intentQuestion, setIntentQuestion] = useState('');
  const [intentDataCaptured, setIntentDataCaptured] = useState('');
  const [intentIsMandatory, setIntentIsMandatory] = useState(false);

  // Voice modal states for create section form fields
  const [showSectionNameVoiceModal, setShowSectionNameVoiceModal] = useState(false);
  const [showSectionIntroVoiceModal, setShowSectionIntroVoiceModal] = useState(false);
  
  // Hover states for create section form fields
  const [sectionNameHovered, setSectionNameHovered] = useState(false);
  const [sectionIntroHovered, setSectionIntroHovered] = useState(false);

  // Sections should start closed by default - no auto-expansion

  // Intents should start closed by default - no auto-expansion

  // Toggle section expansion
  const toggleSectionExpansion = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Toggle intent expansion
  const toggleIntentExpansion = (intentId: string) => {
    const newExpanded = new Set(expandedIntents);
    if (newExpanded.has(intentId)) {
      newExpanded.delete(intentId);
    } else {
      newExpanded.add(intentId);
    }
    setExpandedIntents(newExpanded);
  };

  const handleCreateSection = async () => {
    if (sectionName.trim() && sectionIntro.trim() && onCreateSection) {
      try {
        clearError();
        await onCreateSection({ 
          name: sectionName.trim(), 
          intro: sectionIntro.trim() 
        });
        // Reset form
        setSectionName('');
        setSectionIntro('');
        if (onCloseInlineSectionForm) {
          onCloseInlineSectionForm();
        }
      } catch (error) {
        console.error('Failed to create section:', error);
      }
    }
  };

  const handleCreateIntent = async (sectionId: string) => {
    const trimmedQuestion = intentQuestion.trim();
    const trimmedDataCaptured = intentDataCaptured.trim();

    // Validate all required fields
    if (!trimmedQuestion) {
      alert('Please enter a question for the intent.');
      return;
    }

    if (!trimmedDataCaptured) {
      alert('Please specify what fields should be extracted from the user\'s response (e.g., age, name, email).');
      return;
    }

    if (onCreateIntent) {
      try {
        await onCreateIntent(sectionId, { 
          question: trimmedQuestion, 
          dataCaptured: trimmedDataCaptured,
          isMandatory: intentIsMandatory 
        });
        
        // Reset form only after successful creation
        setIntentQuestion('');
        setIntentDataCaptured('');
        setIntentIsMandatory(false);
        if (onCloseInlineIntentForm) {
          onCloseInlineIntentForm();
        }
      } catch (error) {
        console.error('Failed to create intent:', error);
      }
    }
  };

  const handleSaveSection = async (sectionId?: string) => {
    if (sectionId && onSaveSection) {
      onSaveSection(sectionId);
    } else {
      setShowModal(true);
    }
  };

  // Handle modal actions
  const handleGoToDashboard = async () => {
    setShowModal(false);
    if (onSaveSection) {
      onSaveSection(true);
    }
  };

  const handleCreateNextSection = () => {
    setShowModal(false);
    onAddSection();
  };

  // Voice update handlers for section form fields
  const handleSectionNameVoiceUpdate = (data: VoiceData) => {
    if (data.name) { // Changed from data.agentName to data.name
      setSectionName(data.name);
    }
    setShowSectionNameVoiceModal(false);
  };

  const handleSectionIntroVoiceUpdate = (data: VoiceData) => {
    if (data.intro) {
      setSectionIntro(data.intro);
    }
    setShowSectionIntroVoiceModal(false);
  };

  return (
    <>
      <motion.div
        key="sections"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <div className="space-y-6">
          {/* Inline Section Creation Form with Field-Level Voice */}
          {showInlineSectionForm && (
            <>
              {/* Save Button above the inline Create New Section form */}
              {sections.length > 0 && (
                <div className="flex justify-end mb-3">
                  <Button
                    onClick={() => handleSaveSection()}
                    variant="primary"
                    size="lg"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Save Agent
                  </Button>
                </div>
              )}
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="professional-card rounded-2xl overflow-hidden border-2 border-blue-200 bg-blue-50/50">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Create New Section</h3>
                  </div>
                  
                  {/* Section Name with Voice Button */}
                  <div 
                    className="relative"
                    onMouseEnter={() => setSectionNameHovered(true)}
                    onMouseLeave={() => setSectionNameHovered(false)}
                  >
                    <Input
                      value={sectionName}
                      onChange={(e) => setSectionName(e.target.value)}
                      label="Section Name"
                      placeholder="e.g., Dietary Assessment"
                      className="w-full pr-12"
                    />
                    <div className="absolute right-2 top-8">
                      <VoiceButton
                        onClick={() => setShowSectionNameVoiceModal(true)}
                        isVisible={sectionNameHovered}
                        variant="compact"
                      />
                    </div>
                  </div>
                  
                  {/* Section Introduction with Voice Button */}
                  <div 
                    className="relative"
                    onMouseEnter={() => setSectionIntroHovered(true)}
                    onMouseLeave={() => setSectionIntroHovered(false)}
                  >
                    <Textarea
                      value={sectionIntro}
                      onChange={(e) => setSectionIntro(e.target.value)}
                      label="Section Introduction"
                      placeholder="Provide a brief description of this section"
                      className="w-full pr-12"
                    />
                    <div className="absolute right-2 top-8">
                      <VoiceButton
                        onClick={() => setShowSectionIntroVoiceModal(true)}
                        isVisible={sectionIntroHovered}
                        variant="compact"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={onCloseInlineSectionForm}
                      className="px-6 py-2"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateSection}
                      disabled={!sectionName.trim() || !sectionIntro.trim() || loading.creating}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {loading.creating ? 'Creating...' : 'Create Section'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            </>
          )}

          {sections.length === 0 && !showInlineSectionForm ? (
            // When no sections exist, automatically show the inline form instead of empty state
            <></>
          ) : (
            <>
              {(errors.sections || error) && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <ErrorMessage message={errors.sections?.message?.toString() || error || 'An error occurred'} />
                </div>
              )}
              
              {!showInlineSectionForm && (
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800">Conversation Sections</h2>
                  <div className="flex items-center gap-3">
                    {/* Save Section & Continue Button */}
                    {sections.length > 0 && (
                      <Button
                        onClick={() => handleSaveSection()}
                        variant="primary"
                        size="lg"
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        <Save className="w-5 h-5 mr-2" />
                        Save Agent
                      </Button>
                    )}
                    <Button
                      onClick={onAddSection}
                      variant="primary"
                      size="lg"
                      disabled={loading.creating}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      {loading.creating ? 'Creating...' : 'Add Section'}
                    </Button>
                  </div>
                </div>
              )}

              <AnimatePresence>
                {sections.map((section, index) => (
                  <SectionItem
                    key={section.id}
                    section={section}
                    index={index}
                    expandedSections={expandedSections}
                    expandedIntents={expandedIntents}
                    onUpdateSection={onUpdateSection}
                    onRemoveSection={onRemoveSection}
                    onAddIntent={onAddIntent}
                    onUpdateIntent={onUpdateIntent}
                    onRemoveIntent={onRemoveIntent}
                    onToggleSectionExpansion={toggleSectionExpansion}
                    onToggleIntentExpansion={toggleIntentExpansion}
                    isEditMode={isEditMode}
                    showInlineIntentForm={showInlineIntentForm === String(section.id)}
                    onCloseInlineIntentForm={onCloseInlineIntentForm}
                    onCreateIntent={() => handleCreateIntent(String(section.id))}
                    intentQuestion={intentQuestion}
                    setIntentQuestion={setIntentQuestion}
                    intentDataCaptured={intentDataCaptured}
                    setIntentDataCaptured={setIntentDataCaptured}
                    intentIsMandatory={intentIsMandatory}
                    setIntentIsMandatory={setIntentIsMandatory}
                  />
                ))}
              </AnimatePresence>

              {/* Bottom Save Button for better visibility */}
              {/* {sections.length > 0 && !showInlineSectionForm && (
                <div className="flex justify-center mt-4">
                  <Button
                    onClick={() => handleSaveSection()}
                    variant="primary"
                    size="lg"
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Save Agent
                  </Button>
                </div>
              )} */}
            </>
          )}
        </div>
      </motion.div>

      {/* Save Confirmation Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Section Completed!"
        className="max-w-md"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              All intents are saved!
            </h3>
            <p className="text-gray-600">
              Create a new section or move to dashboard?
            </p>
          </div>
          <div className="flex flex-col space-y-3 pt-4">
            <Button
              onClick={handleGoToDashboard}
              variant="primary"
              className="w-full py-3 rounded-xl hover:scale-105 transition-all duration-300"
            >
              <Home className="w-4 h-4 mr-2" />
              Save & Go to Dashboard
            </Button>
            <Button
              onClick={() => {
                setShowModal(false);
                if (onShowResults) {
                  onShowResults();
                }
              }}
              variant="outline"
              className="w-full py-3 rounded-xl hover:scale-105 transition-all duration-300"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              View Results
            </Button>
            <Button
              onClick={handleCreateNextSection}
              variant="outline"
              className="w-full py-3 rounded-xl hover:scale-105 transition-all duration-300"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Create Next Section
            </Button>
          </div>
        </div>
      </Modal>

      {/* Voice Assistant Modals for Section Form Fields */}
      <VoiceAssistantModal
        isOpen={showSectionNameVoiceModal}
        onClose={() => setShowSectionNameVoiceModal(false)}
        context="section_name"
        contextData={{
          agentName: currentAgent?.name || undefined,
          currentValue: sectionName || undefined,
          isEditing: false
        }}
        onUpdate={handleSectionNameVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showSectionIntroVoiceModal}
        onClose={() => setShowSectionIntroVoiceModal(false)}
        context="section_intro"
        contextData={{
          agentName: currentAgent?.name || undefined,
          sectionName: sectionName || 'this section',
          currentValue: sectionIntro || undefined,
          isEditing: false
        }}
        onUpdate={handleSectionIntroVoiceUpdate}
        position="right"
      />
    </>
  );
};