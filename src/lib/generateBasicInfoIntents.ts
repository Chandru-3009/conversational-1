/**
 * Basic Info Intents Generator
 * 
 * This module generates separate conversational intents for collecting basic user information
 * in SAC Car Service flow. Each piece of information is collected separately for better UX.
 */

export interface AgentInput {
  name: string;
  description: string;
}

export interface AgentOutput {
  agent_name_en: string;
  primary_language: "english";
  pre_conversation_steps: PreStep[];
  conversation_flow: {
    intent: string;
    ai_model: "gemini-live";
    voice_settings: { language: "en-US"; dialect: "us" };
    steps: ConversationStep[];
  };
}

export interface PreStep {
  step_id: string;
  step_type: "ui_input" | "automated";
  input_method?: string;
  ai_action?: string;
  required: boolean;
}

export interface ConversationStep {
  step_id: string;
  step_order: number;
  prompt_english: string;
  description_en: string;
  user_interaction: boolean;
  data_to_collect?: string[];
}

/**
 * Generate separate intents for collecting basic user information
 * Each intent asks for ONE piece of information only
 */
export function generateBasicInfoIntents(input: AgentInput): AgentOutput {
  return {
    agent_name_en: "SAC Car Service - Basic Info",
    primary_language: "english",
    pre_conversation_steps: [
      {
        step_id: "get_phone_number",
        step_type: "ui_input",
        input_method: "popup_form",
        required: true
      },
      {
        step_id: "check_customer_status",
        step_type: "automated",
        ai_action: "database_lookup",
        required: true
      }
    ],
    conversation_flow: {
      intent: "collect_basic_info",
      ai_model: "gemini-live",
      voice_settings: {
        language: "en-US",
        dialect: "us"
      },
      steps: [
        {
          step_id: "ask_full_name",
          step_order: 1,
          prompt_english: "Hi! Welcome to SAC Car Service. To get started, may I have your full name please?",
          description_en: "Collect customer's full name",
          user_interaction: true,
          data_to_collect: ["full_name"]
        },
        {
          step_id: "ask_phone_number",
          step_order: 2,
          prompt_english: "Thank you! And what's the best phone number to reach you at?",
          description_en: "Collect customer's phone number",
          user_interaction: true,
          data_to_collect: ["phone_number"]
        },
        {
          step_id: "ask_email",
          step_order: 3,
          prompt_english: "Great! Could you please provide your email address?",
          description_en: "Collect customer's email address",
          user_interaction: true,
          data_to_collect: ["email"]
        },
        {
          step_id: "ask_location",
          step_order: 4,
          prompt_english: "Perfect! Which SAC Car Service location would be most convenient for you? We have branches in Riyadh, Jeddah, or Dammam.",
          description_en: "Collect preferred service location (Riyadh, Jeddah, or Dammam)",
          user_interaction: true,
          data_to_collect: ["preferred_location"]
        },
        {
          step_id: "ask_contact_method",
          step_order: 5,
          prompt_english: "Excellent! How would you prefer us to contact you - by email, phone call, or WhatsApp?",
          description_en: "Collect preferred contact method",
          user_interaction: true,
          data_to_collect: ["preferred_contact_method"]
        }
      ]
    }
  };
}

/**
 * Validate the generated basic info flow
 */
export function validateBasicInfoFlow(flow: AgentOutput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!flow.agent_name_en) {
    errors.push("Agent name in English is required");
  }
  
  if (flow.primary_language !== "english") {
    errors.push("Primary language must be 'english'");
  }
  
  if (!flow.conversation_flow?.steps || flow.conversation_flow.steps.length === 0) {
    errors.push("At least one conversation step is required");
  }
  
  // Validate each step has required fields
  flow.conversation_flow?.steps?.forEach((step, index) => {
    if (!step.prompt_english) {
      errors.push(`Step ${index + 1} is missing English prompt`);
    }
    if (!step.description_en) {
      errors.push(`Step ${index + 1} is missing English description`);
    }
    if (!step.data_to_collect || step.data_to_collect.length === 0) {
      errors.push(`Step ${index + 1} is missing data_to_collect field`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Convert basic info flow to legacy section/intent format
 */
export function convertBasicInfoFlowToLegacyFormat(flow: AgentOutput) {
  return {
    sections: [
      {
        id: "basic_info_collection",
        name: "Basic Information Collection",
        about: "Collect customer basic information one piece at a time",
        intents: flow.conversation_flow.steps.map((step, index) => ({
          id: `basic_info_step_${index}`,
          intent: step.prompt_english,
          question: step.prompt_english,
          isMandatory: true,
          fieldsToExtract: (step.data_to_collect || []).map(field => ({
            name: field,
            type: "string",
            description: `The ${field.replace(/_/g, ' ')} provided by the user`,
            example: field === "full_name" ? "John Doe" : 
                    field === "phone_number" ? "+966501234567" :
                    field === "email" ? "john.doe@example.com" :
                    field === "preferred_location" ? "Riyadh" :
                    field === "preferred_contact_method" ? "WhatsApp" :
                    "Example value",
            validation: `${field.replace(/_/g, ' ')} must be provided`
          })),
          dataCaptured: (step.data_to_collect || []).join(", ")
        })),
        order: 0
      }
    ]
  };
}

/**
 * Get the complete basic info collection flow
 */
export function getBasicInfoCollectionFlow(): AgentOutput {
  return generateBasicInfoIntents({
    name: "SAC Car Service - Basic Info",
    description: "Collect basic customer information one piece at a time"
  });
}
