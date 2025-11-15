# Basic Info Intents Generator - SAC Car Service

## Overview

This implementation generates **separate conversational intents** for collecting basic user information in SAC Car Service flow. Instead of asking all information in a single question, each piece of information is collected **one at a time** for better user experience.

## Key Principle: One Question at a Time

### ❌ **Before (Single Intent)**
```
"What's your full name, phone number, email address, preferred location, 
and how would you like us to contact you?"
```
**Problem:** Too much information requested at once, overwhelming for users.

### ✅ **After (Separate Intents)**
```
Step 1: "May I have your full name please?"
Step 2: "What's the best phone number to reach you at?"
Step 3: "Could you please provide your email address?"
Step 4: "Which SAC Car Service location would be convenient?"
Step 5: "How would you prefer us to contact you?"
```
**Benefit:** Simple, clear, one piece of information at a time.

## Generated Flow Structure

### **Complete 5-Step Basic Info Collection**

#### **Step 1: Ask Full Name**
```json
{
  "step_id": "ask_full_name",
  "step_order": 1,
  "prompt_english": "Hi! Welcome to SAC Car Service. To get started, may I have your full name please?",
  "description_en": "Collect customer's full name",
  "user_interaction": true,
  "data_to_collect": ["full_name"]
}
```

#### **Step 2: Ask Phone Number**
```json
{
  "step_id": "ask_phone_number",
  "step_order": 2,
  "prompt_english": "Thank you! And what's the best phone number to reach you at?",
  "description_en": "Collect customer's phone number",
  "user_interaction": true,
  "data_to_collect": ["phone_number"]
}
```

#### **Step 3: Ask Email**
```json
{
  "step_id": "ask_email",
  "step_order": 3,
  "prompt_english": "Great! Could you please provide your email address?",
  "description_en": "Collect customer's email address",
  "user_interaction": true,
  "data_to_collect": ["email"]
}
```

#### **Step 4: Ask Location**
```json
{
  "step_id": "ask_location",
  "step_order": 4,
  "prompt_english": "Perfect! Which SAC Car Service location would be most convenient for you? We have branches in Riyadh, Jeddah, or Dammam.",
  "description_en": "Collect preferred service location (Riyadh, Jeddah, or Dammam)",
  "user_interaction": true,
  "data_to_collect": ["preferred_location"]
}
```

#### **Step 5: Ask Contact Method**
```json
{
  "step_id": "ask_contact_method",
  "step_order": 5,
  "prompt_english": "Excellent! How would you prefer us to contact you - by email, phone call, or WhatsApp?",
  "description_en": "Collect preferred contact method",
  "user_interaction": true,
  "data_to_collect": ["preferred_contact_method"]
}
```

## Technical Configuration

### **Voice Settings**
```json
{
  "language": "en-US",
  "dialect": "us"
}
```

### **AI Model**
```json
{
  "ai_model": "gemini-live"
}
```

### **Pre-Conversation Steps**
```json
[
  {
    "step_id": "get_phone_number",
    "step_type": "ui_input",
    "input_method": "popup_form",
    "required": true
  },
  {
    "step_id": "check_customer_status",
    "step_type": "automated",
    "ai_action": "database_lookup",
    "required": true
  }
]
```

## Usage Instructions

### **For Developers**

#### **Auto-Generate Basic Info Flow**
```typescript
import { getBasicInfoCollectionFlow } from '@/lib/generateBasicInfoIntents';

// Automatically generates 5 separate intents
const basicInfoFlow = getBasicInfoCollectionFlow();
console.log(basicInfoFlow);
```

#### **Custom Generation**
```typescript
import { generateBasicInfoIntents } from '@/lib/generateBasicInfoIntents';

const customFlow = generateBasicInfoIntents({
  name: "Custom Service - Basic Info",
  description: "Custom basic information collection"
});
```

#### **Validate Flow**
```typescript
import { validateBasicInfoFlow } from '@/lib/generateBasicInfoIntents';

const validation = validateBasicInfoFlow(basicInfoFlow);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
}
```

#### **Convert to Legacy Format**
```typescript
import { convertBasicInfoFlowToLegacyFormat } from '@/lib/generateBasicInfoIntents';

const legacyFormat = convertBasicInfoFlowToLegacyFormat(basicInfoFlow);
// Ready for existing UI components
```

## Data Collection Summary

### **Information Collected (One at a Time)**

| Step | Question | Data Field | Example Value |
|------|----------|------------|---------------|
| 1 | Full name | `full_name` | "John Doe" |
| 2 | Phone number | `phone_number` | "+966501234567" |
| 3 | Email | `email` | "john.doe@example.com" |
| 4 | Location | `preferred_location` | "Riyadh" |
| 5 | Contact method | `preferred_contact_method` | "WhatsApp" |

## Complete JSON Output

```json
{
  "agent_name_en": "SAC Car Service - Basic Info",
  "primary_language": "english",
  "pre_conversation_steps": [
    {
      "step_id": "get_phone_number",
      "step_type": "ui_input",
      "input_method": "popup_form",
      "required": true
    },
    {
      "step_id": "check_customer_status",
      "step_type": "automated",
      "ai_action": "database_lookup",
      "required": true
    }
  ],
  "conversation_flow": {
    "intent": "collect_basic_info",
    "ai_model": "gemini-live",
    "voice_settings": {
      "language": "en-US",
      "dialect": "us"
    },
    "steps": [
      // 5 separate steps as shown above
    ]
  }
}
```

