// Frontend types that map to API structure
export interface FieldToExtract {
  name: string;
  type: string;
  description: string;
  example: string;
  validation: string;
}

export interface Intent {
  id: number | string; // Support both for backend compatibility
  intent: string; // The question text
  isMandatory: boolean;
  fieldsToExtract: FieldToExtract[]; // Array of field objects
  retryLimit?: number;
  context?: string;
  // Legacy fields for backward compatibility
  question?: string;
  dataCaptured?: string;
  order?: number;
}

export interface Section {
  id: number | string; // Support both for backend compatibility
  name: string;
  about: string; // Changed from 'intro' to match backend
  guidelines?: string;
  introduction?: Intent[]; // Structured introduction data
  intents: Intent[];
  // Legacy fields for backward compatibility
  intro?: string;
  order?: number;
}

// Updated to match the backend's complete agent structure
export interface Agent {
  _id?: { $oid: string }; // MongoDB ObjectId format from backend
  id?: string; // For frontend convenience
  name: string;
  about: string;
  mode?: string[];
  tone?: string;
  personality?: string;
  gender?: string;
  status?: 'draft' | 'active' | 'archived';
  sections: Section[];
  createdAt: Date | string;
  updatedAt: Date | string;
  deployedAt?: Date | string;
}

// Keep Conversation for backward compatibility
export interface Conversation extends Agent {
  agentName: string; // For backward compatibility
  objective: string; // For backward compatibility
}

// Loading states
export interface LoadingState {
  agents: boolean;
  agent: boolean;
  sections: boolean;
  intents: boolean;
  creating: boolean;
  updating: boolean;
  deleting: boolean;
  deploying: boolean;
}

export interface AppContextType {
  // Legacy support
  conversations: Conversation[];
  currentConversation: Conversation | null;
  setCurrentConversation: (conversation: Conversation | null) => void;
  saveConversation: (conversation: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>, clearCurrent?: boolean) => void;
  deleteConversation: (id: string) => void;
  currentView: 'dashboard' | 'form' | 'results';
  setCurrentView: (view: 'dashboard' | 'form' | 'results') => void;
  
  // New API-based state
  agents: Agent[];
  currentAgent: Agent | null;
  loading: LoadingState;
  error: string | null;
  
  // Agent operations
  createAgent: (agent: { name: string; about: string; mode?: string[]; tone?: string; personality?: string; gender?: string; auto_generate?: boolean }) => Promise<Agent>;
  updateAgent: (agentId: string, updates: Partial<Agent>) => Promise<Agent>;
  deleteAgent: (agentId: string) => Promise<void>;
  deployAgent: (agentId: string) => Promise<void>;
  loadAgents: () => Promise<void>;
  loadAgent: (agentId: string) => Promise<void>;
  setCurrentAgent: (agent: Agent | null) => void;
  
  // Section operations
  createSection: (agentId: string, section: { name: string; intro: string }) => Promise<Section>;
  updateSection: (agentId: string, sectionId: string, updates: Partial<Section>) => Promise<Section>;
  deleteSection: (agentId: string, sectionId: string) => Promise<void>;
  
  // Intent operations
  createIntent: (agentId: string, sectionId: string, intent: { question: string; dataCaptured: string; isMandatory: boolean }) => Promise<Intent>;
  updateIntent: (agentId: string, sectionId: string, intentId: string, updates: Partial<Intent>) => Promise<Intent>;
  deleteIntent: (agentId: string, sectionId: string, intentId: string) => Promise<void>;
  
  // Utility
  clearError: () => void;
  setError: (error: string | null) => void;
}

// Voice recognition data structure
export interface VoiceData {
  name?: string;
  agentName?: string;
  intro?: string;
  question?: string;
  dataCaptured?: string;
  isMandatory?: boolean;
  objective?: string;
  [key: string]: string | boolean | undefined; // Allow for additional properties
}