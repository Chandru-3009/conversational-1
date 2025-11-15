/**
 * Example: How to use the Basic Info Intents Generator
 * 
 * This file demonstrates how to generate separate intents for collecting
 * basic user information one piece at a time.
 */

import { 
  generateBasicInfoIntents, 
  validateBasicInfoFlow, 
  convertBasicInfoFlowToLegacyFormat,
  getBasicInfoCollectionFlow 
} from '@/lib/generateBasicInfoIntents';

/**
 * Example 1: Auto-generate basic info collection flow
 */
export function exampleBasicInfoFlow() {
  // Automatically generates 5 separate intents for basic info
  const basicInfoFlow = getBasicInfoCollectionFlow();
  
  console.log('Generated Basic Info Flow:', JSON.stringify(basicInfoFlow, null, 2));
  
  // Validate the flow
  const validation = validateBasicInfoFlow(basicInfoFlow);
  console.log('Validation result:', validation);
  
  return basicInfoFlow;
}

/**
 * Example 2: Custom basic info flow generation
 */
export function exampleCustomBasicInfoFlow() {
  const input = {
    name: "Custom Service - Basic Info",
    description: "Custom basic information collection"
  };

  const basicInfoFlow = generateBasicInfoIntents(input);
  
  console.log('Custom Basic Info Flow:', JSON.stringify(basicInfoFlow, null, 2));
  
  return basicInfoFlow;
}

/**
 * Example 3: Convert to legacy format for UI compatibility
 */
export function exampleLegacyConversion() {
  const basicInfoFlow = getBasicInfoCollectionFlow();
  
  // Convert to legacy section/intent format
  const legacyFormat = convertBasicInfoFlowToLegacyFormat(basicInfoFlow);
  
  console.log('Legacy format:', JSON.stringify(legacyFormat, null, 2));
  console.log('Total intents created:', legacyFormat.sections[0].intents.length);
  
  return legacyFormat;
}

/**
 * Example 4: Show the step-by-step conversation
 */
export function exampleConversationSteps() {
  const basicInfoFlow = getBasicInfoCollectionFlow();
  
  console.log('📋 Basic Info Collection - Step by Step:');
  console.log('==========================================\n');
  
  basicInfoFlow.conversation_flow.steps.forEach((step, index) => {
    console.log(`Step ${step.step_order}: ${step.step_id}`);
    console.log(`Question: "${step.prompt_english}"`);
    console.log(`Collects: ${step.data_to_collect?.join(', ')}`);
    console.log('---');
  });
  
  return basicInfoFlow;
}

/**
 * Example 5: Integration with existing system
 */
export function exampleIntegration() {
  // Generate the basic info flow
  const basicInfoFlow = getBasicInfoCollectionFlow();
  
  // Convert to legacy format for UI
  const legacyFormat = convertBasicInfoFlowToLegacyFormat(basicInfoFlow);
  
  console.log('Integration ready:', {
    basicInfoFlow,
    legacyFormat,
    totalSteps: basicInfoFlow.conversation_flow.steps.length,
    dataPoints: basicInfoFlow.conversation_flow.steps.reduce(
      (acc, step) => acc + (step.data_to_collect?.length || 0), 
      0
    )
  });
  
  return { basicInfoFlow, legacyFormat };
}

// Export examples for easy testing
export const examples = {
  basicInfoFlow: exampleBasicInfoFlow,
  customBasicInfoFlow: exampleCustomBasicInfoFlow,
  legacyConversion: exampleLegacyConversion,
  conversationSteps: exampleConversationSteps,
  integration: exampleIntegration
};

// Auto-run example if this file is executed directly
if (typeof window === 'undefined') {
  console.log('📋 Basic Info Intents Generator Examples');
  console.log('=========================================');
  
  // Run examples
  examples.basicInfoFlow();
  examples.conversationSteps();
  examples.legacyConversion();
}
