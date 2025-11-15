import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppContextType, Conversation, Agent, Section, Intent, LoadingState } from '@/types';
import { apiService } from '@/services/api';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Helper functions to convert API responses to frontend types
const convertAgentResponse = (apiAgent: any): Agent => {
  const agentId = typeof apiAgent._id === 'object' ? apiAgent._id.$oid : apiAgent.id || apiAgent._id;
  
  return {
    _id: typeof apiAgent._id === 'object' ? apiAgent._id : undefined,
    id: agentId,
    name: apiAgent.name,
    about: apiAgent.about,
    mode: apiAgent.mode,
    tone: apiAgent.tone,
    personality: apiAgent.personality,
    gender: apiAgent.gender,
    status: apiAgent.status as 'draft' | 'active' | 'archived',
    sections: (apiAgent.sections || []).map(convertSectionResponse),
    createdAt: typeof apiAgent.createdAt === 'string' ? new Date(apiAgent.createdAt) : apiAgent.createdAt || new Date(),
    updatedAt: typeof apiAgent.updatedAt === 'string' ? new Date(apiAgent.updatedAt) : apiAgent.updatedAt || new Date(),
    deployedAt: apiAgent.deployedAt ? (typeof apiAgent.deployedAt === 'string' ? new Date(apiAgent.deployedAt) : apiAgent.deployedAt) : undefined,
  };
};

const convertSectionResponse = (apiSection: any): Section => {

  const sectionId = typeof apiSection._id === 'object' ? apiSection._id.$oid : apiSection.id || apiSection._id;

  return {
    id: sectionId!,
    name: apiSection.name,
    about: apiSection.about,
    guidelines: apiSection.guidelines,
    introduction: (apiSection.introduction || []) as Intent[],
    intents: (apiSection.intents || []).map(convertIntentResponse),
    intro: apiSection.about, // Legacy field
    order: apiSection.order,
  };
};

export { 
  convertDataCapturedToFields, 
  convertIntentResponse 
};

const convertDataCapturedToFields = (dataCaptured: string) => {
  
  // Trim and handle empty input
  const trimmedInput = dataCaptured.trim();
  
  if (!trimmedInput) {
    console.log('🔍 DEBUG: Empty or whitespace-only input, returning empty array');
    return [];
  }

  // Split input by comma or space, removing any empty entries
  const fieldNames = trimmedInput
    .split(/[,\s]+/)
    .filter(name => name.trim().length > 0);


  // If no valid field names, return empty array
  if (fieldNames.length === 0) {
    console.log('🔍 DEBUG: No valid field names extracted, returning empty array');
    return [];
  }

  // Generate fields to extract with default values
  const fieldsToExtract = fieldNames.map(name => ({
    name: name,
    type: "string",
    description: `The ${name} provided by the user`,
    example: name === 'name' ? "John Doe" : 
             name === 'age' ? "25" : 
             name === 'email' ? "john.doe@example.com" : 
             "Example value",
    validation: `${name} must be provided.`
  }));


  return fieldsToExtract;
};

