# Auto-Generation Feature Guide

## Overview

The auto-generation feature automatically creates structured sections and intents for new agents based on their name and objective. This saves time and ensures comprehensive coverage of relevant conversation flows.

## How It Works

### 1. Agent Type Detection
The system analyzes the agent name and objective to determine the appropriate type:
- **Nutrition**: Keywords like "nutrition", "diet", "meal", "food", "eating"
- **Fitness**: Keywords like "fitness", "workout", "exercise", "gym", "training"
- **Mental Health**: Keywords like "mental", "therapy", "coach", "wellness", "counseling"
- **Business**: Keywords like "business", "meeting", "sales", "professional", "career"
- **Education**: Keywords like "education", "learn", "course", "training", "teach"
- **General**: Default fallback for other types

### 2. Structure Generation
Based on the detected type, the system generates:

#### Nutrition Agents
- **Dietary Assessment**: Collect eating habits, preferences, allergies
- **Meal Planning**: Create personalized meal plans and recipes
- **Nutritional Guidance**: Provide supplement recommendations and dietary advice

#### Fitness Agents
- **Fitness Assessment**: Evaluate current fitness level and exercise history
- **Workout Planning**: Create personalized workout routines and exercise programs

#### Mental Health Agents
- **Mental Health Assessment**: Gather information about mental health status and stressors
- **Coping Strategies**: Provide personalized coping strategies and relaxation techniques

#### Business Agents
- **Business Assessment**: Evaluate current business situation and goals
- **Strategy Development**: Develop business strategies and action plans

#### Education Agents
- **Learning Assessment**: Evaluate current knowledge level and learning goals
- **Learning Plan Creation**: Develop structured learning plans and curricula

#### General Agents
- **Goal Assessment**: Understand current situation and define goals
- **Action Planning**: Create actionable plans and strategies

### 3. Intent Generation
Each section includes relevant intents with:
- **Questions**: Natural language questions the agent will ask
- **Fields to Extract**: Structured data collection fields with validation
- **Mandatory Status**: Whether the intent is required or optional

## Usage

### In the UI
1. Enter your agent name and objective
2. If auto-generation is suitable, you'll see the "Auto-Generate Structure" option
3. Enable the checkbox to activate auto-generation
4. Preview the generated structure before creating
5. Click "Create with AI" to create the agent with auto-generated content

### Programmatically
```typescript
import { createAgentWithAutoGeneration } from '@/services/autoGenerationService';

const result = await createAgentWithAutoGeneration(
  'Nutrition Coach Pro',
  'Help users create personalized meal plans',
  {
    mode: ['text', 'audio'],
    tone: 'friendly and professional',
    personality: 'helpful and knowledgeable',
    gender: 'female'
  }
);
```

## Generated Data Structure

### Sections
Each generated section includes:
- **Name**: Descriptive section title
- **About**: Detailed description of the section's purpose
- **Intents**: Array of conversation intents

### Intents
Each intent includes:
- **Question**: Natural language question
- **Fields to Extract**: Array of data collection fields
- **Mandatory**: Boolean indicating if the intent is required

### Fields to Extract
Each field includes:
- **Name**: Field identifier
- **Type**: Data type (string, number, etc.)
- **Description**: What the field represents
- **Example**: Sample value
- **Validation**: Validation rules

## Example Generated Structure

For a "Nutrition Coach" agent:

```json
{
  "sections": [
    {
      "name": "Dietary Assessment",
      "about": "Evaluate the user's current eating patterns, dietary preferences, and nutritional needs to create a personalized nutrition plan.",
      "intents": [
        {
          "intent": "Can you tell me about your current eating habits and dietary preferences?",
          "fieldsToExtract": [
            {
              "name": "age",
              "type": "number",
              "description": "User's age for nutritional requirements",
              "example": "25",
              "validation": "Age must be between 13 and 120"
            },
            {
              "name": "food_preferences",
              "type": "string",
              "description": "Dietary preferences, restrictions, or allergies",
              "example": "vegetarian, no nuts",
              "validation": "Must be a valid dietary preference description"
            }
          ],
          "isMandatory": true
        }
      ]
    }
  ]
}
```

## Integration with Existing System

The auto-generation feature integrates seamlessly with the existing agent creation flow:

1. **API Integration**: Uses the same endpoints as manual creation
2. **Data Models**: Generated content follows the same schema as manual entries
3. **UI Integration**: Auto-generated content appears in the same configuration screens
4. **Editing**: Users can edit, delete, or add to auto-generated content
5. **Validation**: All generated content includes proper validation rules

## Customization

### Adding New Agent Types
To add support for new agent types:

1. Update the `determineAgentType` function in `autoGenerateAgentStructure.ts`
2. Create a new generator function (e.g., `generateHealthcareSections`)
3. Add the new type to the `generateSectionsForAgentType` switch statement

### Modifying Generated Content
To customize the generated sections and intents:

1. Edit the generator functions in `autoGenerateAgentStructure.ts`
2. Update field definitions, questions, and validation rules
3. Add or remove sections as needed

## Testing

Run the auto-generation tests:
```bash
npm test autoGenerateAgentStructure.test.ts
```

The tests verify:
- Agent type detection accuracy
- Section generation for different types
- Intent and field structure validation
- Fallback behavior for unknown types

## Best Practices

1. **Review Generated Content**: Always review auto-generated content before deployment
2. **Customize as Needed**: Edit generated content to match specific requirements
3. **Test Thoroughly**: Test the complete conversation flow with generated intents
4. **Validate Data Collection**: Ensure generated fields capture the right information
5. **Monitor Performance**: Track how well auto-generated content performs in production

## Troubleshooting

### Auto-generation not appearing
- Check if the agent name/objective contains relevant keywords
- Verify the `shouldAutoGenerate` function is working correctly
- Ensure the UI component is properly detecting suitable content

### Generated content not saving
- Check API integration and error handling
- Verify the generated content matches expected schema
- Ensure all required fields are present

### Poor quality generated content
- Review and customize the generator functions
- Add more specific keywords for agent type detection
- Enhance field definitions and validation rules

## Future Enhancements

- **LLM Integration**: Use actual LLMs for more sophisticated content generation
- **Learning from Usage**: Improve generation based on user feedback and usage patterns
- **Template System**: Allow users to create and share custom generation templates
- **Industry-Specific Templates**: Pre-built templates for specific industries
- **Content Quality Scoring**: Rate and improve generated content quality
