/**
 * English Service Agent Flow Generator
 * 
 * This module generates a single structured English conversational flow for SAC Car Service.
 * Handles automobile repair and estimation flow with user info, vehicle info, damage upload,
 * cost estimation, and appointment booking.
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
  condition?: string;
  prompt_english: string;
  description_en: string;
  user_interaction: boolean;
  ai_action?: string;
  data_to_collect?: string[];
}

/**
 * Generate a unified English conversational flow for SAC Car Service
 */
export function generateEnglishServiceAgentFlow(input: AgentInput): AgentOutput {
  return {
    agent_name_en: "SAC Car Service Assistant",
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
      intent: "complete_car_service_booking",
      ai_model: "gemini-live",
      voice_settings: {
        language: "en-US",
        dialect: "us"
      },
      steps: [
        {
          step_id: "greeting",
          step_order: 1,
          prompt_english: "Hi! Welcome to SAC Car Service — your trusted place for auto body and repair services. I can help you get a repair estimate or book an appointment. What would you like to do today?",
          description_en: "Welcome greeting and service introduction",
          user_interaction: true
        },
        {
          step_id: "ask_full_name",
          step_order: 2,
          prompt_english: "Great! To get started, may I have your full name please?",
          description_en: "Collect customer's full name",
          user_interaction: true,
          data_to_collect: ["full_name"]
        },
        {
          step_id: "ask_phone_number",
          step_order: 3,
          prompt_english: "Thank you! And what's the best phone number to reach you at?",
          description_en: "Collect customer's phone number",
          user_interaction: true,
          data_to_collect: ["phone_number"]
        },
        {
          step_id: "ask_email",
          step_order: 4,
          prompt_english: "Perfect! Could you please provide your email address?",
          description_en: "Collect customer's email address",
          user_interaction: true,
          data_to_collect: ["email"]
        },
        {
          step_id: "ask_location",
          step_order: 5,
          prompt_english: "Great! Which SAC Car Service location would be most convenient for you? We have branches in Riyadh, Jeddah, or Dammam.",
          description_en: "Collect preferred service location",
          user_interaction: true,
          data_to_collect: ["preferred_location"]
        },
        {
          step_id: "ask_contact_method",
          step_order: 6,
          prompt_english: "Excellent! How would you prefer us to contact you - by email, phone call, or WhatsApp?",
          description_en: "Collect preferred contact method",
          user_interaction: true,
          data_to_collect: ["preferred_contact_method"]
        },
        {
          step_id: "ask_vehicle_brand",
          step_order: 7,
          prompt_english: "Now, let me get your vehicle information. What's the make or brand of your car?",
          description_en: "Collect vehicle brand/make",
          user_interaction: true,
          data_to_collect: ["vehicle_brand"]
        },
        {
          step_id: "ask_vehicle_model",
          step_order: 8,
          prompt_english: "And what's the model of your car?",
          description_en: "Collect vehicle model",
          user_interaction: true,
          data_to_collect: ["vehicle_model"]
        },
        {
          step_id: "ask_vehicle_year",
          step_order: 9,
          prompt_english: "What year is your vehicle?",
          description_en: "Collect vehicle year",
          user_interaction: true,
          data_to_collect: ["vehicle_year"]
        },
        {
          step_id: "ask_chassis_number",
          step_order: 10,
          prompt_english: "If you have the chassis number handy, could you provide it? If not, that's okay, we can proceed without it.",
          description_en: "Collect chassis number (optional)",
          user_interaction: true,
          data_to_collect: ["chassis_number"]
        },
        {
          step_id: "ask_damage_description",
          step_order: 11,
          prompt_english: "Perfect! Now, could you please describe what happened to your vehicle? What kind of damage are you experiencing?",
          description_en: "Collect damage description",
          user_interaction: true,
          data_to_collect: ["damage_description"]
        },
        {
          step_id: "request_damage_photos",
          step_order: 12,
          prompt_english: "Thank you for the description. Could you please upload photos of the damage? The more photos you provide, the more accurate our estimate will be.",
          description_en: "Request damage photos upload",
          user_interaction: true,
          ai_action: "request_image_upload",
          data_to_collect: ["damage_photos"]
        },
        {
          step_id: "ai_damage_analysis",
          step_order: 13,
          prompt_english: "Thank you for providing the photos. I'm now analyzing them using our AI system to assess the damage and determine the best repair approach. This will just take a moment...",
          description_en: "AI analysis of damage using Gemini 2.5 Flash",
          user_interaction: false,
          ai_action: "gemini_2_5_flash_image_analysis"
        },
        {
          step_id: "present_service_estimate",
          step_order: 14,
          prompt_english: "Based on my analysis of the damage, I recommend {serviceType} service. The estimated cost is {cost} USD. This includes parts, labor, and materials. Would you like me to proceed with scheduling an appointment for this service?",
          description_en: "Present service estimate and get approval",
          user_interaction: true,
          ai_action: "generate_service_estimate",
          data_to_collect: ["service_approval"]
        },
        {
          step_id: "ask_preferred_time",
          step_order: 15,
          prompt_english: "Excellent! Let's schedule your appointment. Do you prefer morning or afternoon?",
          description_en: "Collect preferred appointment time",
          user_interaction: true,
          data_to_collect: ["preferred_time"]
        },
        {
          step_id: "ask_preferred_date",
          step_order: 16,
          prompt_english: "Great! What day works best for you?",
          description_en: "Collect preferred appointment date",
          user_interaction: true,
          data_to_collect: ["preferred_date"]
        },
        {
          step_id: "confirm_appointment",
          step_order: 17,
          prompt_english: "Perfect! I'm confirming your appointment for {date} in the {time}. I'll generate your job card now.",
          description_en: "Confirm appointment and generate job card",
          user_interaction: true,
          data_to_collect: ["appointment_confirmation", "job_card_number"]
        },
        {
          step_id: "final_summary",
          step_order: 18,
          prompt_english: "All set! Your job card number is {jobCardNumber}. We'll send you a confirmation email and text message with all the details. Is there anything else I can help you with today?",
          description_en: "Final confirmation summary",
          user_interaction: true,
          data_to_collect: ["additional_requests"]
        }
      ]
    }
  };
}

