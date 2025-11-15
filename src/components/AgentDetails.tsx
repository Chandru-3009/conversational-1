// File: src/components/AgentDetails.tsx (Updated for Arabic Service Intent Creation)
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorMessage } from '@/components/ui/error-message';
import { useApp } from '@/context/AppContext';
import { generateSACServiceIntents, convertSACServiceFlowToLegacyFormat } from '@/lib/generateSACServiceIntents';
import { Car, CheckCircle } from 'lucide-react';

interface AgentDetailsProps {
  onGoToSections: () => void;
}

export const AgentDetails: React.FC<AgentDetailsProps> = ({
  onGoToSections
}) => {
  const { createAgent, loadAgent, loading, error, clearError, setError } = useApp();
  const [isCreating, setIsCreating] = useState(false);
  const [creationSuccess, setCreationSuccess] = useState(false);

  // Save English service intent to database
  const saveIntentToDB = async (intent: any) => {
    try {
      // Create agent with the English service intent
      const agent = await createAgent({
        name: intent.agent_name_en,
        about: "SAC Car Service - Automobile repair and estimation flow",
        mode: ['text', 'audio'],
        tone: 'friendly and professional',
        personality: 'helpful and knowledgeable',
        gender: 'female'
      });

      console.log('English Service Intent saved:', intent);
      console.log('Agent created:', agent);
      
      // Convert SAC service flow to legacy format and create sections/intents
      const legacyStructure = convertSACServiceFlowToLegacyFormat(intent);
      console.log('Legacy structure:', legacyStructure);
      
      // Import the API service to create sections and intents
      const { apiService } = await import('@/services/api');
      
      // Create sections and intents from the English flow
      for (const section of legacyStructure.sections) {
        console.log('Creating section:', section.name);
        
        // Create the section
        const sectionResponse = await apiService.createSection(agent.id!, {
          name: section.name,
          about: section.about
        });
        
        const createdSection = sectionResponse.data!;
        console.log('Section created:', createdSection);
        
        // Create intents for this section
        for (const intentItem of section.intents) {
          console.log('Creating intent:', intentItem.intent);
          
          const intentResponse = await apiService.createIntent(agent.id!, createdSection.id, {
            intent: intentItem.intent,
            fieldsToExtract: intentItem.fieldsToExtract,
            isMandatory: intentItem.isMandatory
          });
          
          console.log('Intent created:', intentResponse.data);
        }
      }
      
      // Reload the agent to get the complete structure with sections and intents
      if (agent.id) {
        console.log('Reloading agent with complete structure...');
        try {
          await loadAgent(agent.id);
          console.log('Agent reloaded successfully with sections and intents');
        } catch (error) {
          console.error('Failed to reload agent:', error);
          // Don't throw here, the agent was created successfully
        }
      }
      
      return agent;
    } catch (error) {
      console.error('Failed to save English service intent:', error);
      throw error;
    }
  };

  // Create English service intent
  const createEnglishServiceIntent = async () => {
    setIsCreating(true);
    clearError();
    setCreationSuccess(false);
    
    try {
      // Generate the SAC service flow
      const sacFlow = generateSACServiceIntents({
        name: "SAC Car Service Assistant",
        description: "Complete car service booking with AI cost estimation"
      });
      
      console.log('Generated SAC Service Flow:', sacFlow);
      
      // Convert to legacy format to count sections
      const legacyStructure = convertSACServiceFlowToLegacyFormat(sacFlow);
      
      // Save to database
      await saveIntentToDB(sacFlow);
      
      // Show success message
      setCreationSuccess(true);
      
      // Show detailed success message
      console.log('✅ English Service Intent created successfully!');
      console.log('📊 Created sections and intents:', legacyStructure.sections.length, 'sections with intents');
      
      // Navigate to sections after a brief delay to show success animation
      setTimeout(() => {
        onGoToSections();
      }, 2000);
      
    } catch (error) {
      console.error('Failed to create English service intent:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create English service intent';
      setError(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };


  return (
    <motion.div
      key="details"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="professional-card rounded-2xl overflow-hidden">
        <CardContent className="space-y-6 p-6">
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <ErrorMessage message={error} />
            </div>
          )}

          {/* English Service Intent Creation Section */}
          <div className="text-center space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Car className="w-8 h-8 text-blue-600" />
                <h2 className="text-2xl font-bold text-gray-900">SAC Car Service Intent</h2>
              </div>
              <p className="text-gray-600 max-w-md mx-auto">
                Create a complete English conversational flow for SAC Car Service with 
                customer info, vehicle details, damage upload, AI analysis, cost estimation, and appointment booking.
              </p>
            </div>

            {/* Features List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Customer info & vehicle details</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Damage photo upload & description</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>AI damage analysis with Gemini 2.5 Flash</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Cost estimation & appointment booking</span>
              </div>
            </div>

            {/* Success Message */}
            {creationSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-50 border border-green-200 rounded-xl p-6 max-w-lg mx-auto"
              >
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <span className="text-green-800 font-bold text-lg">SAC Car Service Intent Created!</span>
                </div>
                <div className="text-green-700 text-sm space-y-1">
                  <p>✅ Agent created with SAC Car Service flow</p>
                  <p>✅ 14 intents generated with AI cost estimation</p>
                  <p>✅ Data collection optimized for easy storage</p>
                  <p className="font-medium mt-2">Redirecting to Intents section...</p>
                </div>
              </motion.div>
            )}

            {/* Create Button */}
            <div className="pt-4">
              <Button
                onClick={createEnglishServiceIntent}
                disabled={isCreating || loading.creating}
                variant="primary"
                size="lg"
                className="hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed px-8 py-4 text-lg"
                title={
                  isCreating || loading.creating
                    ? 'Creating SAC Car Service Intent...'
                    : 'Create SAC Car Service Intent'
                }
              >
                {isCreating || loading.creating ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Intent...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Car className="w-5 h-5" />
                    <span>Create SAC Car Service Intent</span>
                  </div>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};