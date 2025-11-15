import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { ErrorMessage } from '@/components/ui/error-message';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DeleteConfirmationModal } from '@/components/ui/modal';
import { Section, Intent } from '@/types';
import { ConversationFormData } from '@/lib/validation';
import { Trash2, MessageCircle, CheckCircle, Save, ChevronDown, ChevronRight, Plus, Edit3, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { VoiceButton } from '../components/ui/voice/VoiceButton';
import { VoiceAssistantModal } from '../components/ui/voice/VoiceAssistantModal';

interface SectionItemProps {
  section: Section;
  index: number;
  expandedSections: Set<string>;
  expandedIntents: Set<string>;
  onUpdateSection: (sectionId: string, field: keyof Section | 'both', value: string | { name: string; intro: string }) => void;
  onRemoveSection: (sectionId: string) => void;
  onAddIntent: (sectionId: string) => void;
  onUpdateIntent: (sectionId: string, intentId: string, field: 'question' | 'dataCaptured' | 'isMandatory' | 'all', value: string | boolean | { question: string; dataCaptured: string; isMandatory: boolean }) => void;
  onRemoveIntent: (sectionId: string, intentId: string) => void;
  // onSaveIntent?: (sectionId: string, intentId: string) => Promise<void>;
  onToggleSectionExpansion: (sectionId: string) => void;
  onToggleIntentExpansion: (intentId: string) => void;
  isEditMode?: boolean;
  showInlineIntentForm?: boolean;
  onCloseInlineIntentForm?: () => void;
  onCreateIntent?: (intentData: { question: string; dataCaptured: string; isMandatory: boolean }) => void;
  intentQuestion?: string;
  setIntentQuestion?: (value: string) => void;
  intentDataCaptured?: string;
  setIntentDataCaptured?: (value: string) => void;
  intentIsMandatory?: boolean;
  setIntentIsMandatory?: (value: boolean) => void;
}

export const SectionItem: React.FC<SectionItemProps> = ({
  section,
  index,
  expandedSections,
  expandedIntents,
  onUpdateSection,
  onRemoveSection,
  onAddIntent,
  onUpdateIntent,
  onRemoveIntent,
  // onSaveIntent,
  onToggleSectionExpansion,
  onToggleIntentExpansion,
  isEditMode = false,
  showInlineIntentForm = false,
  onCloseInlineIntentForm,
  onCreateIntent,
  intentQuestion = '',
  setIntentQuestion,
  intentDataCaptured = '',
  setIntentDataCaptured,
  intentIsMandatory = false,
  setIntentIsMandatory
}) => {
  const { formState: { errors } } = useFormContext<ConversationFormData>();
  const { loading, currentAgent } = useApp();
  
  // State for inline editing
  const [isEditingSection, setIsEditingSection] = useState(false);
  const [editingSectionName, setEditingSectionName] = useState('');
  const [editingSectionIntro, setEditingSectionIntro] = useState('');
  const [editingIntentId, setEditingIntentId] = useState<string | null>(null);
  const [editingIntentQuestion, setEditingIntentQuestion] = useState('');
  const [editingIntentDataCaptured, setEditingIntentDataCaptured] = useState('');
  const [editingIntentIsMandatory, setEditingIntentIsMandatory] = useState(false);
  
  // State for saving feedback
  const [isSavingSection] = useState(false);
  const [isSavingIntent] = useState(false);
  
  // State for delete confirmation modals
  const [showDeleteSectionModal, setShowDeleteSectionModal] = useState(false);
  const [showDeleteIntentModal, setShowDeleteIntentModal] = useState(false);
  const [intentToDelete, setIntentToDelete] = useState<string | null>(null);
  const [isDeletingSection, setIsDeletingSection] = useState(false);
  const [isDeletingIntent, setIsDeletingIntent] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Voice modal states for different fields
  const [showSectionNameVoiceModal, setShowSectionNameVoiceModal] = useState(false);
  const [showSectionIntroVoiceModal, setShowSectionIntroVoiceModal] = useState(false);
  const [showIntentQuestionVoiceModal, setShowIntentQuestionVoiceModal] = useState(false);
  const [showIntentFieldsVoiceModal, setShowIntentFieldsVoiceModal] = useState(false);
  const [showIntentMandatoryVoiceModal, setShowIntentMandatoryVoiceModal] = useState(false);
  
  // Voice modal states for CREATE intent form fields
  const [showCreateIntentQuestionVoiceModal, setShowCreateIntentQuestionVoiceModal] = useState(false);
  const [showCreateIntentFieldsVoiceModal, setShowCreateIntentFieldsVoiceModal] = useState(false);
  const [showCreateIntentMandatoryVoiceModal, setShowCreateIntentMandatoryVoiceModal] = useState(false);
  
  // Current editing context for voice
  const [currentEditingIntent, setCurrentEditingIntent] = useState<Intent | null>(null);
  const [currentEditingIntentIndex, setCurrentEditingIntentIndex] = useState<number>(-1);

  // Hover states for fields
  const [sectionNameHovered, setSectionNameHovered] = useState(false);
  const [sectionIntroHovered, setSectionIntroHovered] = useState(false);
  const [hoveredIntentField, setHoveredIntentField] = useState<{intentId: string, field: string} | null>(null);

  // Helper functions to check if items are saved
  const isMongoObjectId = (id: string): boolean => {
    return Boolean(id && typeof id === 'string' && id.length === 24 && /^[0-9a-fA-F]+$/.test(id));
  };

  const isIntentSaved = (intentId: string): boolean => {
    return isMongoObjectId(intentId);
  };


  // Safe property access with fallbacks
  const sectionId = String(section?.id || '');
  const sectionName = section?.name || '';
  const sectionIntro = section?.intro || section?.about || '';
  const sectionIntents = section?.intents || [];


  // Voice update handlers
  const handleSectionNameVoiceUpdate = (data: { name?: string }) => {
    if (data.name) { // Changed from data.agentName to data.name
      if (isEditingSection) {
        setEditingSectionName(data.name);
      } else {
        onUpdateSection(sectionId, 'name', data.name);
      }
    }
    setShowSectionNameVoiceModal(false);
  };

  const handleSectionIntroVoiceUpdate = (data: { intro?: string }) => {
    if (data.intro) {
      if (isEditingSection) {
        setEditingSectionIntro(data.intro);
      } else {
        onUpdateSection(sectionId, 'intro', data.intro);
      }
    }
    setShowSectionIntroVoiceModal(false);
  };

  const handleIntentVoiceUpdate = (data: { question?: string; dataCaptured?: string; isMandatory?: boolean }) => {
    if (currentEditingIntent) {
      const intentId = String(currentEditingIntent.id);
      
      if (data.question) {
        if (editingIntentId === intentId) {
          setEditingIntentQuestion(data.question);
        } else {
          onUpdateIntent(sectionId, intentId, 'question', data.question);
        }
      }
      
      if (data.dataCaptured) {
        if (editingIntentId === intentId) {
          setEditingIntentDataCaptured(data.dataCaptured);
        } else {
          onUpdateIntent(sectionId, intentId, 'dataCaptured', data.dataCaptured);
        }
      }
      
      if (data.isMandatory !== undefined) {
        if (editingIntentId === intentId) {
          setEditingIntentIsMandatory(data.isMandatory);
        } else {
          onUpdateIntent(sectionId, intentId, 'isMandatory', data.isMandatory);
        }
      }
    }
    
    // Close all intent voice modals
    setShowIntentQuestionVoiceModal(false);
    setShowIntentFieldsVoiceModal(false);
    setShowIntentMandatoryVoiceModal(false);
    setCurrentEditingIntent(null);
    setCurrentEditingIntentIndex(-1);
  };

  

  // Individual voice update handlers for create intent form fields
  const handleCreateIntentQuestionVoiceUpdate = (data: { question?: string }) => {
    if (data.question) {
      setIntentQuestion?.(data.question);
    }
    setShowCreateIntentQuestionVoiceModal(false);
  };

  const handleCreateIntentFieldsVoiceUpdate = (data: { dataCaptured?: string }) => {
    if (data.dataCaptured) {
      setIntentDataCaptured?.(data.dataCaptured);
    }
    setShowCreateIntentFieldsVoiceModal(false);
  };

  const handleCreateIntentMandatoryVoiceUpdate = (data: { isMandatory?: boolean }) => {
    if (data.isMandatory !== undefined) {
      setIntentIsMandatory?.(data.isMandatory);
    }
    setShowCreateIntentMandatoryVoiceModal(false);
  };

  // Section editing handlers
  const startEditingSection = () => {
    setEditingSectionName(sectionName);
    setEditingSectionIntro(sectionIntro);
    setIsEditingSection(true);
  };

  const cancelEditingSection = () => {
    setIsEditingSection(false);
    setEditingSectionName('');
    setEditingSectionIntro('');
  };

  const saveEditingSection = () => {
    if (editingSectionName.trim() && editingSectionIntro.trim()) {
      onUpdateSection(sectionId, 'both', {
        name: editingSectionName.trim(),
        intro: editingSectionIntro.trim()
      });
      setIsEditingSection(false);
    }
  };

  // Intent editing handlers
  const startEditingIntent = (intent: Intent) => {
    const intentId = String(intent.id);
    setEditingIntentId(intentId);
    setEditingIntentQuestion(intent?.question || intent?.intent || '');
    setEditingIntentDataCaptured(intent?.dataCaptured || 
      (Array.isArray(intent?.fieldsToExtract) 
        ? intent.fieldsToExtract.map(f => f.name).join(',') 
        : ''));
    setEditingIntentIsMandatory(intent?.isMandatory || false);
  };

  const cancelEditingIntent = () => {
    setEditingIntentId(null);
    setEditingIntentQuestion('');
    setEditingIntentDataCaptured('');
    setEditingIntentIsMandatory(false);
  };

  const saveEditingIntent = () => {
    if (editingIntentId && editingIntentQuestion.trim()) {
      onUpdateIntent(sectionId, editingIntentId, 'all', {
        question: editingIntentQuestion.trim(),
        dataCaptured: editingIntentDataCaptured.trim(),
        isMandatory: editingIntentIsMandatory
      });
      setEditingIntentId(null);
    }
  };

  const handleDeleteSection = async () => {
    try {
      setIsDeletingSection(true);
      setDeleteError(null);
      await onRemoveSection(sectionId);
      setShowDeleteSectionModal(false);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete section');
    } finally {
      setIsDeletingSection(false);
    }
  };

  const handleDeleteIntent = async () => {
    if (!intentToDelete) return;
    
    try {
      setIsDeletingIntent(true);
      setDeleteError(null);
      await onRemoveIntent(sectionId, intentToDelete);
      setShowDeleteIntentModal(false);
      setIntentToDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete intent');
    } finally {
      setIsDeletingIntent(false);
    }
  };

  const handleCreateIntent = () => {
    // Validate all required fields
    const trimmedQuestion = intentQuestion?.trim() || '';
    const trimmedDataCaptured = intentDataCaptured?.trim() || '';

    // Show specific validation errors
    if (!trimmedQuestion) {
      alert('Please enter a question for the intent.');
      return;
    }

    if (!trimmedDataCaptured) {
      alert('Please specify what fields should be extracted from the user\'s response (e.g., age, name, email).');
      return;
    }

    if (onCreateIntent) {
      onCreateIntent({
        question: trimmedQuestion,
        dataCaptured: trimmedDataCaptured,
        isMandatory: intentIsMandatory
      });
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  if (!section) {
    return null;
  }

  return (
    <motion.div
      key={sectionId}
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="professional-card rounded-2xl overflow-hidden">
        <CardHeader 
          className="bg-gray-50 cursor-pointer" 
          onClick={() => onToggleSectionExpansion(sectionId)}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm mr-3">
                {index + 1}
              </div>
              <div className="flex items-center">
                {expandedSections.has(sectionId) ? (
                  <ChevronDown className="w-5 h-5 mr-2 text-gray-600" />
                ) : (
                  <ChevronRight className="w-5 h-5 mr-2 text-gray-600" />
                )}
                {sectionName || `Section ${index + 1}`}
              </div>
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">
                {sectionIntents.length} intent{sectionIntents.length !== 1 ? 's' : ''}
              </span>
              {isEditMode && !isEditingSection && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditingSection();
                  }}
                  className="text-blue-600 hover:bg-blue-100 rounded-xl transition-all duration-300"
                  disabled={loading.deleting}
                >
                  <Edit3 className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteSectionModal(true);
                }}
                className="text-red-600 hover:bg-red-100 rounded-xl transition-all duration-300"
                disabled={loading.deleting}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        {expandedSections.has(sectionId) && (
          <CardContent className="space-y-6">
            {/* Section Fields with individual voice buttons */}
            {isEditingSection ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 p-4 bg-blue-50/50 rounded-xl border-2 border-blue-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">Edit Section</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={cancelEditingSection}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Section Name with Voice Button */}
                <div 
                  className="relative"
                  onMouseEnter={() => setSectionNameHovered(true)}
                  onMouseLeave={() => setSectionNameHovered(false)}
                >
                  <Input
                    value={editingSectionName}
                    onChange={(e) => setEditingSectionName(e.target.value)}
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
                
                {/* Section Intro with Voice Button */}
                <div 
                  className="relative"
                  onMouseEnter={() => setSectionIntroHovered(true)}
                  onMouseLeave={() => setSectionIntroHovered(false)}
                >
                  <Textarea
                    value={editingSectionIntro}
                    onChange={(e) => setEditingSectionIntro(e.target.value)}
                    label="Section Introduction"
                    placeholder="Describe what this section covers..."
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
                
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={cancelEditingSection}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={saveEditingSection}
                    disabled={!editingSectionName.trim() || !editingSectionIntro.trim() || isSavingSection}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSavingSection ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Section Name - Read-only with voice button */}
                <div 
                  className="relative"
                  onMouseEnter={() => setSectionNameHovered(true)}
                  onMouseLeave={() => setSectionNameHovered(false)}
                >
                  <Input
                    value={sectionName}
                    onChange={() => {}}
                    label="Section Name"
                    placeholder="e.g., Dietary Assessment"
                    error={!!errors.sections?.[index]?.name}
                    success={sectionName.trim().length > 0 && !errors.sections?.[index]?.name}
                    showValidation={true}
                    helperText={errors.sections?.[index]?.name?.message?.toString() || ""}
                    className="w-full pr-12"
                    readOnly={!isEditMode}
                  />
                  {isEditMode && (
                    <div className="absolute right-2 top-8">
                      <VoiceButton
                        onClick={() => setShowSectionNameVoiceModal(true)}
                        isVisible={sectionNameHovered}
                        variant="compact"
                      />
                    </div>
                  )}
                </div>
                
                {/* Section Intro - Read-only with voice button */}
                <div 
                  className="relative"
                  onMouseEnter={() => setSectionIntroHovered(true)}
                  onMouseLeave={() => setSectionIntroHovered(false)}
                >
                  <Textarea
                    value={sectionIntro}
                    onChange={() => {}}
                    label="Section Introduction"
                    placeholder="Describe what this section covers..."
                    error={!!errors.sections?.[index]?.intro}
                    success={sectionIntro.trim().length > 0 && !errors.sections?.[index]?.intro}
                    showValidation={true}
                    helperText={errors.sections?.[index]?.intro?.message?.toString() || ""}
                    className="w-full pr-12"
                    readOnly={!isEditMode}
                  />
                  {isEditMode && (
                    <div className="absolute right-2 top-8">
                      <VoiceButton
                        onClick={() => setShowSectionIntroVoiceModal(true)}
                        isVisible={sectionIntroHovered}
                        variant="compact"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
            
            {/* Intents Section */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-gray-900 flex items-center text-lg">
                  <MessageCircle className="w-5 h-5 mr-2 text-green-600" />
                  Intents ({sectionIntents.length})
                </h4>
                {/* Add Intent Button - Moved to header */}
                {!showInlineIntentForm && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onAddIntent(sectionId)}
                    disabled={loading.creating}
                    className="bg-blue-600 hover:bg-blue-700 text-white border-0 px-4 py-2 rounded-xl hover:scale-105 transition-all duration-300"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {loading.creating ? 'Adding...' : 'Add Intent'}
                  </Button>
                )}
              </div>

              {/* Inline Intent Creation Form */}
              {showInlineIntentForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mb-6"
                >
                  <Card className="border-2 border-green-200 bg-green-50/50 rounded-2xl">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-semibold text-gray-800">Create New Intent</h5>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={onCloseInlineIntentForm}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      {/* Intent Question with Voice Button */}
                      <div 
                        className="relative"
                        onMouseEnter={() => setHoveredIntentField({intentId: 'new', field: 'question'})}
                        onMouseLeave={() => setHoveredIntentField(null)}
                      >
                        <Input
                          value={intentQuestion}
                          onChange={(e) => setIntentQuestion?.(e.target.value)}
                          label="Question *"
                          placeholder="e.g., What is your age?"
                          className="w-full pr-12"
                          error={false} // We'll show validation via alerts for now
                          success={intentQuestion.trim().length > 0}
                          showValidation={true}
                        />
                        <div className="absolute right-2 top-8">
                          <VoiceButton
                            onClick={() => setShowCreateIntentQuestionVoiceModal(true)}
                            isVisible={hoveredIntentField?.intentId === 'new' && hoveredIntentField?.field === 'question'}
                            variant="compact"
                          />
                        </div>
                      </div>
                      
                      {/* Intent Fields with Voice Button */}
                      <div 
                        className="relative"
                        onMouseEnter={() => setHoveredIntentField({intentId: 'new', field: 'fields'})}
                        onMouseLeave={() => setHoveredIntentField(null)}
                      >
                        <Input
                          value={intentDataCaptured}
                          onChange={(e) => setIntentDataCaptured?.(e.target.value)}
                          label="Fields to Extract *"
                          placeholder="e.g., age, name, email"
                          className="w-full pr-12"
                          error={false} // We'll show validation via alerts for now
                          success={intentDataCaptured.trim().length > 0}
                          showValidation={true}
                        />
                        <div className="absolute right-2 top-8">
                          <VoiceButton
                            onClick={() => setShowCreateIntentFieldsVoiceModal(true)}
                            isVisible={hoveredIntentField?.intentId === 'new' && hoveredIntentField?.field === 'fields'}
                            variant="compact"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Comma-separated list of fields to capture (Required)
                        </p>
                      </div>
                      
                      {/* Intent Mandatory with Voice Button */}
                      <div 
                        className="relative flex items-center space-x-2"
                        onMouseEnter={() => setHoveredIntentField({intentId: 'new', field: 'mandatory'})}
                        onMouseLeave={() => setHoveredIntentField(null)}
                      >
                        <Toggle 
                          checked={intentIsMandatory}
                          onChange={(checked) => setIntentIsMandatory?.(checked)}
                          label="Mandatory Intent"
                        />
                        <VoiceButton
                          onClick={() => setShowCreateIntentMandatoryVoiceModal(true)}
                          isVisible={hoveredIntentField?.intentId === 'new' && hoveredIntentField?.field === 'mandatory'}
                          variant="compact"
                        />
                      </div>
                      
                      <div className="flex justify-end space-x-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={onCloseInlineIntentForm}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="primary"
                          size="sm"
                          onClick={handleCreateIntent}
                          disabled={!intentQuestion.trim() || !intentDataCaptured.trim() || loading.creating}
                          className="bg-green-600 hover:bg-green-700 text-white"
                          title={
                            !intentQuestion.trim() 
                              ? 'Please enter a question for the intent'
                              : !intentDataCaptured.trim()
                              ? 'Please specify what fields to extract'
                              : loading.creating
                              ? 'Saving intent...'
                              : 'Save intent with all required fields'
                          }
                        >
                          <Save className="w-4 h-4 mr-2" />
                          {loading.creating ? 'Saving...' : 'Save Intent'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
              
              <AnimatePresence>
                {sectionIntents.map((intent, intentIndex) => {
                  const intentId = String(intent?.id || '');
                  const intentQuestionValue = intent?.question || intent?.intent || '';
                  const intentDataCapturedValue = intent?.dataCaptured || 
                    (Array.isArray(intent?.fieldsToExtract) 
                      ? intent.fieldsToExtract.map(f => f.name).join(',') 
                      : '');
                  const isEditingThisIntent = editingIntentId === intentId;
                  
                  return (
                    <motion.div
                      key={intentId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-2 border-gray-200 rounded-2xl mb-6 professional-card overflow-hidden"
                    >
                      <div 
                        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => onToggleIntentExpansion(intentId)}
                      >
                        <div className="flex items-center justify-between">
                          <h5 className="font-semibold text-gray-800 flex items-center">
                            {expandedIntents.has(intentId) ? (
                              <ChevronDown className="w-4 h-4 mr-2 text-gray-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4 mr-2 text-gray-600" />
                            )}
                            Intent {intentIndex + 1}
                            {isIntentSaved(intentId) && (
                              <CheckCircle className="w-4 h-4 ml-2 text-green-600" />
                            )}
                          </h5>
                          <div className="flex items-center gap-2">
                            {isEditMode && !isEditingThisIntent && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditingIntent(intent);
                                }}
                                disabled={loading.deleting}
                                className="text-blue-600 hover:bg-blue-100 rounded-xl transition-all duration-300"
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIntentToDelete(intentId);
                                setShowDeleteIntentModal(true);
                              }}
                              disabled={loading.deleting}
                              className="text-red-600 hover:bg-red-100 rounded-xl transition-all duration-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {expandedIntents.has(intentId) && (
                        <div className="px-4 pb-4 space-y-4">
                          {isEditingThisIntent ? (
                            // Inline Edit Mode for Intent with Voice Buttons
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-4 p-4 bg-green-50/50 rounded-xl border-2 border-green-200"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-semibold text-gray-800">Edit Intent</h5>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={cancelEditingIntent}
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              
                              {/* Edit Intent Question with Voice */}
                              <div 
                                className="relative"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'question'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <Input
                                  value={editingIntentQuestion}
                                  onChange={(e) => setEditingIntentQuestion(e.target.value)}
                                  label="Intent Question"
                                  placeholder="What would the user ask?"
                                  className="w-full pr-12"
                                />
                                <div className="absolute right-2 top-8">
                                  <VoiceButton
                                    onClick={() => {
                                      setCurrentEditingIntent(intent);
                                      setCurrentEditingIntentIndex(intentIndex);
                                      setShowIntentQuestionVoiceModal(true);
                                    }}
                                    isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'question'}
                                    variant="compact"
                                  />
                                </div>
                              </div>
                              
                              {/* Edit Intent Fields with Voice */}
                              <div 
                                className="relative"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'fields'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <Input
                                  value={editingIntentDataCaptured}
                                  onChange={(e) => setEditingIntentDataCaptured(e.target.value)}
                                  label="Fields to Extract"
                                  placeholder="e.g., name, age, email (comma-separated)"
                                  className="w-full pr-12"
                                />
                                <div className="absolute right-2 top-8">
                                  <VoiceButton
                                    onClick={() => {
                                      setCurrentEditingIntent(intent);
                                      setCurrentEditingIntentIndex(intentIndex);
                                      setShowIntentFieldsVoiceModal(true);
                                    }}
                                    isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'fields'}
                                    variant="compact"
                                  />
                                </div>
                              </div>
                              
                              {/* Edit Intent Mandatory with Voice */}
                              <div 
                                className="relative flex items-center space-x-2"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'mandatory'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <Toggle
                                  checked={editingIntentIsMandatory}
                                  onChange={(checked) => setEditingIntentIsMandatory(checked)}
                                  label="Mandatory Intent"
                                />
                                <VoiceButton
                                  onClick={() => {
                                    setCurrentEditingIntent(intent);
                                    setCurrentEditingIntentIndex(intentIndex);
                                    setShowIntentMandatoryVoiceModal(true);
                                  }}
                                  isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'mandatory'}
                                  variant="compact"
                                />
                              </div>
                              
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={cancelEditingIntent}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={saveEditingIntent}
                                  disabled={!editingIntentQuestion.trim() || isSavingIntent}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  <Save className="w-4 h-4 mr-2" />
                                  {isSavingIntent ? 'Saving...' : 'Save Changes'}
                                </Button>
                              </div>
                            </motion.div>
                          ) : (
                            // Read-only Mode for Intent with Voice Buttons
                            <>
                              {/* Intent Question - Read-only with voice */}
                              <div 
                                className="relative"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'question'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <Input
                                  value={intentQuestionValue}
                                  onChange={() => {}}
                                  label="Intent Question"
                                  placeholder="What would the user ask?"
                                  error={!!errors.sections?.[index]?.intents?.[intentIndex]?.question}
                                  success={intentQuestionValue.trim().length > 0 && !errors.sections?.[index]?.intents?.[intentIndex]?.question}
                                  showValidation={true}
                                  helperText={errors.sections?.[index]?.intents?.[intentIndex]?.question?.message?.toString() || ""}
                                  className="w-full pr-12"
                                  readOnly={!isEditMode}
                                />
                                {isEditMode && (
                                  <div className="absolute right-2 top-8">
                                    <VoiceButton
                                      onClick={() => {
                                        setCurrentEditingIntent(intent);
                                        setCurrentEditingIntentIndex(intentIndex);
                                        setShowIntentQuestionVoiceModal(true);
                                      }}
                                      isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'question'}
                                      variant="compact"
                                    />
                                  </div>
                                )}
                              </div>
                              
                              {/* Intent Fields - Read-only with voice */}
                              <div 
                                className="relative"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'fields'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <Input
                                  value={intentDataCapturedValue}
                                  onChange={() => {}}
                                  label="Fields to Extract"
                                  placeholder="e.g., name, age, email (comma-separated)"
                                  error={!!errors.sections?.[index]?.intents?.[intentIndex]?.dataCaptured}
                                  success={intentDataCapturedValue.trim().length > 0 && !errors.sections?.[index]?.intents?.[intentIndex]?.dataCaptured}
                                  showValidation={true}
                                  helperText={errors.sections?.[index]?.intents?.[intentIndex]?.dataCaptured?.message?.toString() || "Enter field names separated by commas"}
                                  className="w-full pr-12"
                                  readOnly={!isEditMode}
                                />
                                {isEditMode && (
                                  <div className="absolute right-2 top-8">
                                    <VoiceButton
                                      onClick={() => {
                                        setCurrentEditingIntent(intent);
                                        setCurrentEditingIntentIndex(intentIndex);
                                        setShowIntentFieldsVoiceModal(true);
                                      }}
                                      isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'fields'}
                                      variant="compact"
                                    />
                                  </div>
                                )}
                              </div>
                              
                              {/* Intent Mandatory - Read-only with voice */}
                              <div 
                                className="relative"
                                onMouseEnter={() => setHoveredIntentField({intentId, field: 'mandatory'})}
                                onMouseLeave={() => setHoveredIntentField(null)}
                              >
                                <div className="flex items-center space-x-2">
                                  <Toggle
                                    checked={intent?.isMandatory || false}
                                    onChange={() => {}}
                                    label="Is this intent mandatory?"
                                    className="w-full"
                                    disabled={!isEditMode}
                                  />
                                  {isEditMode && (
                                    <VoiceButton
                                      onClick={() => {
                                        setCurrentEditingIntent(intent);
                                        setCurrentEditingIntentIndex(intentIndex);
                                        setShowIntentMandatoryVoiceModal(true);
                                      }}
                                      isVisible={hoveredIntentField?.intentId === intentId && hoveredIntentField?.field === 'mandatory'}
                                      variant="compact"
                                    />
                                  )}
                                </div>
                              </div>
                            </>
                          )}
                          
                          {/* Intent Saved Indicator */}
                          {isIntentSaved(intentId) && !isEditingThisIntent && (
                            <div className="flex justify-center pt-2">
                              <div className="flex items-center text-green-600 text-sm">
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Intent Saved
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              
              {sectionIntents.length === 0 && !showInlineIntentForm && (
                <div className="text-center py-8 text-gray-500">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No intents added yet. Click "Add Intent" to get started.</p>
                </div>
              )}

            </div>
            
            {errors.sections?.[index]?.intents && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                <ErrorMessage message={errors.sections?.[index]?.intents?.message?.toString()} />
              </div>
            )}
            
            
            {/* Section Status */}
            {sectionIntents.length > 0 && (
              <div className="flex justify-center pt-2">
                <div className="text-sm text-gray-600">
                  {sectionIntents.filter(intent => isIntentSaved(String(intent.id))).length} of {sectionIntents.length} intents saved
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Delete Confirmation Modals */}
      <DeleteConfirmationModal
        isOpen={showDeleteSectionModal}
        onClose={() => {
          setShowDeleteSectionModal(false);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteSection}
        title="Delete Section"
        message={`Are you sure you want to delete "${sectionName || `Section ${index + 1}`}"? This will permanently delete the section and all of its intents. This action cannot be undone.`}
        isDeleting={isDeletingSection}
        error={deleteError || undefined}
        itemType="section"
      />

      <DeleteConfirmationModal
        isOpen={showDeleteIntentModal}
        onClose={() => {
          setShowDeleteIntentModal(false);
          setIntentToDelete(null);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteIntent}
        title="Delete Intent"
        message={`Are you sure you want to delete this intent? This action cannot be undone.`}
        isDeleting={isDeletingIntent}
        error={deleteError || undefined}
        itemType="intent"
      />

      {/* Voice Assistant Modals for Section Fields */}
      <VoiceAssistantModal
        isOpen={showSectionNameVoiceModal}
        onClose={() => setShowSectionNameVoiceModal(false)}
        context="section_name"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          sectionIndex: index,
          currentValue: isEditingSection ? editingSectionName : sectionName,
          isEditing: true
        }}
        onUpdate={handleSectionNameVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showSectionIntroVoiceModal}
        onClose={() => setShowSectionIntroVoiceModal(false)}
        context="section_intro"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName || `Section ${index + 1}`,
          sectionIndex: index,
          currentValue: isEditingSection ? editingSectionIntro : sectionIntro,
          isEditing: true
        }}
        onUpdate={handleSectionIntroVoiceUpdate}
        position="right"
      />

      {/* Voice Assistant Modals for Intent Fields */}
      <VoiceAssistantModal
        isOpen={showIntentQuestionVoiceModal}
        onClose={() => {
          setShowIntentQuestionVoiceModal(false);
          setCurrentEditingIntent(null);
          setCurrentEditingIntentIndex(-1);
        }}
        context="intent_question"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          sectionIndex: index,
          intentIndex: currentEditingIntentIndex,
          currentValue: currentEditingIntent?.question || currentEditingIntent?.intent,
          isEditing: true
        }}
        onUpdate={handleIntentVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showIntentFieldsVoiceModal}
        onClose={() => {
          setShowIntentFieldsVoiceModal(false);
          setCurrentEditingIntent(null);
          setCurrentEditingIntentIndex(-1);
        }}
        context="intent_fields"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          intentIndex: currentEditingIntentIndex,
          currentValue: currentEditingIntent?.dataCaptured || 
            (Array.isArray(currentEditingIntent?.fieldsToExtract) 
              ? currentEditingIntent.fieldsToExtract.map(f => f.name).join(',') 
              : ''),
          isEditing: true
        }}
        onUpdate={handleIntentVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showIntentMandatoryVoiceModal}
        onClose={() => {
          setShowIntentMandatoryVoiceModal(false);
          setCurrentEditingIntent(null);
          setCurrentEditingIntentIndex(-1);
        }}
        context="intent_mandatory"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          intentIndex: currentEditingIntentIndex,
          currentValue: currentEditingIntent?.isMandatory?.toString(),
          isEditing: true
        }}
        onUpdate={handleIntentVoiceUpdate}
        position="right"
      />

      {/* Voice Assistant Modal for Creating New Intent - Individual Field Modals */}
      <VoiceAssistantModal
        isOpen={showCreateIntentQuestionVoiceModal}
        onClose={() => setShowCreateIntentQuestionVoiceModal(false)}
        context="intent_question"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          sectionIndex: index,
          currentValue: intentQuestion || undefined,
          isEditing: false
        }}
        onUpdate={handleCreateIntentQuestionVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showCreateIntentFieldsVoiceModal}
        onClose={() => setShowCreateIntentFieldsVoiceModal(false)}
        context="intent_fields"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          sectionIndex: index,
          currentValue: intentDataCaptured || undefined,
          isEditing: false
        }}
        onUpdate={handleCreateIntentFieldsVoiceUpdate}
        position="right"
      />

      <VoiceAssistantModal
        isOpen={showCreateIntentMandatoryVoiceModal}
        onClose={() => setShowCreateIntentMandatoryVoiceModal(false)}
        context="intent_mandatory"
        contextData={{
          agentName: currentAgent?.name,
          sectionName: sectionName,
          sectionIndex: index,
          currentValue: intentIsMandatory?.toString(),
          isEditing: false
        }}
        onUpdate={handleCreateIntentMandatoryVoiceUpdate}
        position="right"
      />
    </motion.div>
  );
};