/**
 * Auto-Generation Service
 * 
 * This service handles the integration between the auto-generation utility
 * and the existing API service for creating agents with auto-generated content.
 */

import { generateArabicServiceAgentFlow, convertArabicFlowToLegacyFormat } from '@/lib/generateArabicServiceAgentFlow';
import { apiService } from './api';
import { Section, Intent } from '@/types';
import { validateAgentCreation } from '@/utils/validateAgentCreation';

export interface AutoGenerationResult {
  agent: any;
  sections: Section[];
  intents: Intent[];
  arabicFlow?: any; // New Arabic flow structure
}

/**
 * Create an agent with auto-generated Arabic conversational flow
 * This function should be called from the app context, not directly
 */
export async function createAgentWithAutoGeneration(
  agentName: string,
  agentGoal: string,
  createAgentFunction: (agentData: any) => Promise<any>,
  loadAgentFunction?: (agentId: string) => Promise<void>,
  additionalAgentData?: {
    mode?: string[];
    tone?: string;
    personality?: string;
    gender?: string;
  }
): Promise<AutoGenerationResult> {
  
  try {
    // Step 0: Validate agent creation
    console.log('🔍 Validating agent creation for:', agentName, agentGoal);
    const validation = validateAgentCreation(agentName, agentGoal);
    
    if (!validation.valid) {
      console.error('❌ Agent creation validation failed:', validation.reason);
      throw new Error(validation.reason);
    }
    
    console.log('✅ Agent creation validation passed');
    
    // Step 1: Generate the Arabic conversational flow
    console.log('🤖 Generating Arabic service agent flow for:', agentName, agentGoal);
    const arabicFlow = generateArabicServiceAgentFlow({
      name: agentName,
      description: agentGoal
    });
    
    console.log('✅ Arabic flow generated:', arabicFlow);
    
    // Step 2: Convert Arabic flow to legacy format for backward compatibility
    const legacyStructure = convertArabicFlowToLegacyFormat(arabicFlow);
    console.log('✅ Legacy structure converted:', legacyStructure);
    
    // Step 3: Create the basic agent first using the app context
    console.log('📝 Creating basic agent...');
    const agent = await createAgentFunction({
      name: agentName,
      about: agentGoal,
      mode: additionalAgentData?.mode || ['text', 'audio'],
      tone: additionalAgentData?.tone || 'friendly and professional',
      personality: additionalAgentData?.personality || 'helpful and knowledgeable',
      gender: additionalAgentData?.gender || 'female'
    });
    console.log('✅ Agent created:', agent.id);
    
    // Step 4: Create sections and intents from legacy structure
    const createdSections: Section[] = [];
    const createdIntents: Intent[] = [];
    
    for (const generatedSection of legacyStructure.sections) {
      console.log('📂 Creating section:', generatedSection.name);
      
      // Create the section
      const sectionResponse = await apiService.createSection(agent.id, {
        name: generatedSection.name,
        about: generatedSection.about
      });
      
      const section = sectionResponse.data!;
      createdSections.push({
        id: section.id,
        name: section.name,
        about: section.about,
        intents: [],
        order: section.order
      });
      
      // Create intents for this section
      for (const generatedIntent of generatedSection.intents) {
        console.log('🎯 Creating intent:', generatedIntent.intent);
        
        const intentResponse = await apiService.createIntent(agent.id, section.id, {
          intent: generatedIntent.intent,
          fieldsToExtract: generatedIntent.fieldsToExtract,
          isMandatory: generatedIntent.isMandatory
        });
        
        const intent = intentResponse.data!;
        createdIntents.push({
          id: intent.id,
          intent: intent.intent,
          isMandatory: intent.isMandatory,
          fieldsToExtract: intent.fieldsToExtract,
          order: intent.order
        });
        
        // Add intent to section
        const sectionIndex = createdSections.findIndex(s => s.id === section.id);
        if (sectionIndex !== -1) {
          createdSections[sectionIndex].intents.push({
            id: intent.id,
            intent: intent.intent,
            isMandatory: intent.isMandatory,
            fieldsToExtract: intent.fieldsToExtract,
            order: intent.order
          });
        }
      }
    }
    
    console.log('🎉 Auto-generation completed successfully!');
    console.log(`Created ${createdSections.length} sections and ${createdIntents.length} intents`);
    
    // Step 4: Reload the agent to get the complete structure with sections and intents
    if (loadAgentFunction && agent.id) {
      console.log('🔄 Reloading agent with complete structure...');
      try {
        await loadAgentFunction(agent.id);
        console.log('✅ Agent reloaded successfully with sections and intents');
      } catch (error) {
        console.error('❌ Failed to reload agent:', error);
        // Don't throw here, the agent was created successfully
      }
    }
    
    return {
      agent,
      sections: createdSections,
      intents: createdIntents,
      arabicFlow: arabicFlow
    };
    
  } catch (error) {
    console.error('❌ Auto-generation failed:', error);
    
    // If it's a validation error, pass it through without wrapping
    if (error instanceof Error && error.message.includes('Failed to create agent:')) {
      throw error;
    }
    // console.log(`--------------------------------------> ${error instanceof Error ? error.message : 'Unknown error'}`);
    throw new Error(`${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate if auto-generation is suitable for the given agent name and goal
 */
export function shouldAutoGenerate(agentName: string, agentGoal: string): boolean {
  const combined = `${agentName.toLowerCase()} ${agentGoal.toLowerCase()}`;
  
  // Check if the content suggests a structured coaching/consultation type agent
  const coachingKeywords = [
    'coach', 'consultant', 'advisor', 'guide', 'mentor', 'trainer',
    'nutrition', 'fitness', 'health', 'wellness', 'therapy', 'counseling',
    'business', 'career', 'education', 'learning', 'training',
    'assistant', 'coding', 'programming', 'development', 'technical', 'software'
  ];
  
  return coachingKeywords.some(keyword => combined.includes(keyword));
}

/**
 * Get a preview of what would be auto-generated (Arabic flow)
 */
export async function previewAutoGeneration(agentName: string, agentGoal: string) {
  try {
    const arabicFlow = generateArabicServiceAgentFlow({
      name: agentName,
      description: agentGoal
    });
    
    const legacyStructure = convertArabicFlowToLegacyFormat(arabicFlow);
    
    return {
      arabicFlow: arabicFlow,
      sections: legacyStructure.sections.map(section => ({
        name: section.name,
        about: section.about,
        intentCount: section.intents.length,
        intents: section.intents.map(intent => ({
          question: intent.intent,
          fieldCount: intent.fieldsToExtract.length,
          isMandatory: intent.isMandatory
        }))
      })),
      totalSections: legacyStructure.sections.length,
      totalIntents: legacyStructure.sections.reduce((sum, section) => sum + section.intents.length, 0),
      flowSteps: arabicFlow.conversation_flow.steps.length,
      preSteps: arabicFlow.pre_conversation_steps.length
    };
  } catch (error) {
    console.error('Failed to preview auto-generation:', error);
    throw error;
  }
}