## Benefits of Separate Intents

### **1. Better User Experience**
- ✅ Clear, focused questions
- ✅ Less overwhelming for users
- ✅ Easier to understand what's being asked
- ✅ Natural conversation flow

### **2. Higher Completion Rates**
- ✅ Users more likely to complete simple steps
- ✅ Reduced cognitive load
- ✅ Clear progress indication
- ✅ Less abandonment

### **3. Better Data Quality**
- ✅ Users provide more accurate information
- ✅ Less confusion about what to provide
- ✅ Easier to validate each field
- ✅ Better error handling per field

### **4. Improved Voice Interaction**
- ✅ Shorter responses required
- ✅ Better speech recognition accuracy
- ✅ Natural back-and-forth conversation
- ✅ Easier to repeat if misunderstood

## Conversation Flow Example

```
AI: "Hi! Welcome to SAC Car Service. To get started, may I have your full name please?"
User: "John Doe"

AI: "Thank you! And what's the best phone number to reach you at?"
User: "+966501234567"

AI: "Great! Could you please provide your email address?"
User: "john.doe@example.com"

AI: "Perfect! Which SAC Car Service location would be most convenient for you? 
     We have branches in Riyadh, Jeddah, or Dammam."
User: "Riyadh"

AI: "Excellent! How would you prefer us to contact you - by email, phone call, or WhatsApp?"
User: "WhatsApp"

AI: "Perfect! I have all your information. Let me help you with your service request..."
```

## Integration with SAC Car Service

This basic info collection can be used as:

1. **Standalone Flow** - Just collect basic information
2. **First Part of Complete Flow** - Followed by vehicle info, damage assessment, etc.
3. **Customer Registration** - For new customers
4. **Information Update** - For existing customers

## Files Created

1. **`src/lib/generateBasicInfoIntents.ts`** - Main generator function
2. **`src/examples/basicInfoIntentsFlow.json`** - Complete JSON output
3. **`src/examples/basicInfoIntentsExample.ts`** - Usage examples
4. **`BASIC_INFO_INTENTS_GUIDE.md`** - This documentation

## Comparison: Single vs Separate Intents

### **Single Intent Approach**
```json
{
  "step_id": "collect_all_info",
  "prompt_english": "What's your name, phone, email, location, and contact preference?",
  "data_to_collect": ["full_name", "phone_number", "email", "preferred_location", "preferred_contact_method"]
}
```
**Problems:**
- Overwhelming for users
- Hard to remember all questions
- Difficult for voice recognition
- Poor user experience

### **Separate Intents Approach** ✅
```json
[
  { "step_id": "ask_full_name", "data_to_collect": ["full_name"] },
  { "step_id": "ask_phone_number", "data_to_collect": ["phone_number"] },
  { "step_id": "ask_email", "data_to_collect": ["email"] },
  { "step_id": "ask_location", "data_to_collect": ["preferred_location"] },
  { "step_id": "ask_contact_method", "data_to_collect": ["preferred_contact_method"] }
]
```
**Benefits:**
- Clear, focused questions
- Easy to understand and answer
- Better voice recognition
- Excellent user experience

## Best Practices

### **1. Keep Questions Simple**
- ✅ One piece of information per question
- ✅ Clear, direct language
- ✅ Provide context when needed (e.g., location options)

### **2. Use Natural Language**
- ✅ Conversational tone
- ✅ Acknowledgments ("Thank you!", "Great!")
- ✅ Smooth transitions between questions

### **3. Provide Options**
- ✅ List available choices (Riyadh, Jeddah, or Dammam)
- ✅ Specify format expectations when needed
- ✅ Make it easy for users to respond

### **4. Maintain Context**
- ✅ Remember previous answers
- ✅ Don't ask for information already provided
- ✅ Build on previous responses

## Testing Checklist

- [ ] Each intent asks for only ONE piece of information
- [ ] Questions are clear and easy to understand
- [ ] Natural conversation flow between steps
- [ ] All data fields are properly collected
- [ ] Validation works for each field
- [ ] Voice recognition handles responses well
- [ ] Progress is clear to the user
- [ ] Error handling works per step

## Future Enhancements

1. **Conditional Logic** - Skip questions based on previous answers
2. **Smart Defaults** - Pre-fill known information
3. **Validation Per Step** - Immediate feedback on invalid input
4. **Progress Indicator** - Show "Step 2 of 5"
5. **Edit Capability** - Allow users to correct previous answers
6. **Multi-language** - Support Arabic alongside English

## Conclusion

The separate intents approach provides a **significantly better user experience** by breaking down information collection into simple, manageable steps. This results in:

- ✅ Higher completion rates
- ✅ Better data quality
- ✅ Improved user satisfaction
- ✅ More natural conversations
- ✅ Better voice interaction

This implementation is production-ready and optimized for SAC Car Service's customer interaction flow.