/**
 * Validate the generated English flow structure
 */
export function validateEnglishFlow(flow: AgentOutput): { valid: boolean; errors: string[] } {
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
  
  flow.conversation_flow?.steps?.forEach((step, index) => {
    if (!step.prompt_english) {
      errors.push(`Step ${index + 1} is missing English prompt`);
    }
    if (!step.description_en) {
      errors.push(`Step ${index + 1} is missing English description`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Convert English flow to legacy section/intent format for backward compatibility
 */
export function convertEnglishFlowToLegacyFormat(flow: AgentOutput) {
  return {
    sections: [
      {
        id: "english_flow_main",
        name: "SAC Car Service Flow",
        about: flow.agent_name_en,
        intents: flow.conversation_flow.steps
          .filter(step => step.user_interaction)
          .map((step, index) => ({
            id: `english_step_${index}`,
            intent: step.prompt_english,
            question: step.prompt_english,
            isMandatory: true,
            fieldsToExtract: (step.data_to_collect || []).map(field => ({
              name: field,
              type: "string",
              description: `The ${field} provided by the user`,
              example: field === "full_name" ? "John Doe" : 
                      field === "phone_number" ? "+1234567890" :
                      field === "email" ? "john@example.com" :
                      field === "vehicle_brand" ? "Toyota" :
                      field === "vehicle_model" ? "Camry" :
                      field === "vehicle_year" ? "2020" :
                      "Example value",
              validation: `${field} must be provided`
            })),
            dataCaptured: (step.data_to_collect || []).join(", ")
          })),
        order: 0
      }
    ]
  };
}

/**
 * Get the complete SAC Car Service flow as JSON
 */
export function getSACCarServiceFlow(): AgentOutput {
  return generateEnglishServiceAgentFlow({
    name: "SAC Car Service Assistant",
    description: "Automobile repair and estimation flow with appointment booking"
  });
}
