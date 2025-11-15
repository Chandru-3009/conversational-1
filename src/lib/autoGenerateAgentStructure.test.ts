/**
 * Tests for auto-generation functionality
 */

import { autoGenerateAgentStructure, determineAgentType } from './autoGenerateAgentStructure';

describe('Auto-Generation Tests', () => {
  test('should determine nutrition agent type correctly', () => {
    const type = determineAgentType('Nutrition Coach', 'Help users with meal planning and dietary advice');
    expect(type).toBe('nutrition');
  });

  test('should determine fitness agent type correctly', () => {
    const type = determineAgentType('Fitness Trainer', 'Create workout plans and track exercise progress');
    expect(type).toBe('fitness');
  });

  test('should determine mental health agent type correctly', () => {
    const type = determineAgentType('Mental Health Coach', 'Provide therapy and wellness support');
    expect(type).toBe('mental_health');
  });

  test('should generate nutrition sections correctly', async () => {
    const result = await autoGenerateAgentStructure(
      'Nutrition Coach Pro',
      'Help users create personalized meal plans and track their nutritional goals'
    );
    
    expect(result.sections).toBeDefined();
    expect(result.sections.length).toBeGreaterThan(0);
    
    // Check for expected nutrition sections
    const sectionNames = result.sections.map(s => s.name);
    expect(sectionNames).toContain('Dietary Assessment');
    expect(sectionNames).toContain('Meal Planning');
    
    // Check that sections have intents
    result.sections.forEach(section => {
      expect(section.intents.length).toBeGreaterThan(0);
      section.intents.forEach(intent => {
        expect(intent.intent).toBeTruthy();
        expect(intent.fieldsToExtract.length).toBeGreaterThan(0);
        expect(intent.isMandatory).toBeDefined();
      });
    });
  });

  test('should generate fitness sections correctly', async () => {
    const result = await autoGenerateAgentStructure(
      'Personal Trainer',
      'Create customized workout plans and track fitness progress'
    );
    
    expect(result.sections).toBeDefined();
    expect(result.sections.length).toBeGreaterThan(0);
    
    const sectionNames = result.sections.map(s => s.name);
    expect(sectionNames).toContain('Fitness Assessment');
    expect(sectionNames).toContain('Workout Planning');
  });

  test('should fall back to general sections for unknown types', async () => {
    const result = await autoGenerateAgentStructure(
      'Random Agent',
      'Do random things'
    );
    
    expect(result.sections).toBeDefined();
    expect(result.sections.length).toBeGreaterThan(0);
    
    const sectionNames = result.sections.map(s => s.name);
    expect(sectionNames).toContain('Goal Assessment');
  });
});
