/**
 * SAC Car Service Intents Generator
 * 
 * This module generates the exact conversational intents for SAC Car Service
 * based on the specific data collection requirements.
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
  ai_action?: string;
  field_type?: "text" | "select" | "optional" | "file_upload";
  options?: string[];
}

/**
 * Generate SAC Car Service intents with exact data collection requirements
 */
export function generateSACServiceIntents(input: AgentInput): AgentOutput {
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
          prompt_english: "Hi! Welcome to SAC Car Service. I'm here to help you with your vehicle service needs. Let's get started!",
          description_en: "Welcome greeting",
          user_interaction: true
        },
        {
          step_id: "collect_name",
          step_order: 2,
          prompt_english: "May I have your full name please?",
          description_en: "Collect customer name",
          user_interaction: true,
          data_to_collect: ["name"],
          field_type: "text"
        },
        {
          step_id: "collect_email",
          step_order: 3,
          prompt_english: "Thank you! What's your email address?",
          description_en: "Collect customer email",
          user_interaction: true,
          data_to_collect: ["email"],
          field_type: "text"
        },
        {
          step_id: "collect_phone_number",
          step_order: 4,
          prompt_english: "And what's your phone number?",
          description_en: "Collect customer phone number",
          user_interaction: true,
          data_to_collect: ["phone_number"],
          field_type: "text"
        },
        {
          step_id: "collect_preferred_location",
          step_order: 5,
          prompt_english: "Which SAC Car Service location would you prefer? Please choose from Riyadh, Jeddah, or Dammam.",
          description_en: "Collect preferred service location (must select from options)",
          user_interaction: true,
          data_to_collect: ["preferred_location"],
          field_type: "select",
          options: ["Riyadh", "Jeddah", "Dammam"]
        },
        {
          step_id: "collect_car_model",
          step_order: 6,
          prompt_english: "Perfect! Now, what's your car model? For example, Toyota Camry, Honda Accord, etc.",
          description_en: "Collect car model",
          user_interaction: true,
          data_to_collect: ["car_model"],
          field_type: "text"
        },
        {
          step_id: "collect_chassis_number",
          step_order: 7,
          prompt_english: "Do you have your chassis number? If yes, please provide it. If not, you can skip this step.",
          description_en: "Collect chassis number (optional)",
          user_interaction: true,
          data_to_collect: ["chassis_number"],
          field_type: "optional"
        },
        {
          step_id: "describe_problem",
          step_order: 8,
          prompt_english: "Please describe the problem with your vehicle. What issue are you experiencing?",
          description_en: "Collect problem description",
          user_interaction: true,
          data_to_collect: ["problem_description"],
          field_type: "text"
        },
        {
          step_id: "upload_photo",
          step_order: 9,
          prompt_english: "Thank you for the description. Now, please upload photos of the damaged or problematic area. This will help us provide an accurate estimate.",
          description_en: "Request photo upload",
          user_interaction: true,
          data_to_collect: ["photo_upload"],
          field_type: "file_upload",
          ai_action: "request_image_upload"
        },
        {
          step_id: "ai_cost_analysis",
          step_order: 10,
          prompt_english: "Thank you for the photos. I'm now analyzing the damage using our AI system and comparing it with our cost model data to provide you with an accurate estimate. This will just take a moment...",
          description_en: "AI analyzes photo and problem using cost model data",
          user_interaction: false,
          ai_action: "ai_analysis_with_cost_model"
        },
        {
          step_id: "present_cost_estimation",
          step_order: 11,
          prompt_english: "Based on my analysis, the estimated cost for your service is {estimated_cost} SAR. The recommended service type is {service_type}. Would you like to proceed with scheduling an appointment?",
          description_en: "Present AI-generated cost estimation and service type",
          user_interaction: true,
          data_to_collect: ["cost_estimation", "service_type", "customer_approval"],
          ai_action: "generate_cost_estimation"
        },
        {
          step_id: "schedule_appointment",
          step_order: 12,
          prompt_english: "Excellent! Let me check our availability and schedule your appointment. Based on our availability data, I have the following time slots available. Which one works best for you?",
          description_en: "Schedule appointment based on availability data",
          user_interaction: true,
          data_to_collect: ["appointment_date", "appointment_time"],
          ai_action: "check_availability_data"
        },
        {
          step_id: "generate_job_card",
          step_order: 13,
          prompt_english: "Perfect! I'm generating your job card now. Your appointment is confirmed for {appointment_date} at {appointment_time} at our {preferred_location} location.",
          description_en: "Generate job card with all collected information",
          user_interaction: true,
          data_to_collect: ["job_card_number"],
          ai_action: "generate_job_card"
        },
        {
          step_id: "final_confirmation",
          step_order: 14,
          prompt_english: "All set! Your job card number is {job_card_number}. We've sent a confirmation to your email at {email} and will send you a reminder via SMS to {phone_number}. Is there anything else I can help you with?",
          description_en: "Final confirmation with job card details",
          user_interaction: true,
          data_to_collect: ["additional_requests"]
        }
      ]
    }
  };
}

