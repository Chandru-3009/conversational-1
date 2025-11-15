// File: src/components/voice/VoiceAssistantModal.tsx (Updated with Field-Level Context)
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, MicOff, Volume2, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';

export type VoiceContext = 
  | 'agent' 
  | 'agent_name' 
  | 'agent_objective' 
  | 'section' 
  | 'section_name' 
  | 'section_intro' 
  | 'intent' 
  | 'intent_question' 
  | 'intent_fields' 
  | 'intent_mandatory';

export interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: VoiceContext;
  contextData?: {
    agentName?: string;
    objective?: string;
    sectionName?: string;
    sectionId?: string;
    intentQuestion?: string;
    intentIndex?: number;
    sectionIndex?: number;
    currentValue?: string;
    isEditing?: boolean;
    fieldName?: string;
  };
  onUpdate: (data: any) => void;
  position?: 'right' | 'center';
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

type ConversationState = 
  | 'idle'
  | 'agent_name'
  | 'agent_objective'
  | 'agent_confirm'
  | 'section_name'
  | 'section_intro'
  | 'section_confirm'
  | 'intent_question'
  | 'intent_fields'
  | 'intent_mandatory'
  | 'intent_confirm'
  | 'field_input'
  | 'field_confirm'
  | 'complete';

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  context,
  contextData,
  onUpdate,
  position = 'right'
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [collectedData, setCollectedData] = useState<any>({});
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const transcriptTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const { 
    startListening, 
    stopListening, 
    transcript, 
    cleanTranscript,
    rawTranscript,
    confidence,
    isRecognizing,
    resetTranscript,
    error: recognitionError
  } = useVoiceRecognition();
  
  const { speak, speaking, cancel: cancelSpeech, selectFemaleVoice, selectedVoice } = useSpeechSynthesis();

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Ensure female voice is selected when modal opens
  useEffect(() => {
    if (isOpen) {
      selectFemaleVoice();
    }
  }, [isOpen, selectFemaleVoice]);

  // Initialize conversation based on context
  useEffect(() => {
    if (isOpen && conversationState === 'idle') {
      initializeConversation();
    }
    
    // Cleanup on close
    if (!isOpen) {
      // Reset states
      setConversationState('idle');
      setCollectedData({});
      setMessages([]);
      setIsListening(false);
      setIsSpeaking(false);
      setIsProcessing(false);
      setRetryCount(0);
      
      // Stop any ongoing speech/recognition
      cancelSpeech();
      stopListening();
      resetTranscript();
      
      // Clear any timers
      if (transcriptTimerRef.current) {
        clearTimeout(transcriptTimerRef.current);
        transcriptTimerRef.current = null;
      }
    }
  }, [isOpen, context, conversationState]);

  const initializeConversation = () => {
    let initialMessage = '';
    let initialState: ConversationState = 'idle';

    switch (context) {
      case 'agent':
        initialMessage = "Hi, I'm your AI assistant. What would you like to name your agent?";
        initialState = 'agent_name';
        break;
        
      case 'agent_name':
        if (contextData?.isEditing && contextData?.currentValue) {
          initialMessage = `I see you're editing the agent name "${contextData.currentValue}". What would you like to change it to?`;
        } else {
          initialMessage = "What would you like to name your agent?";
        }
        initialState = 'field_input';
        break;
        
      case 'agent_objective': {
        const agentName = contextData?.agentName || 'your agent';
        if (contextData?.isEditing && contextData?.currentValue) {
          initialMessage = `I see you're editing the objective for ${agentName}. The current objective is "${contextData.currentValue}". What would you like to change it to?`;
        } else {
          initialMessage = `What is the objective for ${agentName}?`;
        }
        initialState = 'field_input';
        break;
      }
        
      case 'section':
        initialMessage = `I'll help you create a new section${contextData?.agentName ? ` for ${contextData.agentName}` : ''}. What would you like to name it?`;
        initialState = 'section_name';
        break;
        
      case 'section_name':
        if (contextData?.isEditing && contextData?.currentValue) {
          initialMessage = `I see you're editing the section name "${contextData.currentValue}". What would you like to change it to?`;
        } else {
          initialMessage = "What would you like to name this section?";
        }
        initialState = 'field_input';
        break;
        
      case 'section_intro': {
        const sectionName = contextData?.sectionName || 'this section';
        if (contextData?.isEditing && contextData?.currentValue) {
          initialMessage = `I see you're editing the introduction for ${sectionName}. The current introduction is "${contextData.currentValue}". What would you like to change it to?`;
        } else {
          initialMessage = `What should be the introduction for ${sectionName}?`;
        }
        initialState = 'field_input';
        break;
      }
        
      case 'intent':
        initialMessage = `Let's create a new intent${contextData?.sectionName ? ` for ${contextData.sectionName}` : ''}. What question should the agent ask?`;
        initialState = 'intent_question';
        break;
        
      case 'intent_question':
        if (contextData?.isEditing && contextData?.currentValue) {
          const contextText = contextData?.sectionName 
            ? ` in ${contextData.sectionName}${contextData?.intentIndex !== undefined ? ` (Intent ${contextData.intentIndex + 1})` : ''}`
            : '';
          initialMessage = `I see you're editing an intent question${contextText}. The current question is "${contextData.currentValue}". What would you like to change it to?`;
        } else {
          initialMessage = "What question should the agent ask for this intent?";
        }
        initialState = 'field_input';
        break;
        
      case 'intent_fields':
        if (contextData?.isEditing && contextData?.currentValue) {
          initialMessage = `I see you're editing the fields to extract. The current fields are "${contextData.currentValue}". What fields would you like to extract instead?`;
        } else {
          initialMessage = "What fields should be extracted from the user's response? For example: name, age, email";
        }
        initialState = 'field_input';
        break;
        
      case 'intent_mandatory':
        if (contextData?.isEditing) {
          const currentStatus = contextData?.currentValue === 'true' ? 'mandatory' : 'optional';
          initialMessage = `This intent is currently ${currentStatus}. Would you like it to be mandatory or optional?`;
        } else {
          initialMessage = "Should this intent be mandatory or optional?";
        }
        initialState = 'field_input';
        break;
    }

    addMessage(initialMessage, false);
    setConversationState(initialState);
    speak(initialMessage);
  };

  const addMessage = (text: string, isUser: boolean) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleStartListening = useCallback(() => {
    if (!isSpeaking && !isProcessing) {
      console.log('Starting to listen...');
      setIsListening(true);
      resetTranscript();
      startListening();
      setRetryCount(0);
    }
  }, [isSpeaking, isProcessing, startListening, resetTranscript]);

  const handleStopListening = useCallback(() => {
    console.log('Stopping listening...');
    setIsListening(false);
    stopListening();
    if (transcriptTimerRef.current) {
      clearTimeout(transcriptTimerRef.current);
      transcriptTimerRef.current = null;
    }
  }, [stopListening]);

  // Handle speech synthesis state
  useEffect(() => {
    setIsSpeaking(speaking);
    
    // Auto-enable mic when AI stops speaking with improved delay
    if (!speaking && conversationState !== 'idle' && conversationState !== 'complete') {
      const timer = setTimeout(() => {
        // Double-check that speaking has actually stopped
        if (!speaking && !isSpeaking) {
          console.log('AI finished speaking, attempting to start listening...');
          handleStartListening();
        }
      }, 1500); // Increased delay for better stability
      
      return () => clearTimeout(timer);
    }
  }, [speaking, conversationState, handleStartListening, isSpeaking]);

  const handleUserInput = useCallback((input: string) => {
    // Validate input before processing
    if (!input || input.trim().length === 0) {
      console.warn('Empty input received, ignoring');
      return;
    }
    
    console.log('Raw input:', rawTranscript);
    console.log('Processed input:', input);
    console.log('Confidence:', confidence);
    
    handleStopListening();
    resetTranscript();
    addMessage(input, true);
    setIsProcessing(true);
    
    // Process input based on current state
    setTimeout(() => {
      processConversation(input);
      setIsProcessing(false);
    }, 500);
  }, [handleStopListening, resetTranscript, conversationState, rawTranscript, confidence]);

  // Handle transcript changes with improved debouncing
  useEffect(() => {
    if (cleanTranscript && isListening && !isSpeaking && !isProcessing) {
      // Clear any existing timer
      if (transcriptTimerRef.current) {
        clearTimeout(transcriptTimerRef.current);
      }
      
      // Improved debounce timing for better capture
      transcriptTimerRef.current = setTimeout(() => {
        if (cleanTranscript.trim() && isListening) {
          console.log('Processing clean transcript:', cleanTranscript);
          handleUserInput(cleanTranscript);
        }
      }, 500); 
    }
  }, [cleanTranscript, isListening, isSpeaking, isProcessing, handleUserInput]);

  const processConversation = (userInput: string) => {
    const input = userInput.toLowerCase().trim();
    
    switch (conversationState) {
      case 'field_input':
        handleFieldInput(userInput);
        break;
      case 'field_confirm':
        handleFieldConfirm(input);
        break;
      case 'agent_name':
        handleAgentName(userInput);
        break;
      case 'agent_objective':
        handleAgentObjective(userInput);
        break;
      case 'agent_confirm':
        handleAgentConfirm(input);
        break;
      case 'section_name':
        handleSectionName(userInput);
        break;
      case 'section_intro':
        handleSectionIntro(userInput);
        break;
      case 'section_confirm':
        handleSectionConfirm(input);
        break;
      case 'intent_question':
        handleIntentQuestion(userInput);
        break;
      case 'intent_fields':
        handleIntentFields(userInput);
        break;
      case 'intent_mandatory':
        handleIntentMandatory(input);
        break;
      case 'intent_confirm':
        handleIntentConfirm(input);
        break;
    }
  };

  // Generic field input handler for single-field contexts
  const handleFieldInput = (input: string) => {
    let response = '';
    let updateData: any = {};

    switch (context) {
      case 'agent_name': {
        // Extract agent name from various input patterns
        let agentName = input;
        const namePatterns = [
          /(?:name|call)(?:\s+(?:my|the)\s+agent(?:\s+as)?|(?:\s+it)?)\s+(.+)/i,
          /(?:agent\s+)?(?:name\s+)?(?:is\s+)?(.+)/i,
          /(.+)/i
        ];
        
        for (const pattern of namePatterns) {
          const match = input.match(pattern);
          if (match && match[1]) {
            agentName = match[1].trim();
            agentName = agentName.replace(/(?:\s+please|\s+thanks?|\s+thank\s+you)$/i, '');
            break;
          }
        }
        
        updateData.agentName = agentName;
        response = `Perfect! Should I set the agent name as "${agentName}"?`;
        break;
      }
        
      case 'agent_objective':
        updateData.objective = input;
        response = `Got it! Should I set this as the objective: "${input}"?`;
        break;
        
      case 'section_name': {
        // Extract section name from input (similar to agent name extraction)
        let sectionName = input;
        const sectionNamePatterns = [
          /(?:name|call)(?:\s+(?:the|this)\s+section(?:\s+as)?|(?:\s+it)?)\s+(.+)/i,
          /(?:section\s+)?(?:name\s+)?(?:is\s+)?(.+)/i,
          /(.+)/i
        ];
        
        for (const pattern of sectionNamePatterns) {
          const match = input.match(pattern);
          if (match && match[1]) {
            sectionName = match[1].trim();
            sectionName = sectionName.replace(/(?:\s+please|\s+thanks?|\s+thank\s+you)$/i, '');
            break;
          }
        }
        
        updateData.name = sectionName;
        response = `Great! Should I name this section "${sectionName}"?`;
        break;
      }
        
      case 'section_intro':
        updateData.intro = input;
        response = `Perfect! Should I use this as the section introduction: "${input}"?`;
        break;
        
      case 'intent_question':
        updateData.question = input;
        response = `Excellent! Should I set this as the intent question: "${input}"?`;
        break;
        
      case 'intent_fields':
        updateData.dataCaptured = input;
        response = `Good! Should I extract these fields: "${input}"?`;
        break;
        
      case 'intent_mandatory': {
        const isMandatory = input.toLowerCase().includes('mandatory') || input.toLowerCase().includes('required');
        updateData.isMandatory = isMandatory;
        const mandatoryText = isMandatory ? 'mandatory' : 'optional';
        response = `Understood! Should I make this intent ${mandatoryText}?`;
        break;
      }
    }

    setCollectedData(updateData);
    addMessage(response, false);
    speak(response);
    setConversationState('field_confirm');
  };

  // Generic field confirmation handler with retry logic
  const handleFieldConfirm = (input: string) => {
    const normalizedInput = input.toLowerCase().trim();
    
    if (normalizedInput.includes('yes') || 
        normalizedInput.includes('yeah') || 
        normalizedInput.includes('sure') || 
        normalizedInput.includes('ok') || 
        normalizedInput.includes('proceed') ||
        normalizedInput.includes('correct') ||
        normalizedInput === 'y') {
      
      onUpdate(collectedData);
      const response = "Perfect! I've updated the field for you.";
      addMessage(response, false);
      speak(response);
      setConversationState('complete');
      setTimeout(() => onClose(), 3000);
      
    } else if (normalizedInput.includes('no') || 
               normalizedInput.includes('cancel') ||
               normalizedInput.includes('wrong') ||
               normalizedInput === 'n') {
                
      const response = "No problem! Let's try again. Please provide the correct value.";
      addMessage(response, false);
      speak(response);
      setConversationState('field_input');
      setRetryCount(0);
      
    } else {
      // Handle unclear responses with retry logic
      if (retryCount < 2) {
        const response = "I didn't catch that. Please say 'yes' to confirm or 'no' to try again.";
        addMessage(response, false);
        speak(response);
        setRetryCount(retryCount + 1);
      } else {
        const response = "I'm having trouble understanding. Let me assume you want to try again. Please provide the correct value.";
        addMessage(response, false);
        speak(response);
        setConversationState('field_input');
        setRetryCount(0);
      }
    }
  };

  // Keep existing conversation handlers for multi-step contexts
  const handleAgentName = (input: string) => {
    let agentName = input;
    const patterns = [
      /(?:name|call)(?:\s+(?:my|the)\s+agent(?:\s+as)?|(?:\s+it)?)\s+(.+)/i,
      /(?:agent\s+)?(?:name\s+)?(?:is\s+)?(.+)/i,
      /(.+)/i
    ];
    
    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match && match[1]) {
        agentName = match[1].trim();
        agentName = agentName.replace(/(?:\s+please|\s+thanks?|\s+thank\s+you)$/i, '');
        break;
      }
    }
    
    setCollectedData({ ...collectedData, agentName });
    const response = `Great! What is the objective of ${agentName}?`;
    addMessage(response, false);
    speak(response);
    setConversationState('agent_objective');
  };

  const handleAgentObjective = (objective: string) => {
    setCollectedData({ ...collectedData, objective });
    const agentName = collectedData.agentName;
    const response = `Perfect! Should I proceed with creating "${agentName}" with the objective: "${objective}"?`;
    addMessage(response, false);
    speak(response);
    setConversationState('agent_confirm');
  };

  const handleAgentConfirm = (input: string) => {
    const normalizedInput = input.toLowerCase().trim();
    
    if (normalizedInput.includes('yes') || 
        normalizedInput.includes('yeah') || 
        normalizedInput.includes('sure') || 
        normalizedInput.includes('ok') || 
        normalizedInput.includes('proceed') ||
        normalizedInput === 'y') {
      onUpdate(collectedData);
      const response = `Excellent! I've created your agent "${collectedData.agentName}". The form fields have been updated.`;
      addMessage(response, false);
      speak(response);
      setConversationState('complete');
      setTimeout(() => onClose(), 6500);
    } else if (normalizedInput.includes('no') || 
               normalizedInput.includes('cancel') ||
               normalizedInput === 'n') {
      const response = "No problem! Let's start over. What would you like to name your agent?";
      addMessage(response, false);
      speak(response);
      setCollectedData({});
      setConversationState('agent_name');
    } else {
      const response = "I didn't catch that. Please say 'yes' to proceed or 'no' to start over.";
      addMessage(response, false);
      speak(response);
    }
  };

  // Section conversation handlers
  const handleSectionName = (name: string) => {
    setCollectedData({ ...collectedData, name });
    const response = `Good! Now, provide a brief introduction or description for the "${name}" section.`;
    addMessage(response, false);
    speak(response);
    setConversationState('section_intro');
  };

  const handleSectionIntro = (intro: string) => {
    setCollectedData({ ...collectedData, intro });
    const response = `Should I create the section "${collectedData.name}" with this description?`;
    addMessage(response, false);
    speak(response);
    setConversationState('section_confirm');
  };

  const handleSectionConfirm = (input: string) => {
    if (input.includes('yes') || input.includes('sure') || input.includes('proceed')) {
      onUpdate(collectedData);
      const response = "Great! I've created your section.";
      addMessage(response, false);
      speak(response);
      setConversationState('complete');
      setTimeout(() => onClose(), 5000);
    } else if (input.includes('no') || input.includes('cancel')) {
      const response = "Let's start over. What would you like to name the section?";
      addMessage(response, false);
      speak(response);
      setCollectedData({});
      setConversationState('section_name');
    } else {
      const response = "Please say 'yes' to create or 'no' to start over.";
      addMessage(response, false);
      speak(response);
    }
  };

  // Intent conversation handlers
  const handleIntentQuestion = (question: string) => {
    setCollectedData({ ...collectedData, question });
    const response = "What fields should be extracted from the user's response? For example: name, age, email";
    addMessage(response, false);
    speak(response);
    setConversationState('intent_fields');
  };

  const handleIntentFields = (fields: string) => {
    setCollectedData({ ...collectedData, dataCaptured: fields });
    const response = "Is this a mandatory intent?";
    addMessage(response, false);
    speak(response);
    setConversationState('intent_mandatory');
  };

  const handleIntentMandatory = (input: string) => {
    const isMandatory = input.includes('yes') || input.includes('mandatory');
    setCollectedData({ ...collectedData, isMandatory });
    const mandatoryText = isMandatory ? 'mandatory' : 'optional';
    const response = `Should I create this ${mandatoryText} intent with the question "${collectedData.question}"?`;
    addMessage(response, false);
    speak(response);
    setConversationState('intent_confirm');
  };

  const handleIntentConfirm = (input: string) => {
    if (input.includes('yes') || input.includes('sure') || input.includes('proceed')) {
      onUpdate(collectedData);
      const response = "Perfect! I've created your intent.";
      addMessage(response, false);
      speak(response);
      setConversationState('complete');
      setTimeout(() => onClose(), 5000);
    } else if (input.includes('no') || input.includes('cancel')) {
      const response = "Let's start over. What question should the agent ask?";
      addMessage(response, false);
      speak(response);
      setCollectedData({});
      setConversationState('intent_question');
    } else {
      const response = "Please say 'yes' to create or 'no' to start over.";
      addMessage(response, false);
      speak(response);
    }
  };

  const modalVariants = {
    hidden: { 
      opacity: 0, 
      x: position === 'right' ? 100 : 0,
      scale: 0.95
    },
    visible: { 
      opacity: 1, 
      x: 0,
      scale: 1,
      transition: { type: 'spring', damping: 25, stiffness: 300 }
    },
    exit: { 
      opacity: 0, 
      x: position === 'right' ? 100 : 0,
      scale: 0.95,
      transition: { duration: 0.2 }
    }
  };

  const positionClasses = position === 'right' 
    ? 'fixed right-6 top-1/4 -translate-y-1/2'
    : 'fixed left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/2';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={`${positionClasses} z-50 w-80 max-h-[500px] flex flex-col`}
        >
          <Card className="shadow-2xl border-0 overflow-hidden bg-white/95 backdrop-blur-sm">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Volume2 className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-white font-semibold text-sm">Voice Assistant</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  cancelSpeech();
                  handleStopListening();
                  onClose();
                }}
                className="text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Messages */}
            <div className="h-[320px] overflow-y-auto p-4 space-y-3">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2 rounded-2xl ${
                        message.isUser
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="text-xs">{message.text}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Status Indicators */}
              {isSpeaking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-gray-500"
                >
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  <span className="text-xs">AI is speaking...</span>
                </motion.div>
              )}

              {isListening && !isSpeaking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-blue-600"
                >
                  <div className="flex gap-1">
                    <span className="w-1 h-4 bg-blue-600 rounded-full animate-wave-1"></span>
                    <span className="w-1 h-4 bg-blue-600 rounded-full animate-wave-2"></span>
                    <span className="w-1 h-4 bg-blue-600 rounded-full animate-wave-3"></span>
                    <span className="w-1 h-4 bg-blue-600 rounded-full animate-wave-4"></span>
                  </div>
                  <span className="text-xs">Listening... (speak now)</span>
                </motion.div>
              )}

              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-gray-500"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-xs">Processing...</span>
                </motion.div>
              )}

              {recognitionError && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-red-500"
                >
                  <AlertCircle className="w-3 h-3" />
                  <span className="text-xs">{recognitionError}</span>
                </motion.div>
              )}

              {transcript && isListening && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-2 bg-blue-50 rounded-lg"
                >
                  <p className="text-xs text-blue-700">Hearing: "{transcript}"</p>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Controls */}
            <div className="border-t p-3 bg-gray-50">
              <div className="flex justify-center">
                <Button
                  variant={isListening ? 'destructive' : 'primary'}
                  size="lg"
                  onClick={() => {
                    if (isListening) {
                      handleStopListening();
                    } else {
                      handleStartListening();
                    }
                  }}
                  disabled={isSpeaking || isProcessing}
                  className="rounded-full w-14 h-14 p-0"
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-center text-gray-500 mt-2">
                {isSpeaking 
                  ? 'AI is speaking... (mic will auto-enable after)' 
                  : isListening 
                  ? 'Speak now... (click to stop)' 
                  : isProcessing
                  ? 'Processing your input...'
                  : 'Click microphone to speak'}
              </p>
              {!isRecognizing && isListening && (
                <p className="text-xs text-center text-orange-500 mt-1">
                  Microphone may need permission. Check browser settings.
                </p>
              )}
              {retryCount > 0 && (
                <p className="text-xs text-center text-blue-500 mt-1">
                  Retry attempt {retryCount} of 2
                </p>
              )}
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};