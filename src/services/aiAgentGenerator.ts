import { autoGenerateAgentStructure } from '@/lib/autoGenerateAgentStructure';
import { generateArabicServiceAgentFlow, convertArabicFlowToLegacyFormat } from '@/lib/generateArabicServiceAgentFlow';
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { FieldToExtract } from '@/types';

export interface AIGeneratedIntent {
  intent_name?: string;
  intent_question?: string;
  intent?: string;
  fields_to_extract?: Array<string | FieldToExtract>;
  fieldsToExtract?: FieldToExtract[];
  isMandatory?: boolean;
}

export interface AIGeneratedSection {
  section_name?: string;
  name?: string;
  section_intro?: string;
  about?: string;
  intents: AIGeneratedIntent[];
}

export interface AIGeneratorResponse {
  agent_type?: string;
  sections: AIGeneratedSection[];
}

export interface GeneratedSectionNormalized {
  name: string;
  about: string;
  intents: {
    intent: string;
    fieldsToExtract: FieldToExtract[];
    isMandatory: boolean;
  }[];
}

function normalizeFieldsToExtract(fields: Array<string | FieldToExtract> | undefined): FieldToExtract[] {
  if (!fields || !Array.isArray(fields)) return [];
  return fields.map((f) => {
    if (typeof f === 'string') {
      const name = f.trim();
      return {
        name,
        type: 'string',
        description: `The ${name} provided by the user`,
        example: name === 'name' ? 'John Doe' : name === 'age' ? '25' : name === 'email' ? 'john.doe@example.com' : 'Example value',
        validation: `${name} must be provided.`
      } as FieldToExtract;
    }
    return {
      name: f.name,
      type: f.type || 'string',
      description: f.description || `The ${f.name} provided by the user`,
      example: f.example || 'example_value',
      validation: f.validation || `${f.name} must be provided.`
    } as FieldToExtract;
  });
}

function normalizeAIResponse(ai: AIGeneratorResponse): GeneratedSectionNormalized[] {
  if (!ai || !Array.isArray(ai.sections)) return [];
  return ai.sections.map((sec) => {
    const name = sec.section_name || sec.name || 'Section';
    const about = sec.section_intro || sec.about || '';
    const intents = (sec.intents || []).map((it) => {
      const question = it.intent_question || it.intent_name || it.intent || '';
      const fields = normalizeFieldsToExtract(it.fields_to_extract || it.fieldsToExtract);
      const isMandatory = typeof it.isMandatory === 'boolean' ? it.isMandatory : true;
      return {
        intent: question,
        fieldsToExtract: fields,
        isMandatory
      };
    });
    return { name, about, intents };
  });
}

export async function generateAgentStructure(agentName: string, agentDescription: string): Promise<{ sections: GeneratedSectionNormalized[] }> {
  try {
    // For automotive service agents, use the new Arabic flow
    if (isAutomotiveServiceAgent(agentName, agentDescription)) {
      console.log('🚗 Detected automotive service agent, using Arabic flow generator');
      const arabicFlow = generateArabicServiceAgentFlow({
        name: agentName,
        description: agentDescription
      });
      
      const legacyStructure = convertArabicFlowToLegacyFormat(arabicFlow);
      console.log('✅ Arabic flow converted to legacy format:', legacyStructure);
      
      // Convert legacy structure to normalized format
      const normalizedSections = legacyStructure.sections.map(section => ({
        name: section.name,
        about: section.about,
        intents: section.intents.map(intent => ({
          intent: intent.intent,
          fieldsToExtract: intent.fieldsToExtract,
          isMandatory: intent.isMandatory
        }))
      }));
      
      return { sections: normalizedSections };
    }
    
    // For other agents, use the existing AI generation with fallback
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (!apiKey) {
      console.warn('VITE_GEMINI_API_KEY is not set, falling back to local generator');
      throw new Error('VITE_GEMINI_API_KEY is not set');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
    You are an expert AI system that creates a fully functional agent based on a user-provided goal. 
    
    Your task is to analyze the following details and automatically generate:
    1. The most appropriate agent type specific to the goal.
    2. A complete set of sections required for the agent to fulfill the goal.
    3. For each section, generate:
       - A concise, clear section introduction.
       - Relevant intents representing questions the AI itself would ask the user to achieve the goal.
       - Fields to extract for each intent, including examples and validation hints.
    
    User Input:
    
    Agent Name: ${agentName}
    Agent Goal/Description: ${agentDescription}
    
    Output strictly in JSON format using this structure:
    
    {
      "agent_type": "<string: the inferred agent type>",
      "sections": [
        {
          "section_name": "<string: descriptive section title>",
          "section_intro": "<string: brief summary of the section's purpose>",
          "intents": [
            {
              "intent_name": "<string: descriptive intent name>",
              "intent_question": "<string: question the AI will ask the user to gather information>",
              "fields_to_extract": ["<string: field1>", "<string: field2>", ...]
            }
          ]
        }
      ]
    }
    
    Guidelines:
    - Ensure all sections and intents are logically consistent and tailored to the agent's goal.
    - Use meaningful, descriptive, and goal-focused names for sections and intents.
    - Include only relevant fields for extraction; do not invent unnecessary data.
    - Each 'intent_question' must be phrased as a question the AI actively asks the user to achieve the goal.
    - Strictly follow JSON format; do not include commentary or text outside the JSON.
    `;

    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
    const data = JSON.parse(cleaned) as AIGeneratorResponse;
    console.log('------------------>Gemini AI generation successful:', data);
    const sections = normalizeAIResponse(data);
    return { sections };
  } catch (error) {
    console.error('---->Fallback-Gemini AI generation failed:', error);
    const fallback = await autoGenerateAgentStructure(agentName, agentDescription);
    return { sections: fallback.sections } as { sections: GeneratedSectionNormalized[] };
  }
}

/**
 * Check if the agent is an automotive service agent
 */
function isAutomotiveServiceAgent(agentName: string, agentDescription: string): boolean {
  const combined = `${agentName.toLowerCase()} ${agentDescription.toLowerCase()}`;
  
  const automotiveKeywords = [
    'car', 'auto', 'vehicle', 'automotive', 'service', 'repair', 'maintenance',
    'collision', 'dent', 'body', 'paint', 'mechanic', 'garage', 'workshop',
    'insurance', 'accident', 'damage', 'estimate', 'quote', 'booking'
  ];
  
  return automotiveKeywords.some(keyword => combined.includes(keyword));
}


