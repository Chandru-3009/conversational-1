import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DeleteConfirmationModal } from '@/components/ui/modal';
import { Conversation } from '@/types';
import { useApp } from '@/context/AppContext';
import { 
  MessageCircle, 
  List, 
  FileText, 
  CheckCircle, 
  Clock, 
  User,
  Target,
  BarChart3,
  ArrowLeft,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

interface ResultsViewProps {
  conversation: Conversation;
  onBackToDashboard: () => void;
  onEditConversation: () => void;
}

// Animated Counter Component (matching Dashboard)
const AnimatedCounter: React.FC<{ value: number; duration?: number }> = ({ value, duration = 1000 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(easeOutQuart * value));
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [value, duration]);

  return <span>{displayValue}</span>;
};

export const ResultsView: React.FC<ResultsViewProps> = ({
  conversation,
  onBackToDashboard,
  onEditConversation
}) => {
  const { deleteAgent, loading, error } = useApp();
  const [, setHoveredCard] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const handleDeleteAgent = async () => {
    try {
      setIsDeleting(true);
      await deleteAgent(conversation.id || '');
      onBackToDashboard(); // Return to dashboard after deletion
    } catch (error) {
      console.error('Failed to delete agent:', error);
      // Error is handled by the context
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    const newExpandedSections = new Set(expandedSections);
    if (newExpandedSections.has(sectionId)) {
      newExpandedSections.delete(sectionId);
    } else {
      newExpandedSections.add(sectionId);
    }
    setExpandedSections(newExpandedSections);
  };
  
  const totalSections = conversation.sections.length;
  const totalIntents = conversation.sections.reduce((acc, section) => acc + section.intents.length, 0);
  const completedSections = conversation.sections.filter(section => 
    section.intents.length > 0 && section.intents.every(intent => {
      // Support both old and new field names for compatibility
      const question = intent.question || intent.intent || '';
      const dataCaptured = intent.dataCaptured || 
        (Array.isArray(intent.fieldsToExtract) 
          ? intent.fieldsToExtract.map(f => f.name).join(',') 
          : '');
      return question.trim() !== '' && dataCaptured.trim() !== '';
    })
  ).length;

 

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  // Define metrics array with unique keys
  const metrics = [
    {
      id: 'agent-name',
      title: 'Agent Name',
      value: conversation.agentName,
      icon: User,
      color: 'text-blue-600',
      bgGradient: 'from-blue-500/10 to-cyan-500/10',
      borderGradient: 'from-blue-500 to-cyan-500',
      isText: true
    },
    {
      id: 'total-sections',
      title: 'Total Sections',
      value: totalSections,
      icon: List,
      color: 'text-green-600',
      bgGradient: 'from-green-500/10 to-emerald-500/10',
      borderGradient: 'from-green-500 to-emerald-500',
      subtitle: `${completedSections} completed`
    },
    {
      id: 'total-intents',
      title: 'Total Intents',
      value: totalIntents,
      icon: MessageCircle,
      color: 'text-purple-600',
      bgGradient: 'from-purple-500/10 to-pink-500/10',
      borderGradient: 'from-purple-500 to-pink-500',
      subtitle: 'questions created'
    },
    {
      id: 'created-date',
      title: 'Created',
      value: new Date(conversation.createdAt).toLocaleDateString(),
      icon: Clock,
      color: 'text-orange-600',
      bgGradient: 'from-orange-500/10 to-red-500/10',
      borderGradient: 'from-orange-500 to-red-500',
      subtitle: new Date(conversation.createdAt).toLocaleTimeString(),
      isText: true
    }
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 relative overflow-hidden"
    >
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-300 to-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-purple-300 to-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-300 to-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <div className="flex items-center justify-start mb-4">
            <Button
              onClick={onBackToDashboard}
              className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-2 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group mt-4"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
              Back to Dashboard
            </Button>
          </div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-3 tracking-tight leading-tight">
            Intent Creation Results
          </h1>
          <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 mx-auto mb-3 rounded-full"></div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Review all captured data from your intent creation process
          </p>
        </motion.div>

        {/* Enhanced Summary Statistics */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((metric, index) => (
              <Card 
                key={metric.id}
                className={`group relative overflow-hidden backdrop-blur-sm bg-white/70 border-0 rounded-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 bg-gradient-to-br ${metric.bgGradient}`}
                style={{
                  animation: `slideInUp 0.6s ease-out ${index * 150}ms both`
                }}
              >
                {/* Animated Border */}
                <div className={`absolute inset-0 bg-gradient-to-r ${metric.borderGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} style={{ padding: '1px' }}>
                  <div className="w-full h-full bg-white rounded-xl"></div>
                </div>
                
                {/* Header */}
                <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold text-gray-700 tracking-wide leading-relaxed">
                    {metric.title}
                  </CardTitle>
                  <metric.icon className={`h-5 w-5 ${metric.color}`} />
                </CardHeader>
                
                {/* Content */}
                <CardContent className="relative">
                  <div className="flex items-end justify-between">
                    <div className="text-2xl font-black text-gray-900 leading-tight">
                      {metric.isText ? (
                        <span className="text-sm">{metric.value}</span>
                      ) : (
                        <AnimatedCounter value={metric.value as number} />
                      )}
                    </div>
                    {metric.subtitle && (
                      <div className="flex flex-col items-end">
                        <div className="text-xs text-gray-500 leading-relaxed">
                          {metric.subtitle}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Enhanced Agent Objective */}
        <motion.div variants={itemVariants} className="mb-8">
          <Card className="group relative overflow-hidden backdrop-blur-sm bg-white/80 border-0 rounded-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative pb-3">
              <CardTitle className="flex items-center text-lg font-bold text-gray-800">
                <Target className="w-5 h-5 mr-2 text-blue-600" />
                Agent Objective
              </CardTitle>
            </CardHeader>
            <CardContent className="relative pt-0">
              <p className="text-gray-700 leading-relaxed text-sm">{conversation.objective}</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Enhanced Sections and Intents */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center leading-tight">
              <BarChart3 className="w-6 h-6 mr-2 text-green-600" />
              Captured Intent Data
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
          </div>
          
          <AnimatePresence mode="wait">
            {conversation.sections.map((section, sectionIndex) => {
              const sectionId = String(section.id || `section-${sectionIndex}`);
              const isExpanded = expandedSections.has(sectionId);
              
              return (
                <motion.div
                  key={sectionId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="group relative overflow-hidden backdrop-blur-sm bg-white/80 border-0 rounded-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105"
                  style={{
                    animation: `slideInUp 0.6s ease-out ${sectionIndex * 100}ms both`
                  }}
                  onMouseEnter={() => setHoveredCard(String(section.id))}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <CardHeader className="relative bg-gradient-to-r from-gray-50 to-gray-100 pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1 cursor-pointer" onClick={() => toggleSection(sectionId)}>
                        <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold text-sm mr-3 shadow-lg">
                            {sectionIndex + 1}
                          </div>
                          {section.name || `Section ${sectionIndex + 1}`}
                          {section.intents.length > 0 && section.intents.every(intent => {
                            // Support both old and new field names for compatibility
                            const question = intent.question || intent.intent || '';
                            const dataCaptured = intent.dataCaptured || 
                              (Array.isArray(intent.fieldsToExtract) 
                                ? intent.fieldsToExtract.map(f => f.name).join(',') 
                                : '');
                            return question.trim() !== '' && dataCaptured.trim() !== '';
                          }) && (
                            <CheckCircle className="w-5 h-5 ml-2 text-green-600" />
                          )}
                        </CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-gray-500 font-semibold">
                          {section.intents.length} intents
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleSection(sectionId)}
                          className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-gray-600" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <CardContent className="relative space-y-4 pt-3">
                  {/* Section Intro */}
                  {section.intro && (
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-2 flex items-center text-sm">
                        <FileText className="w-4 h-4 mr-2 text-blue-600" />
                        Section Introduction:
                      </h4>
                      <p className="text-gray-600 bg-gradient-to-r from-gray-50 to-gray-100 p-3 rounded-lg border border-gray-200 leading-relaxed text-sm">{section.intro}</p>
                    </div>
                  )}

                  {/* Intents */}
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center text-sm">
                      <MessageCircle className="w-4 h-4 mr-2 text-green-600" />
                      Captured Intents ({section.intents.length})
                    </h4>
                    
                    {section.intents.length === 0 ? (
                      <p className="text-gray-500 italic bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm">No intents created for this section</p>
                    ) : (
                      <div className="space-y-3">
                        {section.intents.map((intent, intentIndex) => (
                          <div
                            key={intent.id || `intent-${sectionIndex}-${intentIndex}`}
                            className="border-2 border-gray-200 rounded-lg p-3 bg-gradient-to-r from-white to-gray-50 hover:shadow-md transition-all duration-300"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold text-gray-800 flex items-center text-sm">
                                <div className="w-5 h-5 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs mr-2">
                                  {intentIndex + 1}
                                </div>
                                Intent {intentIndex + 1}
                              </span>
                              {(() => {
                                // Support both old and new field names for compatibility
                                const question = intent.question || intent.intent || '';
                                const dataCaptured = intent.dataCaptured || 
                                  (Array.isArray(intent.fieldsToExtract) 
                                    ? intent.fieldsToExtract.map(f => f.name).join(',') 
                                    : '');
                                return question.trim() !== '' && dataCaptured.trim() !== '';
                              })() && (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              )}
                            </div>
                            <div className="space-y-2">
                              <div>
                                <p className="text-xs font-medium text-gray-600 mb-1">Question:</p>
                                <p className="text-gray-700 leading-relaxed text-sm">
                                  {intent.question || (
                                    <span className="text-gray-400 italic">No question entered</span>
                                  )}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-medium text-gray-600 mb-1">Fields to Extract:</p>
                                <p className="text-gray-700 leading-relaxed text-sm">
                                  {intent.dataCaptured || (
                                    <span className="text-gray-400 italic">No Fields to Extract specified</span>
                                  )}
                                </p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <p className="text-xs font-medium text-gray-600">Mandatory:</p>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  intent.isMandatory 
                                    ? 'bg-red-100 text-red-800' 
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {intent.isMandatory ? 'Yes' : 'No'}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Enhanced Action Buttons */}
        <motion.div variants={itemVariants} className="mt-12 mb-8 text-center">
          <div className="flex justify-center space-x-4 flex-wrap gap-4">
            {/* Secondary Actions */}
            <Button
              onClick={onEditConversation}
              variant="outline"
              className="relative overflow-hidden border-2 border-gray-300 hover:border-blue-500 bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-700 font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 group"
            >
              <Edit3 className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
              Edit Conversation
            </Button>
            
            <Button
              onClick={() => setShowDeleteConfirm(true)}
              variant="outline"
              className="relative overflow-hidden border-2 border-gray-300 hover:border-red-500 bg-white hover:bg-red-50 text-gray-700 hover:text-red-700 font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 group"
              disabled={isDeleting || loading.deleting}
            >
              <Trash2 className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
              {isDeleting || loading.deleting ? 'Deleting...' : 'Delete Agent'}
            </Button>
          </div>
          
          {/* Delete Confirmation Modal */}
          <DeleteConfirmationModal
            isOpen={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
            onConfirm={handleDeleteAgent}
            title="Delete Agent"
            message={`Are you sure you want to delete "${conversation.agentName}"? This will permanently delete the agent and all of its sections and intents. This action cannot be undone.`}
            isDeleting={isDeleting || loading.deleting}
            error={error || undefined}
            itemType="agent"
          />
        </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes blob {
            0% {
              transform: translate(0px, 0px) scale(1);
            }
            33% {
              transform: translate(30px, -50px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
            100% {
              transform: translate(0px, 0px) scale(1);
            }
          }
          
          .animate-blob {
            animation: blob 7s infinite;
          }
          
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `
      }} />
    </motion.div>
  );
};
