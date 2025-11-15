/**
 * Arabic Service Agent Flow Generator
 * 
 * This module generates a single structured Arabic conversational flow for automotive service agents.
 * Replaces the old multi-section/intent generation logic with a unified Arabic flow.
 */

export interface AgentInput {
  name: string;
  description: string;
}

export interface AgentOutput {
  agent_name_ar: string;
  agent_name_en: string;
  primary_language: "arabic";
  pre_conversation_steps: PreStep[];
  conversation_flow: {
    intent: string;
    steps: ConversationStep[];
    ai_model: "gemini-live";
    voice_settings: { language: "ar-SA"; dialect: "gulf" };
  };
}

export interface PreStep {
  step_id: string;
  step_type: "ui_input" | "automated";
  input_method?: "popup_form";
  ai_action?: "database_lookup";
  required: boolean;
}

export interface ConversationStep {
  step_id: string;
  step_order: number;
  condition?: "existing_customer" | "existing_customer_new_vehicle" | "new_customer";
  prompt_arabic: string;
  prompt_english: string;
  description_ar: string;
  user_interaction: boolean;
  ai_action?: "request_image_upload" | "gemini_2_5_flash_image_analysis" | "generate_service_estimate";
  data_to_collect?: string[];
}

/**
 * Generate a unified Arabic conversational flow for automotive service agents
 */
export function generateArabicServiceAgentFlow(input: AgentInput): AgentOutput {
  return {
    agent_name_ar: "وكيل خدمة السيارات",
    agent_name_en: input.name,
    primary_language: "arabic",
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
      intent: "complete_service_booking",
      ai_model: "gemini-live",
      voice_settings: {
        language: "ar-SA",
        dialect: "gulf"
      },
      steps: [
        {
          step_id: "greeting_existing",
          step_order: 1,
          condition: "existing_customer",
          prompt_arabic: "مرحباً بعودتك! هل تواجه مشكلة في نفس السيارة أم في سيارة أخرى؟",
          prompt_english: "Welcome back! Are you having an issue with the same car or another one?",
          description_ar: "الترحيب بالعميل الحالي",
          user_interaction: true
        },
        {
          step_id: "collect_new_vehicle_info",
          step_order: 2,
          condition: "existing_customer_new_vehicle",
          prompt_arabic: "يرجى تزويدي بتفاصيل السيارة الجديدة: الماركة، الموديل، والسنة.",
          prompt_english: "Please provide the new car details: make, model, and year.",
          description_ar: "جمع تفاصيل السيارة الجديدة",
          user_interaction: true,
          data_to_collect: ["make", "model", "year"]
        },
        {
          step_id: "collect_basic_info",
          step_order: 1,
          condition: "new_customer",
          prompt_arabic: "مرحباً! لنبدأ بتسجيل معلوماتك. ما هو اسمك الكامل؟",
          prompt_english: "Hello! Let's start by registering your information. What's your full name?",
          description_ar: "جمع بيانات العميل الجديد",
          user_interaction: true,
          data_to_collect: ["name", "email", "address"]
        },
        {
          step_id: "vehicle_info_new_customer",
          step_order: 2,
          condition: "new_customer",
          prompt_arabic: "ما نوع سيارتك؟ (الماركة، الموديل، والسنة)",
          prompt_english: "What is your car type? (make, model, and year)",
          description_ar: "جمع تفاصيل السيارة للعميل الجديد",
          user_interaction: true,
          data_to_collect: ["make", "model", "year"]
        },
        {
          step_id: "problem_description",
          step_order: 3,
          prompt_arabic: "ما المشكلة في سيارتك؟ يمكنك وصفها أو تحميل صورة للجزء المتضرر.",
          prompt_english: "What's the issue with your car? You can describe it or upload an image of the damaged part.",
          description_ar: "جمع تفاصيل العطل والصور",
          user_interaction: true,
          ai_action: "request_image_upload"
        },
        {
          step_id: "image_analysis",
          step_order: 4,
          prompt_arabic: "جاري تحليل الصورة باستخدام الذكاء الاصطناعي...",
          prompt_english: "Analyzing the image using AI...",
          description_ar: "تحليل الصورة لتقدير الضرر",
          user_interaction: false,
          ai_action: "gemini_2_5_flash_image_analysis"
        },
        {
          step_id: "cost_estimation",
          step_order: 5,
          prompt_arabic: "بناءً على التحليل، نوصي بخدمة {serviceType}، والتكلفة التقديرية هي {cost} ريال. هل ترغب في المتابعة بالحجز؟",
          prompt_english: "Based on analysis, we recommend {serviceType} with an estimated cost of {cost} SAR. Would you like to book?",
          description_ar: "تقدير تكلفة الإصلاح والخدمة المطلوبة",
          user_interaction: true,
          ai_action: "generate_service_estimate",
          data_to_collect: ["serviceType", "cost"]
        }
      ]
    }
  };
}