const convertIntentResponse = (apiIntent: any): Intent => {


  const intentId = typeof apiIntent._id === 'object' ? apiIntent._id.$oid : apiIntent._id || String(apiIntent.id);
  
  // Convert fieldsToExtract array back to comma-separated string for frontend
  let dataCaptured = '';
  if (Array.isArray(apiIntent.fieldsToExtract) && apiIntent.fieldsToExtract.length > 0) {
    dataCaptured = apiIntent.fieldsToExtract.map((f: any) => f.name).join(', ');
  }
  
  return {
    id: intentId!,
    intent: apiIntent.intent,
    isMandatory: apiIntent.isMandatory,
    fieldsToExtract: Array.isArray(apiIntent.fieldsToExtract) ? apiIntent.fieldsToExtract.map((f: any) => ({
      name: f.name,
      type: f.type || 'string',
      description: f.description || `The ${f.name} provided by the user`,
      example: f.example || 'example_value',
      validation: f.validation || `${f.name} must be provided.`
    })) : [],
    retryLimit: apiIntent.retryLimit,
    context: apiIntent.context,
    question: apiIntent.intent, // Legacy field
    dataCaptured: dataCaptured, // Converted back to string for UI
    order: apiIntent.order,
  };
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Legacy state for backward compatibility
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'form' | 'results'>('dashboard');

  // New API-based state
  const [agents, setAgents] = useState<Agent[]>([]);
  const [currentAgent, setCurrentAgent] = useState<Agent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<LoadingState>({
    agents: false,
    agent: false,
    sections: false,
    intents: false,
    creating: false,
    updating: false,
    deleting: false,
    deploying: false,
  });

  const saveConversation = (conversationData: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>, clearCurrent: boolean = true) => {
    const now = new Date();
    const conversation: Conversation = {
      ...conversationData,
      id: currentConversation?.id || crypto.randomUUID(),
      createdAt: currentConversation?.createdAt || now,
      updatedAt: now,
    };

    setConversations(prev => {
      const existingIndex = prev.findIndex(c => c.id === conversation.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = conversation;
        return updated;
      } else {
        return [...prev, conversation];
      }
    });

    if (clearCurrent) {
      setCurrentConversation(null);
      setCurrentView('dashboard');
    } else {
      setCurrentConversation(conversation);
    }
  };

  const deleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
  };

  const updateLoading = useCallback((updates: Partial<LoadingState>) => {
    setLoading(prev => ({ ...prev, ...updates }));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Agent operations
  const createAgent = useCallback(async (agentData: { name: string; about: string; mode?: string[]; tone?: string; personality?: string; gender?: string; auto_generate?: boolean }): Promise<Agent> => {
    try {
      updateLoading({ creating: true });
      setError(null);
      
      const response = await apiService.createAgent(agentData);
      const agent = convertAgentResponse(response.data!);
      
      setAgents(prev => [...prev, agent]);
      setCurrentAgent(agent);
      
      return agent;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create agent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ creating: false });
    }
  }, [updateLoading]);

  const updateAgent = useCallback(async (agentId: string, updates: Partial<Agent>): Promise<Agent> => {
    try {
      updateLoading({ updating: true });
      setError(null);
      
      const response = await apiService.updateAgent(agentId, updates);
      const updatedAgent = convertAgentResponse(response.data!);
      
      setAgents(prev => prev.map(agent => agent.id === agentId ? updatedAgent : agent));
      if (currentAgent?.id === agentId) {
        setCurrentAgent(updatedAgent);
      }
      
      return updatedAgent;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update agent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ updating: false });
    }
  }, [currentAgent?.id, updateLoading]);

  const deleteAgent = useCallback(async (agentId: string): Promise<void> => {
    try {
      updateLoading({ deleting: true });
      setError(null);
      
      await apiService.deleteAgent(agentId);
      
      setAgents(prev => prev.filter(agent => agent.id !== agentId));
      if (currentAgent?.id === agentId) {
        setCurrentAgent(null);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete agent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ deleting: false });
    }
  }, [currentAgent?.id, updateLoading]);

  const deployAgent = useCallback(async (agentId: string): Promise<void> => {
    try {
      updateLoading({ deploying: true });
      setError(null);
      
      await apiService.deployAgent(agentId);
      
      // Refresh the agent to get updated status
      const response = await apiService.getAgent(agentId);
      const agent = convertAgentResponse(response.data!);
      setCurrentAgent(agent);
      setAgents(prev => prev.map(a => a.id === agentId ? agent : a));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to deploy agent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ deploying: false });
    }
  }, [updateLoading]);

  const loadAgents = useCallback(async (): Promise<void> => {
    try {
      updateLoading({ agents: true });
      setError(null);
      
      const response = await apiService.getAllAgents();
      const agentList = response.data?.agents || [];
      
      const loadedAgents = await Promise.all(
        agentList.map(async (agentSummary) => {
          try {
            const agentResponse = await apiService.getAgent(agentSummary.id);
            return convertAgentResponse(agentResponse.data!);
          } catch (error) {
            console.error(`Failed to load agent ${agentSummary.id}:`, error);
            return convertAgentResponse(agentSummary);
          }
        })
      );
      
      setAgents(loadedAgents);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load agents';
      setError(errorMessage);
    } finally {
      updateLoading({ agents: false });
    }
  }, [updateLoading]);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  const loadAgent = useCallback(async (agentId: string): Promise<void> => {
    try {
      updateLoading({ agent: true });
      setError(null);
      
      const response = await apiService.getAgent(agentId);
      const agent = convertAgentResponse(response.data!);
      
      setCurrentAgent(agent);
      setAgents(prev => prev.map(a => a.id === agentId ? agent : a));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load agent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ agent: false });
    }
  }, [updateLoading]);

  // Section operations
  const createSection = useCallback(async (agentId: string, sectionData: { name: string; intro: string }): Promise<Section> => {
    try {
      updateLoading({ creating: true });
      setError(null);
      
      const response = await apiService.createSection(agentId, {
        name: sectionData.name,
        about: sectionData.intro, // Map intro to about for backend
      });
      const section = convertSectionResponse(response.data!);
      
      // Update current agent with new section
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: [...currentAgent.sections, section],
        };
        setCurrentAgent(updatedAgent);
      }
      
      // Update agents list
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, sections: [...agent.sections, section] }
          : agent
      ));
      
      return section;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create section';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ creating: false });
    }
  }, [currentAgent, updateLoading]);

  const updateSection = useCallback(async (agentId: string, sectionId: string, updates: Partial<Section>): Promise<Section> => {
    try {
      updateLoading({ updating: true });
      setError(null);
      
      const apiUpdates: { name?: string; about?: string } = {};
      if (updates.name !== undefined) apiUpdates.name = updates.name;
      if (updates.intro !== undefined) apiUpdates.about = updates.intro;
      if (updates.about !== undefined) apiUpdates.about = updates.about;
      
      const response = await apiService.updateSection(agentId, sectionId, apiUpdates);
      const updatedSection = convertSectionResponse(response.data!);
      
      // Update current agent
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: currentAgent.sections.map(section => 
            String(section.id) === String(sectionId) ? { ...section, ...updatedSection } : section
          ),
        };
        setCurrentAgent(updatedAgent);
      }
      
      // Update agents list
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, sections: agent.sections.map(section => 
              String(section.id) === String(sectionId) ? { ...section, ...updatedSection } : section
            )}
          : agent
      ));
      
      return updatedSection;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update section';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ updating: false });
    }
  }, [currentAgent, updateLoading]);

  const deleteSection = useCallback(async (agentId: string, sectionId: string): Promise<void> => {
    try {
      updateLoading({ deleting: true });
      setError(null);
      
      await apiService.deleteSection(agentId, sectionId);
      
      // Update current agent
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: currentAgent.sections.filter(section => String(section.id) !== String(sectionId)),
        };
        setCurrentAgent(updatedAgent);
      }
      
      // Update agents list
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, sections: agent.sections.filter(section => String(section.id) !== String(sectionId)) }
          : agent
      ));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete section';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ deleting: false });
    }
  }, [currentAgent, updateLoading]);

  // Intent operations
  const createIntent = useCallback(async (agentId: string, sectionId: string, intentData: { question: string; dataCaptured: string; isMandatory: boolean }): Promise<Intent> => {
    try {
      updateLoading({ creating: true });
      setError(null);
            
      // Ensure intent is always passed
      const apiPayload = {
        intent: intentData.question,  // Explicitly set intent from question
        fieldsToExtract: convertDataCapturedToFields(intentData.dataCaptured),
        isMandatory: intentData.isMandatory,
      };
      
      const response = await apiService.createIntent(agentId, sectionId, apiPayload);
      const intent = convertIntentResponse(response.data!);
      
      // Update current agent with new intent
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: currentAgent.sections.map(section => 
            String(section.id) === String(sectionId) 
              ? { ...section, intents: [...section.intents, intent] }
              : section
          ),
        };
        setCurrentAgent(updatedAgent);
      }
      
      return intent;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create intent';
      console.error('AppContext: Error in createIntent:', errorMessage);
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ creating: false });
    }
  }, [currentAgent, updateLoading]);

  const updateIntent = useCallback(async (agentId: string, sectionId: string, intentId: string, updates: any): Promise<Intent> => {
    try {
      updateLoading({ updating: true });
      setError(null);
      
      const apiUpdates: any = {};
      
      // Check for all possible field names
      if (updates.question !== undefined || updates.intent !== undefined) {
        apiUpdates.intent = updates.question || updates.intent;
      }
      
      if (updates.dataCaptured !== undefined || updates.fieldsToExtract !== undefined) {
        if (updates.fieldsToExtract) {
          apiUpdates.fieldsToExtract = updates.fieldsToExtract;
        } else if (updates.dataCaptured !== undefined) {
          apiUpdates.fieldsToExtract = convertDataCapturedToFields(updates.dataCaptured);
        }
      }
      
      if (updates.isMandatory !== undefined) {
        apiUpdates.isMandatory = updates.isMandatory;
      }
      
      const response = await apiService.updateIntent(agentId, sectionId, intentId, apiUpdates);
      const updatedIntent = convertIntentResponse(response.data!);
      
      // Update current agent
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: currentAgent.sections.map(section => 
            String(section.id) === String(sectionId) 
              ? { ...section, intents: section.intents.map(intent => 
                  String(intent.id) === String(intentId) ? { ...intent, ...updatedIntent } : intent
                )}
              : section
          ),
        };
        setCurrentAgent(updatedAgent);
      }
      
      return updatedIntent;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update intent';
      console.error('AppContext: Error updating intent:', errorMessage);
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ updating: false });
    }
  }, [currentAgent, updateLoading]);


  const deleteIntent = useCallback(async (agentId: string, sectionId: string, intentId: string): Promise<void> => {
    try {
      updateLoading({ deleting: true });
      setError(null);
      
      await apiService.deleteIntent(agentId, sectionId, intentId);
      
      // Update current agent
      if (currentAgent?.id === agentId) {
        const updatedAgent = {
          ...currentAgent,
          sections: currentAgent.sections.map(section => 
            String(section.id) === String(sectionId) 
              ? { ...section, intents: section.intents.filter(intent => String(intent.id) !== String(intentId)) }
              : section
          ),
        };
        setCurrentAgent(updatedAgent);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete intent';
      setError(errorMessage);
      throw error;
    } finally {
      updateLoading({ deleting: false });
    }
  }, [currentAgent, updateLoading]);

  const value: AppContextType = {
    // Legacy support
    conversations,
    currentConversation,
    setCurrentConversation,
    saveConversation,
    deleteConversation,
    currentView,
    setCurrentView,
    
    // New API-based state
    agents,
    currentAgent,
    loading,
    error,
    
    // Agent operations
    createAgent,
    updateAgent,
    deleteAgent,
    deployAgent,
    loadAgents,
    loadAgent,
    setCurrentAgent,
    
    // Section operations
    createSection,
    updateSection,
    deleteSection,
    
    // Intent operations
    createIntent,
    updateIntent,
    deleteIntent,
    
    // Utility
    clearError,
    setError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};