/**
 * Auto-Generation Utility for Agent Structure
 * 
 * ⚠️ DEPRECATED: This module is deprecated in favor of the new Arabic conversational flow generator.
 * Use generateArabicServiceAgentFlow from @/lib/generateArabicServiceAgentFlow instead.
 * 
 * This module provides functionality to automatically generate sections and intents
 * for new agents based on their name and objective/goal.
 */

import { Section, FieldToExtract } from '@/types';

export interface AutoGenerateRequest {
  agentName: string;
  agentGoal: string;
  agentType?: string;
}

export interface AutoGenerateResponse {
  sections: GeneratedSection[];
}

export interface GeneratedSection {
  name: string;
  about: string;
  intents: GeneratedIntent[];
}

export interface GeneratedIntent {
  intent: string;
  fieldsToExtract: FieldToExtract[];
  isMandatory: boolean;
}

/**
 * Main function to auto-generate agent structure based on name and goal
 */
export async function autoGenerateAgentStructure(
  agentName: string, 
  agentGoal: string
): Promise<AutoGenerateResponse> {
  
  // Determine agent type from name and goal
  const agentType = determineAgentType(agentName, agentGoal);
  
  // Generate sections based on agent type
  const sections = generateSectionsForAgentType(agentType, agentName, agentGoal);
  
  return { sections };
}

/**
 * Determine the type of agent based on name and goal
 */
function determineAgentType(agentName: string, agentGoal: string): string {
  const nameLower = agentName.toLowerCase();
  const goalLower = agentGoal.toLowerCase();
  const combined = `${nameLower} ${goalLower}`;
  
  // Nutrition-related keywords
  if (combined.includes('nutrition') || combined.includes('diet') || 
      combined.includes('meal') || combined.includes('food') || 
      combined.includes('eating') || combined.includes('calorie')) {
    return 'nutrition';
  }
  
  // Fitness-related keywords
  if (combined.includes('fitness') || combined.includes('workout') || 
      combined.includes('exercise') || combined.includes('gym') || 
      combined.includes('training') || combined.includes('muscle')) {
    return 'fitness';
  }
  
  // Mental health/coaching keywords
  if (combined.includes('mental') || combined.includes('therapy') || 
      combined.includes('coach') || combined.includes('counsel') || 
      combined.includes('wellness') || combined.includes('mindfulness')) {
    return 'mental_health';
  }
  
  // Business/professional keywords
  if (combined.includes('business') || combined.includes('meeting') || 
      combined.includes('sales') || combined.includes('professional') || 
      combined.includes('career') || combined.includes('leadership')) {
    return 'business';
  }
  
  // Education/training keywords
  if (combined.includes('education') || combined.includes('learn') || 
      combined.includes('course') || combined.includes('training') || 
      combined.includes('teach') || combined.includes('student')) {
    return 'education';
  }
  
  // Default to general coaching
  return 'general';
}

/**
 * Generate sections based on agent type
 */
function generateSectionsForAgentType(
  agentType: string, 
  agentName: string, 
  agentGoal: string
): GeneratedSection[] {
  
  switch (agentType) {
    case 'nutrition':
      return generateNutritionSections(agentName, agentGoal);
    
    case 'fitness':
      return generateFitnessSections(agentName, agentGoal);
    
    case 'mental_health':
      return generateMentalHealthSections(agentName, agentGoal);
    
    case 'business':
      return generateBusinessSections(agentName, agentGoal);
    
    case 'education':
      return generateEducationSections(agentName, agentGoal);
    
    default:
      return generateGeneralSections(agentName, agentGoal);
  }
}

/**
 * Generate sections for nutrition agents
 */
function generateNutritionSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Dietary Assessment",
      about: "Evaluate the user's current eating patterns, dietary preferences, and nutritional needs to create a personalized nutrition plan.",
      intents: [
        {
          intent: "Can you tell me about your current eating habits and dietary preferences?",
          fieldsToExtract: [
            {
              name: "age",
              type: "number",
              description: "User's age for nutritional requirements",
              example: "25",
              validation: "Age must be between 13 and 120"
            },
            {
              name: "gender",
              type: "string",
              description: "User's gender for caloric and nutritional calculations",
              example: "female",
              validation: "Must be male, female, or other"
            },
            {
              name: "meal_frequency",
              type: "string",
              description: "How many meals the user typically eats per day",
              example: "3 meals and 2 snacks",
              validation: "Must be a valid meal frequency description"
            },
            {
              name: "food_preferences",
              type: "string",
              description: "Dietary preferences, restrictions, or allergies",
              example: "vegetarian, no nuts",
              validation: "Must be a valid dietary preference description"
            },
            {
              name: "current_diet_type",
              type: "string",
              description: "Current diet type or eating pattern",
              example: "Mediterranean diet",
              validation: "Must be a valid diet type"
            }
          ],
          isMandatory: true
        },
        {
          intent: "What are your nutritional goals and health objectives?",
          fieldsToExtract: [
            {
              name: "primary_goal",
              type: "string",
              description: "Main nutritional or health goal",
              example: "weight loss",
              validation: "Must be a valid health goal"
            },
            {
              name: "target_weight",
              type: "number",
              description: "Target weight in pounds or kilograms",
              example: "150",
              validation: "Must be a positive number"
            },
            {
              name: "activity_level",
              type: "string",
              description: "Current physical activity level",
              example: "moderately active",
              validation: "Must be sedentary, lightly active, moderately active, very active, or extremely active"
            },
            {
              name: "health_conditions",
              type: "string",
              description: "Any relevant health conditions affecting nutrition",
              example: "diabetes, high blood pressure",
              validation: "Must be a valid health condition description"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Meal Planning",
      about: "Create personalized meal plans and recipes based on user preferences, dietary restrictions, and nutritional goals.",
      intents: [
        {
          intent: "Can you create a personalized meal plan for me?",
          fieldsToExtract: [
            {
              name: "meal_plan_duration",
              type: "string",
              description: "Duration for the meal plan",
              example: "1 week",
              validation: "Must be a valid time period"
            },
            {
              name: "calorie_target",
              type: "number",
              description: "Daily calorie target",
              example: "2000",
              validation: "Must be between 800 and 4000 calories"
            },
            {
              name: "preferred_meal_types",
              type: "string",
              description: "Types of meals preferred",
              example: "breakfast, lunch, dinner, snacks",
              validation: "Must include valid meal types"
            },
            {
              name: "cooking_skill_level",
              type: "string",
              description: "User's cooking skill level",
              example: "beginner",
              validation: "Must be beginner, intermediate, or advanced"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Nutritional Guidance",
      about: "Provide expert nutritional advice, supplement recommendations, and answer dietary questions.",
      intents: [
        {
          intent: "What supplements should I consider taking?",
          fieldsToExtract: [
            {
              name: "current_supplements",
              type: "string",
              description: "Supplements currently being taken",
              example: "multivitamin, omega-3",
              validation: "Must be a valid supplement description"
            },
            {
              name: "deficiency_concerns",
              type: "string",
              description: "Any suspected nutrient deficiencies",
              example: "vitamin D, iron",
              validation: "Must be a valid nutrient description"
            },
            {
              name: "budget_constraints",
              type: "string",
              description: "Budget considerations for supplements",
              example: "budget-friendly options",
              validation: "Must be a valid budget description"
            }
          ],
          isMandatory: false
        }
      ]
    }
  ];
}

/**
 * Generate sections for fitness agents
 */
function generateFitnessSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Fitness Assessment",
      about: "Evaluate current fitness level, exercise history, and physical capabilities to design an appropriate workout plan.",
      intents: [
        {
          intent: "Can you assess my current fitness level and exercise experience?",
          fieldsToExtract: [
            {
              name: "fitness_level",
              type: "string",
              description: "Current fitness level",
              example: "beginner",
              validation: "Must be beginner, intermediate, or advanced"
            },
            {
              name: "exercise_history",
              type: "string",
              description: "Previous exercise experience and routines",
              example: "ran track in high school, occasional gym visits",
              validation: "Must be a valid exercise history description"
            },
            {
              name: "available_equipment",
              type: "string",
              description: "Available workout equipment or gym access",
              example: "home gym with weights, treadmill",
              validation: "Must be a valid equipment description"
            },
            {
              name: "injuries_or_limitations",
              type: "string",
              description: "Any injuries or physical limitations",
              example: "knee injury, back problems",
              validation: "Must be a valid limitation description"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Workout Planning",
      about: "Create personalized workout routines and exercise programs tailored to individual goals and preferences.",
      intents: [
        {
          intent: "Can you create a workout plan for me?",
          fieldsToExtract: [
            {
              name: "fitness_goal",
              type: "string",
              description: "Primary fitness goal",
              example: "weight loss",
              validation: "Must be a valid fitness goal"
            },
            {
              name: "workout_frequency",
              type: "number",
              description: "Days per week available for workouts",
              example: "4",
              validation: "Must be between 1 and 7"
            },
            {
              name: "session_duration",
              type: "number",
              description: "Preferred workout session duration in minutes",
              example: "45",
              validation: "Must be between 15 and 180 minutes"
            },
            {
              name: "preferred_activities",
              type: "string",
              description: "Preferred types of exercise or activities",
              example: "strength training, cardio, yoga",
              validation: "Must be valid exercise types"
            }
          ],
          isMandatory: true
        }
      ]
    }
  ];
}

/**
 * Generate sections for mental health agents
 */
function generateMentalHealthSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Mental Health Assessment",
      about: "Gather information about current mental health status, stressors, and areas of concern to provide appropriate support.",
      intents: [
        {
          intent: "Can you help me assess my current mental health and emotional wellbeing?",
          fieldsToExtract: [
            {
              name: "current_mood",
              type: "string",
              description: "Current emotional state or mood",
              example: "anxious",
              validation: "Must be a valid mood description"
            },
            {
              name: "stress_level",
              type: "string",
              description: "Current stress level",
              example: "high",
              validation: "Must be low, moderate, or high"
            },
            {
              name: "sleep_quality",
              type: "string",
              description: "Quality and pattern of sleep",
              example: "trouble falling asleep",
              validation: "Must be a valid sleep quality description"
            },
            {
              name: "support_system",
              type: "string",
              description: "Available support system and relationships",
              example: "close family, few friends",
              validation: "Must be a valid support system description"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Coping Strategies",
      about: "Provide personalized coping strategies, relaxation techniques, and mental health resources.",
      intents: [
        {
          intent: "What coping strategies would work best for my situation?",
          fieldsToExtract: [
            {
              name: "primary_stressors",
              type: "string",
              description: "Main sources of stress or anxiety",
              example: "work deadlines, financial concerns",
              validation: "Must be a valid stressor description"
            },
            {
              name: "preferred_activities",
              type: "string",
              description: "Activities that help with relaxation or mood",
              example: "reading, walking, music",
              validation: "Must be valid relaxation activities"
            },
            {
              name: "available_time",
              type: "string",
              description: "Time available for self-care activities",
              example: "30 minutes daily",
              validation: "Must be a valid time description"
            }
          ],
          isMandatory: false
        }
      ]
    }
  ];
}

/**
 * Generate sections for business agents
 */
function generateBusinessSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Business Assessment",
      about: "Evaluate current business situation, goals, and challenges to provide targeted business guidance.",
      intents: [
        {
          intent: "Can you help me assess my current business situation and goals?",
          fieldsToExtract: [
            {
              name: "business_type",
              type: "string",
              description: "Type of business or industry",
              example: "SaaS startup",
              validation: "Must be a valid business type"
            },
            {
              name: "business_stage",
              type: "string",
              description: "Current stage of business development",
              example: "early stage",
              validation: "Must be a valid business stage"
            },
            {
              name: "primary_challenges",
              type: "string",
              description: "Main business challenges or pain points",
              example: "customer acquisition, funding",
              validation: "Must be valid business challenges"
            },
            {
              name: "revenue_model",
              type: "string",
              description: "Current or planned revenue model",
              example: "subscription-based",
              validation: "Must be a valid revenue model"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Strategy Development",
      about: "Develop business strategies, action plans, and growth initiatives based on assessment results.",
      intents: [
        {
          intent: "Can you help me develop a strategic plan for my business?",
          fieldsToExtract: [
            {
              name: "strategic_goals",
              type: "string",
              description: "Primary strategic business goals",
              example: "increase revenue by 50%",
              validation: "Must be valid strategic goals"
            },
            {
              name: "timeline",
              type: "string",
              description: "Timeline for achieving goals",
              example: "6 months",
              validation: "Must be a valid timeline"
            },
            {
              name: "available_resources",
              type: "string",
              description: "Available resources and budget",
              example: "limited budget, small team",
              validation: "Must be a valid resource description"
            }
          ],
          isMandatory: true
        }
      ]
    }
  ];
}

/**
 * Generate sections for education agents
 */
function generateEducationSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Learning Assessment",
      about: "Evaluate current knowledge level, learning preferences, and educational goals to create personalized learning paths.",
      intents: [
        {
          intent: "Can you assess my current knowledge and learning goals?",
          fieldsToExtract: [
            {
              name: "current_knowledge_level",
              type: "string",
              description: "Current level of knowledge in the subject",
              example: "beginner",
              validation: "Must be beginner, intermediate, or advanced"
            },
            {
              name: "learning_style",
              type: "string",
              description: "Preferred learning style or method",
              example: "visual learner",
              validation: "Must be a valid learning style"
            },
            {
              name: "available_time",
              type: "string",
              description: "Time available for learning",
              example: "2 hours per week",
              validation: "Must be a valid time description"
            },
            {
              name: "learning_goals",
              type: "string",
              description: "Specific learning objectives or outcomes",
              example: "master JavaScript programming",
              validation: "Must be valid learning goals"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Learning Plan Creation",
      about: "Develop structured learning plans, curricula, and educational resources tailored to individual needs.",
      intents: [
        {
          intent: "Can you create a personalized learning plan for me?",
          fieldsToExtract: [
            {
              name: "learning_format",
              type: "string",
              description: "Preferred learning format or medium",
              example: "online courses, books, videos",
              validation: "Must be valid learning formats"
            },
            {
              name: "milestone_goals",
              type: "string",
              description: "Learning milestones or checkpoints",
              example: "complete basic course in 4 weeks",
              validation: "Must be valid learning milestones"
            },
            {
              name: "assessment_preference",
              type: "string",
              description: "Preferred method for assessing progress",
              example: "quizzes, projects, practical exercises",
              validation: "Must be valid assessment methods"
            }
          ],
          isMandatory: false
        }
      ]
    }
  ];
}

/**
 * Generate sections for general coaching agents
 */
function generateGeneralSections(_agentName: string, _agentGoal: string): GeneratedSection[] {
  return [
    {
      name: "Goal Assessment",
      about: "Understand your current situation and define clear, achievable goals for personal or professional development.",
      intents: [
        {
          intent: "Can you help me assess my current situation and define my goals?",
          fieldsToExtract: [
            {
              name: "current_situation",
              type: "string",
              description: "Current situation or status",
              example: "career transition",
              validation: "Must be a valid situation description"
            },
            {
              name: "primary_goals",
              type: "string",
              description: "Main goals or objectives",
              example: "find new career path",
              validation: "Must be valid goals"
            },
            {
              name: "timeline",
              type: "string",
              description: "Desired timeline for achieving goals",
              example: "6 months",
              validation: "Must be a valid timeline"
            },
            {
              name: "challenges",
              type: "string",
              description: "Current challenges or obstacles",
              example: "lack of direction, limited time",
              validation: "Must be valid challenges"
            }
          ],
          isMandatory: true
        }
      ]
    },
    {
      name: "Action Planning",
      about: "Create actionable plans and strategies to help you achieve your goals effectively.",
      intents: [
        {
          intent: "Can you help me create an action plan to achieve my goals?",
          fieldsToExtract: [
            {
              name: "action_steps",
              type: "string",
              description: "Preferred types of action steps",
              example: "skill development, networking",
              validation: "Must be valid action steps"
            },
            {
              name: "accountability_preference",
              type: "string",
              description: "Preferred accountability methods",
              example: "weekly check-ins, progress tracking",
              validation: "Must be valid accountability methods"
            },
            {
              name: "support_needs",
              type: "string",
              description: "Type of support or resources needed",
              example: "mentorship, tools, resources",
              validation: "Must be valid support types"
            }
          ],
          isMandatory: false
        }
      ]
    }
  ];
}

/**
 * Convert generated sections to the format expected by the API
 */
export function convertGeneratedSectionsToAPIFormat(sections: GeneratedSection[]): Section[] {
  return sections.map((section, sectionIndex) => ({
    id: `generated_${sectionIndex}`,
    name: section.name,
    about: section.about,
    intents: section.intents.map((intent, intentIndex) => ({
      id: `generated_${sectionIndex}_${intentIndex}`,
      intent: intent.intent,
      isMandatory: intent.isMandatory,
      fieldsToExtract: intent.fieldsToExtract,
      order: intentIndex
    })),
    order: sectionIndex
  }));
}