/**
 * Validate the generated SAC service flow
 */
export function validateSACServiceFlow(flow: AgentOutput): { valid: boolean; errors: string[] } {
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
  
  // Validate required data collection steps
  const requiredDataFields = [
    "name", "email", "phone_number", "preferred_location", 
    "car_model", "problem_description", "photo_upload",
    "cost_estimation", "service_type", "job_card_number"
  ];
  
  const collectedFields = new Set<string>();
  flow.conversation_flow?.steps?.forEach(step => {
    step.data_to_collect?.forEach(field => collectedFields.add(field));
  });
  
  requiredDataFields.forEach(field => {
    if (!collectedFields.has(field)) {
      errors.push(`Required field '${field}' is not being collected`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Convert SAC service flow to legacy section/intent format
 */
export function convertSACServiceFlowToLegacyFormat(flow: AgentOutput) {
  return {
    sections: [
      {
        id: "sac_service_flow",
        name: "SAC Car Service Complete Flow",
        about: "Complete service booking flow with AI cost estimation",
        intents: flow.conversation_flow.steps
          .filter(step => step.user_interaction)
          .map((step, index) => ({
            id: `sac_step_${index}`,
            intent: step.prompt_english,
            question: step.prompt_english,
            isMandatory: step.field_type !== "optional",
            fieldsToExtract: (step.data_to_collect || []).map(field => ({
              name: field,
              type: step.field_type === "select" ? "enum" : 
                    step.field_type === "file_upload" ? "file" : "string",
              description: `The ${field.replace(/_/g, ' ')} provided by the user`,
              example: field === "name" ? "John Doe" : 
                      field === "email" ? "john@example.com" :
                      field === "phone_number" ? "+966501234567" :
                      field === "preferred_location" ? "Riyadh" :
                      field === "car_model" ? "Toyota Camry" :
                      field === "chassis_number" ? "ABC123XYZ" :
                      field === "problem_description" ? "Front bumper damage" :
                      field === "cost_estimation" ? "1500 SAR" :
                      field === "service_type" ? "Body Repair" :
                      "Example value",
              validation: step.field_type === "optional" ? 
                         `${field} is optional` : 
                         `${field} must be provided`,
              options: step.options || undefined
            })),
            dataCaptured: (step.data_to_collect || []).join(", "),
            fieldType: step.field_type,
            options: step.options
          })),
        order: 0
      }
    ]
  };
}

/**
 * Get the complete SAC Car Service flow
 */
export function getSACCarServiceFlow(): AgentOutput {
  return generateSACServiceIntents({
    name: "SAC Car Service Assistant",
    description: "Complete car service booking with AI cost estimation"
  });
}

/**
 * Get data collection summary
 */
export function getDataCollectionSummary(): {
  required: string[];
  optional: string[];
  aiGenerated: string[];
  userInput: string[];
  systemGenerated: string[];
} {
  return {
    required: [
      "name",
      "email",
      "phone_number",
      "preferred_location",
      "car_model",
      "problem_description",
      "photo_upload"
    ],
    optional: [
      "chassis_number"
    ],
    aiGenerated: [
      "cost_estimation",
      "service_type"
    ],
    userInput: [
      "name",
      "email",
      "phone_number",
      "preferred_location",
      "car_model",
      "chassis_number",
      "problem_description",
      "photo_upload",
      "appointment_date",
      "appointment_time"
    ],
    systemGenerated: [
      "job_card_number",
      "cost_estimation",
      "service_type"
    ]
  };
}
