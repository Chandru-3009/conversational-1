/**
 * Example: How to use the English Service Agent Flow Generator
 * 
 * This file demonstrates how to generate a complete English conversational flow
 * for SAC Car Service without any user input.
 */

import { 
  generateEnglishServiceAgentFlow, 
  validateEnglishFlow, 
  convertEnglishFlowToLegacyFormat,
  getSACCarServiceFlow 
} from '@/lib/generateEnglishServiceAgentFlow';

/**
 * Example 1: Basic usage - Auto-generate SAC Car Service flow
 */
export function exampleSACCarServiceFlow() {
  // No user input needed - automatically generates complete flow
  const englishFlow = getSACCarServiceFlow();
  
  console.log('Generated SAC Car Service Flow:', JSON.stringify(englishFlow, null, 2));
  
  // Validate the flow
  const validation = validateEnglishFlow(englishFlow);
  console.log('Validation result:', validation);
  
  return englishFlow;
}

/**
 * Example 2: Custom English service flow generation
 */
export function exampleCustomEnglishFlow() {
  const input = {
    name: "Custom Auto Service",
    description: "Custom automobile service flow"
  };

  const englishFlow = generateEnglishServiceAgentFlow(input);
  
  console.log('Custom English Flow:', JSON.stringify(englishFlow, null, 2));
  
  return englishFlow;
}

/**
 * Example 3: Convert to legacy format for UI compatibility
 */
export function exampleLegacyConversion() {
  const englishFlow = getSACCarServiceFlow();
  
  // Convert to legacy section/intent format
  const legacyFormat = convertEnglishFlowToLegacyFormat(englishFlow);
  
  console.log('Legacy format:', JSON.stringify(legacyFormat, null, 2));
  
  return legacyFormat;
}

/**
 * Example 4: Integration with existing auto-generation service
 */
export function exampleIntegration() {
  // This shows how the English flow integrates with the existing system
  
  // Generate the English flow
  const englishFlow = getSACCarServiceFlow();
  
  // Convert to legacy format for UI
  const legacyFormat = convertEnglishFlowToLegacyFormat(englishFlow);
  
  console.log('Integration ready:', {
    englishFlow,
    legacyFormat,
    totalSteps: englishFlow.conversation_flow.steps.length,
    userInteractionSteps: englishFlow.conversation_flow.steps.filter(s => s.user_interaction).length,
    aiActionSteps: englishFlow.conversation_flow.steps.filter(s => s.ai_action).length
  });
  
  return { englishFlow, legacyFormat };
}

// Export examples for easy testing
export const examples = {
  sacCarServiceFlow: exampleSACCarServiceFlow,
  customEnglishFlow: exampleCustomEnglishFlow,
  legacyConversion: exampleLegacyConversion,
  integration: exampleIntegration
};

// Auto-run example if this file is executed directly
if (typeof window === 'undefined') {
  console.log('🚗 SAC Car Service Flow Generator Examples');
  console.log('==========================================');
  
  // Run examples
  examples.sacCarServiceFlow();
  examples.legacyConversion();
  examples.integration();
}