/**
 * AI Generation Prompt for automated generation
 * Use this prompt with an AI model to generate the Arabic flow automatically
 */
export const ARABIC_AGENT_GENERATION_PROMPT = `
System Instruction:
You are a backend generator for an Arabic automotive service voice agent.
Generate a single structured conversational flow in Arabic (with English translation) for the given agent name and description.

The flow must:

Detect whether the user is an existing or new customer based on phone number (database lookup).

If existing → ask whether the issue is with the same vehicle or another one.

If new → collect personal and vehicle details.

Ask for problem description and request image uploads.

Use Gemini 2.5 Flash to analyze uploaded images.

Estimate repair cost and recommend service type (Collision Repair, Auto Dent Repair, Aluminum Repair, etc.).

Output JSON must strictly follow this schema:

interface AgentOutput {
  agent_name_ar: string;
  agent_name_en: string;
  primary_language: "arabic";
  pre_conversation_steps: PreStep[];
  conversation_flow: {
    intent: string;
    steps: ConversationStep[];
    ai_model: "gemini-live";
    voice_settings: { language: "ar-SA"; dialect: "gulf" };
  };
}

Use clear prompt_arabic, prompt_english, and description_ar for each step.
`;

/**
 * Validate the generated Arabic flow structure
 */
export function validateArabicFlow(flow: AgentOutput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!flow.agent_name_ar || !flow.agent_name_en) {
    errors.push("Agent names in both Arabic and English are required");
  }
  
  if (flow.primary_language !== "arabic") {
    errors.push("Primary language must be 'arabic'");
  }
  
  if (!flow.conversation_flow?.steps || flow.conversation_flow.steps.length === 0) {
    errors.push("At least one conversation step is required");
  }
  
  flow.conversation_flow?.steps?.forEach((step, index) => {
    if (!step.prompt_arabic || !step.prompt_english) {
      errors.push(`Step ${index + 1} is missing Arabic or English prompts`);
    }
    if (!step.description_ar) {
      errors.push(`Step ${index + 1} is missing Arabic description`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Convert Arabic flow to legacy section/intent format for backward compatibility
 * This allows the new flow to work with existing UI components temporarily
 */
export function convertArabicFlowToLegacyFormat(flow: AgentOutput) {
  return {
    sections: [
      {
        id: "arabic_flow_main",
        name: "Arabic Service Flow",
        about: flow.agent_name_ar,
        intents: flow.conversation_flow.steps
          .filter(step => step.user_interaction)
          .map((step, index) => ({
            id: `arabic_step_${index}`,
            intent: step.prompt_arabic,
            question: step.prompt_arabic,
            isMandatory: true,
            fieldsToExtract: (step.data_to_collect || []).map(field => ({
              name: field,
              type: "string",
              description: `The ${field} provided by the user`,
              example: field === "make" ? "Toyota" : field === "model" ? "Camry" : "Example value",
              validation: `${field} must be provided`
            })),
            dataCaptured: (step.data_to_collect || []).join(", ")
          })),
        order: 0
      }
    ]
  };
}
