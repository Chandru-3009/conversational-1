import { z } from 'zod';

// Intent validation schema
export const intentSchema = z.object({
  id: z.string(),
  question: z.string()
    .min(1, 'Question is required')
    .min(10, 'Question must be at least 10 characters')
    .max(500, 'Question must be less than 500 characters'),
  dataCaptured: z.string()
    .min(1, 'Fields to Extract is required')
    .min(5, 'Fields to Extract must be at least 5 characters')
    .max(500, 'Fields to Extract must be less than 500 characters'),
  isMandatory: z.boolean()
});

// Section validation schema
export const sectionSchema = z.object({
  id: z.string(),
  name: z.string()
    .min(1, 'Section name is required')
    .min(3, 'Section name must be at least 3 characters')
    .max(100, 'Section name must be less than 100 characters'),
  intro: z.string()
    .min(1, 'Section introduction is required')
    .min(10, 'Section introduction must be at least 10 characters')
    .max(1000, 'Section introduction must be less than 1000 characters'),
  intents: z.array(intentSchema)
    .min(1, 'At least one intent is required per section')
});

// Main conversation form validation schema
export const conversationFormSchema = z.object({
  agentName: z.string()
    .min(1, 'Agent name is required')
    .min(3, 'Agent name must be at least 3 characters')
    .max(100, 'Agent name must be less than 100 characters')
    .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Agent name can only contain letters, numbers, spaces, hyphens, and underscores'),
  objective: z.string()
    .min(1, 'Objective is required')
    .min(10, 'Objective must be at least 10 characters')
    .max(2000, 'Objective must be less than 2000 characters'),
  sections: z.array(sectionSchema)
    .min(0, 'Sections are optional initially') // Changed from min(1) to min(0)
    .max(10, 'Maximum 10 sections allowed')
});

// Type inference from schemas
export type ConversationFormData = z.infer<typeof conversationFormSchema>;
export type SectionData = z.infer<typeof sectionSchema>;
export type IntentData = z.infer<typeof intentSchema>;

// Validation helper functions
export const validateIntent = (intent: IntentData) => {
  return intentSchema.safeParse(intent);
};

export const validateSection = (section: SectionData) => {
  return sectionSchema.safeParse(section);
};

export const validateConversationForm = (data: ConversationFormData) => {
  return conversationFormSchema.safeParse(data);
}; 