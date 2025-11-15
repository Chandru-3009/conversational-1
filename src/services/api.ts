const API_BASE_URL = 'http://localhost:3030/api';

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  agents?: T[];
  sections?: T[];
  intents?: T[];
  total: number;
  page: number;
  totalPages: number;
}

// API Request types
export interface CreateAgentRequest {
  name: string;
  about: string;
  mode?: string[];
  tone?: string;
  personality?: string;
  gender?: string;
  auto_generate?: boolean;
}

export type UpdateAgentRequest = Partial<CreateAgentRequest>;

export interface CreateSectionRequest {
  name: string;
  about: string;
}

export type UpdateSectionRequest = Partial<CreateSectionRequest>;

export interface CreateIntentRequest {
  intent: string;
  fieldsToExtract: Array<{
    name: string;
    type: string;
    description: string;
    example: string;
    validation: string;
  }>;
  isMandatory: boolean;
}

export type UpdateIntentRequest = Partial<CreateIntentRequest>;

// API Response data types
export interface AgentResponse {
  id: string;
  name: string;
  about: string;
  mode?: string[];
  tone?: string;
  personality?: string;
  gender?: string;
  status: 'draft' | 'active' | 'archived';
  sections?: SectionResponse[];
  createdAt: string;
  updatedAt: string;
  deployedAt?: string;
}

export interface SectionResponse {
  id: string;
  name: string;
  about: string;
  order: number;
  intents?: IntentResponse[];
  createdAt: string;
  updatedAt?: string;
}

export interface IntentResponse {
  id: string;
  intentId: number;
  intent: string;
  isMandatory: boolean;
  fieldsToExtract: Array<{
    name: string;
    type: string;
    description: string;
    example: string;
    validation: string;
  }>;
  order: number;
  createdAt: string;
  updatedAt?: string;
}

class ApiService {
  private async makeRequest<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    console.log(`API Request: ${options.method || 'GET'} ${url}`, 
                options.body ? JSON.parse(options.body as string) : '');

    try {
      const response = await fetch(url, config);
      const data = await response.json();


      if (!response.ok) {
        console.error(`API Error (${response.status}):`, data);
        throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Agent APIs
  async createAgent(agent: CreateAgentRequest): Promise<ApiResponse<AgentResponse>> {
    return this.makeRequest<AgentResponse>('/agents', {
      method: 'POST',
      body: JSON.stringify(agent),
    });
  }

  async getAllAgents(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<AgentResponse>>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/agents?${queryString}` : '/agents';
    
    return this.makeRequest<PaginatedResponse<AgentResponse>>(endpoint);
  }

  async getAgent(agentId: string): Promise<ApiResponse<AgentResponse>> {
    return this.makeRequest<AgentResponse>(`/agents/${agentId}`);
  }

  async updateAgent(
    agentId: string,
    agent: UpdateAgentRequest
  ): Promise<ApiResponse<AgentResponse>> {
    return this.makeRequest<AgentResponse>(`/agents/${agentId}`, {
      method: 'PUT',
      body: JSON.stringify(agent),
    });
  }

  async deleteAgent(agentId: string): Promise<ApiResponse> {
    return this.makeRequest(`/agents/${agentId}`, {
      method: 'DELETE',
    });
  }

  async deployAgent(agentId: string): Promise<ApiResponse<{
    agentId: string;
    status: string;
    deployedAt: string;
    message: string;
  }>> {
    return this.makeRequest(`/agents/${agentId}/deploy`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  }

  // Section APIs
  async createSection(
    agentId: string,
    section: CreateSectionRequest
  ): Promise<ApiResponse<SectionResponse>> {
    return this.makeRequest<SectionResponse>(`/agents/${agentId}/sections`, {
      method: 'POST',
      body: JSON.stringify(section),
    });
  }

  async updateSection(
    agentId: string,
    sectionId: string,
    section: UpdateSectionRequest
  ): Promise<ApiResponse<SectionResponse>> {
    return this.makeRequest<SectionResponse>(`/agents/${agentId}/sections/${sectionId}`, {
      method: 'PUT',
      body: JSON.stringify(section),
    });
  }

  async deleteSection(agentId: string, sectionId: string): Promise<ApiResponse> {
    return this.makeRequest(`/agents/${agentId}/sections/${sectionId}`, {
      method: 'DELETE',
    });
  }

  // Intent APIs
  async createIntent(
    agentId: string,
    sectionId: string,
    intent: CreateIntentRequest
  ): Promise<ApiResponse<IntentResponse>> {
    return this.makeRequest<IntentResponse>(
      `/agents/${agentId}/sections/${sectionId}/intents`,
      {
        method: 'POST',
        body: JSON.stringify(intent),
      }
    );
  }

  async updateIntent(
    agentId: string,
    sectionId: string,
    intentId: string,
    intent: UpdateIntentRequest
  ): Promise<ApiResponse<IntentResponse>> {
    return this.makeRequest<IntentResponse>(`/agents/${agentId}/sections/${sectionId}/intents/${intentId}`, {
      method: 'PUT',
      body: JSON.stringify(intent),
    });
  }

  async deleteIntent(
    agentId: string,
    sectionId: string,
    intentId: string
  ): Promise<ApiResponse> {
    return this.makeRequest(
      `/agents/${agentId}/sections/${sectionId}/intents/${intentId}`,
      {
        method: 'DELETE',
      }
    );
  }
}

export const apiService = new ApiService();