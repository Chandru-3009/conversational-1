/**
 * Example: How to use the new Arabic Service Agent Flow Generator
 * 
 * This file demonstrates how to replace the old multi-section/intent generation
 * with the new unified Arabic conversational flow.
 */

import { generateArabicServiceAgentFlow, validateArabicFlow, convertArabicFlowToLegacyFormat } from '@/lib/generateArabicServiceAgentFlow';

/**
 * Example 1: Basic usage of the Arabic flow generator
 */
export function exampleBasicUsage() {
  const input = {
    name: "Auto Service Agent",
    description: "Help customers book automotive repair services and get damage estimates"
  };

  // Generate the Arabic flow
  const arabicFlow = generateArabicServiceAgentFlow(input);
  
  console.log('Generated Arabic Flow:', JSON.stringify(arabicFlow, null, 2));
  
  // Validate the flow
  const validation = validateArabicFlow(arabicFlow);
  console.log('Validation result:', validation);
  
  return arabicFlow;
}

/**
 * Example 2: Convert to legacy format for backward compatibility
 */
export function exampleLegacyConversion() {
  const arabicFlow = exampleBasicUsage();
  
  // Convert to legacy section/intent format
  const legacyFormat = convertArabicFlowToLegacyFormat(arabicFlow);
  
  console.log('Legacy format:', JSON.stringify(legacyFormat, null, 2));
  
  return legacyFormat;
}

/**
 * Example 3: Integration with existing auto-generation service
 * 
 * This shows how the new flow integrates with the existing createAgentWithAutoGeneration function
 */
export function exampleIntegration() {
  // The createAgentWithAutoGeneration function now automatically uses the Arabic flow
  // for automotive service agents. No code changes needed in your existing calls!
  
  // Example call (this will now generate Arabic flow instead of multiple sections)
  const agentData = {
    name: "Car Repair Assistant",
    about: "Automotive service booking and damage assessment"
  };
  
  console.log('When you call createAgentWithAutoGeneration with automotive keywords,');
  console.log('it will automatically use the new Arabic conversational flow!');
  
  return agentData;
}

/**
 * Example 4: Custom Arabic flow for specific use cases
 */
export function exampleCustomFlow() {
  // You can modify the generated flow or create custom flows
  const baseFlow = generateArabicServiceAgentFlow({
    name: "Custom Auto Service",
    description: "Specialized automotive service"
  });
  
  // Add custom steps or modify existing ones
  const customFlow = {
    ...baseFlow,
    conversation_flow: {
      ...baseFlow.conversation_flow,
      steps: [
        ...baseFlow.conversation_flow.steps,
        {
          step_id: "custom_follow_up",
          step_order: 6,
          prompt_arabic: "هل تريد إضافة أي خدمات إضافية؟",
          prompt_english: "Would you like to add any additional services?",
          description_ar: "عرض خدمات إضافية",
          user_interaction: true,
          data_to_collect: ["additional_services"]
        }
      ]
    }
  };
  
  console.log('Custom flow with additional step:', JSON.stringify(customFlow, null, 2));
  
  return customFlow;
}

// Export examples for easy testing
export const examples = {
  basicUsage: exampleBasicUsage,
  legacyConversion: exampleLegacyConversion,
  integration: exampleIntegration,
  customFlow: exampleCustomFlow
};
