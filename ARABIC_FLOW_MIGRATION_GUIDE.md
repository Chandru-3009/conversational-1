# Arabic Flow Migration Guide

## Overview

This guide explains how the agent generation logic has been refactored from multiple sections/intents to a single structured Arabic conversational flow for automotive service agents.

## What Changed

### Before (Old Logic)
- Generated multiple sections with multiple intents
- English-only prompts
- Complex multi-step conversation management
- Separate handling for each section/intent

### After (New Logic)
- Single unified Arabic conversational flow
- Bilingual prompts (Arabic + English)
- Structured conversation steps with conditions
- Integrated AI actions (image analysis, cost estimation)

## Key Components

### 1. New Generator Function
```typescript
import { generateArabicServiceAgentFlow } from '@/lib/generateArabicServiceAgentFlow';

const arabicFlow = generateArabicServiceAgentFlow({
  name: "Auto Service Agent",
  description: "Automotive repair and service booking"
});
```

### 2. Flow Structure
```typescript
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
```

### 3. Conversation Steps
Each step includes:
- Arabic and English prompts
- User interaction flags
- AI actions (image analysis, cost estimation)
- Data collection requirements
- Conditional logic (existing vs new customers)

## Migration Steps

### Step 1: Update Auto-Generation Service
The `createAgentWithAutoGeneration` function now automatically detects automotive service agents and uses the Arabic flow.

### Step 2: Update AI Generator
The `generateAgentStructure` function includes automotive service detection and routes to the Arabic flow generator.

### Step 3: Backward Compatibility
The new system includes a `convertArabicFlowToLegacyFormat` function that converts the Arabic flow back to the old section/intent format for existing UI components.

## Usage Examples

### Basic Usage
```typescript
// Generate Arabic flow
const flow = generateArabicServiceAgentFlow({
  name: "Car Repair Assistant",
  description: "Automotive service booking"
});

// Validate the flow
const validation = validateArabicFlow(flow);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
}

// Convert to legacy format if needed
const legacyFormat = convertArabicFlowToLegacyFormat(flow);
```

### Integration with Existing Code
```typescript
// Your existing code doesn't need to change!
const result = await createAgentWithAutoGeneration(
  "Auto Service Agent",
  "Automotive repair and maintenance",
  createAgentFunction,
  loadAgentFunction
);

// The result now includes both legacy format and Arabic flow
console.log('Legacy sections:', result.sections);
console.log('Arabic flow:', result.arabicFlow);
```

## Key Features

### 1. Customer Detection
- Automatic phone number lookup
- Existing vs new customer routing
- Vehicle information collection

### 2. Image Analysis
- Integrated Gemini 2.5 Flash for image analysis
- Damage assessment and cost estimation
- Service type recommendations

### 3. Bilingual Support
- Arabic prompts for user interaction
- English translations for development
- Gulf dialect support

### 4. Conditional Logic
- Different flows for existing vs new customers
- Vehicle-specific information collection
- Service-specific data gathering

## AI Generation Prompt

For automated generation, use this prompt with an AI model:

```typescript
import { ARABIC_AGENT_GENERATION_PROMPT } from '@/lib/generateArabicServiceAgentFlow';

// Use this prompt with your AI model to generate Arabic flows
const prompt = ARABIC_AGENT_GENERATION_PROMPT;
```

## Validation

Always validate generated flows:
```typescript
const validation = validateArabicFlow(flow);
if (!validation.valid) {
  console.error('Flow validation failed:', validation.errors);
}
```

## Backward Compatibility

The new system maintains backward compatibility by:
1. Converting Arabic flows to legacy section/intent format
2. Maintaining existing API interfaces
3. Supporting existing UI components

## Testing

Run the examples to test the new system:
```typescript
import { examples } from '@/examples/arabicFlowExample';

// Test basic usage
examples.basicUsage();

// Test legacy conversion
examples.legacyConversion();

// Test custom flows
examples.customFlow();
```

## Deprecated Functions

The following functions are now deprecated:
- `autoGenerateAgentStructure` - Use `generateArabicServiceAgentFlow` instead
- `generateSectionsAndIntents` - Replaced by Arabic flow
- `generateQuestionList` - Integrated into conversation steps

## Future Enhancements

1. Support for additional languages
2. More sophisticated AI actions
3. Enhanced image analysis capabilities
4. Integration with external APIs
5. Real-time cost estimation

## Troubleshooting

### Common Issues

1. **Validation Errors**: Ensure all required fields are present in the flow
2. **Legacy Conversion Issues**: Check that all steps have proper data collection fields
3. **AI Generation Failures**: Verify API keys and fallback to local generation

### Debug Mode

Enable debug logging to see the generation process:
```typescript
console.log('Generated Arabic Flow:', arabicFlow);
console.log('Legacy conversion:', legacyFormat);
```

## Support

For questions or issues with the migration:
1. Check the examples in `src/examples/arabicFlowExample.ts`
2. Review the validation errors
3. Test with the provided examples
4. Check the console logs for detailed generation information
