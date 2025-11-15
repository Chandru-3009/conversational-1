import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Users, MessageCircle, Eye, Calendar, FileText, TrendingUp, Share2, X, ExternalLink } from 'lucide-react';
import { Agent } from '@/types';
import { useApp } from '@/context/AppContext';

interface DashboardProps {
  onOpenForm?: () => void;
  conversations?: Agent[];
  onViewResults?: (conversation: Agent) => void;
}

// Animated Counter Component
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

// Status Indicator Component
const StatusIndicator: React.FC<{ status: 'active' | 'draft' | 'archived' }> = ({ status }) => {
  const statusConfig = {
    active: { color: 'bg-green-500', label: 'Active', pulse: true },
    draft: { color: 'bg-yellow-500', label: 'Draft', pulse: false },
    archived: { color: 'bg-gray-400', label: 'Archived', pulse: false }
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${config.color} ${config.pulse ? 'animate-pulse' : ''}`} />
      <span className="text-xs text-gray-600 leading-relaxed">{config.label}</span>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  onOpenForm,
  onViewResults
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  
  const { agents } = useApp();

  const handleShareAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setShowShareModal(true);
  };

  

  // Convert conversations to display format with additional properties
  const displayConversations: (Agent & { status?: 'active' | 'draft' | 'archived'; performance?: number })[] = 
    agents.map(conv => ({
      ...conv,
      status: 'active' as const,
      performance: 85
    }));


  const activeConversations = displayConversations;
  const totalSections = activeConversations.reduce((acc: number, conv) => acc + conv.sections.length, 0);
  const totalIntents = activeConversations.reduce((acc: number, conv) => 
    acc + conv.sections.reduce((sectionAcc: number, section) => sectionAcc + section.intents.length, 0), 0
  );

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="h-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl mb-6 animate-pulse"></div>
            <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl max-w-2xl mx-auto animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className="h-40 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 relative overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-300 to-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-purple-300 to-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-300 to-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-6 tracking-tight leading-tight">
            Smart Agent Flow Creator
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Create and manage conversation flows for your AI agent
          </p>
        </div>

        {/* Enhanced CTA Section */}
        <div className="text-center mb-16">
          <div className="relative inline-block">
            <Button 
              onClick={onOpenForm}
              className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <MessageCircle className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300" />
              Start Building Intents
            </Button>
          </div>
        </div>

        {/* Enhanced Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {[
            {
              title: 'Total Sections',
              value: totalSections,
              icon: BarChart3,
              color: 'text-blue-600',
              colorRaw: '#3b82f6',
              trend: '+12%',
              bgGradient: 'from-blue-500/10 to-cyan-500/10',
              borderGradient: 'from-blue-500 to-cyan-500',
              progress: 75
            },
            {
              title: 'Total Intent Pairs',
              value: totalIntents,
              icon: MessageCircle,
              color: 'text-green-600',
              colorRaw: '#16a34a',
              trend: '+8%',
              bgGradient: 'from-green-500/10 to-emerald-500/10',
              borderGradient: 'from-green-500 to-emerald-500',
              progress: 40
            },
            {
              title: 'Active Users',
              value: 1,
              icon: Users,
              color: 'text-purple-600',
              colorRaw: '#9333ea',
              trend: '0%',
              bgGradient: 'from-purple-500/10 to-pink-500/10',
              borderGradient: 'from-purple-500 to-pink-500',
              progress: 100
            },
            {
              title: 'Performance',
              value: 92,
              icon: TrendingUp,
              color: 'text-orange-600',
              colorRaw: '#ea580c',
              trend: '+15%',
              bgGradient: 'from-orange-500/10 to-red-500/10',
              borderGradient: 'from-orange-500 to-red-500',
              suffix: '%',
              progress: 92
            }
          ].map((metric) => (
            <Card 
              key={metric.title}
              className={`group relative overflow-hidden backdrop-blur-sm bg-white/70 border-0 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-2 bg-gradient-to-br ${metric.bgGradient}`}
            >
              {/* Animated Border */}
              <div className={`absolute inset-0 bg-gradient-to-r ${metric.borderGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} style={{ padding: '1px' }}>
                <div className="w-full h-full bg-white rounded-2xl"></div>
              </div>
              
              {/* Header with better spacing */}
              <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-semibold text-gray-700 tracking-wide leading-relaxed">
                  {metric.title}
                </CardTitle>
                <metric.icon className={`h-6 w-6 ${metric.color}`} />
              </CardHeader>
              
              {/* Content with improved layout */}
              <CardContent className="relative">
                <div className="flex items-end justify-between">
                  <div className="text-3xl font-bold text-gray-900 leading-tight">
                    <AnimatedCounter value={metric.value} />
                    {metric.suffix}
                  </div>
                  <div className="flex flex-col items-end">
                    <div className={`flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-gradient-to-r ${metric.borderGradient} text-white shadow-lg leading-relaxed`}>
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {metric.trend}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enhanced Recent Conversations */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 flex items-center leading-tight">
              <FileText className="w-8 h-8 mr-3 text-blue-600" />
              Recent Conversations
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
          </div>
          
          {activeConversations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeConversations.map((conversation: Agent & { status?: 'active' | 'draft' | 'archived'; performance?: number }) => (
                <Card 
                  key={conversation.id} 
                  className="group relative overflow-hidden backdrop-blur-sm bg-white/80 border-0 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-102 flex flex-col h-46"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <CardHeader className="relative flex-shrink-0 pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base font-bold text-gray-800 mb-2 group-hover:text-blue-800 transition-colors duration-300 leading-tight">
                          {conversation.name}
                        </CardTitle>
                        <StatusIndicator status={conversation.status || 'draft'} />
                      </div>
                      
                      {/* Quick Actions - Always Visible */}
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50 rounded-lg p-3 h-11 w-11"
                          onClick={() => onViewResults?.(conversation)}
                          aria-label={`View results for ${conversation.name}`}
                        >
                          <Eye className="w-5 h-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:bg-green-50 rounded-lg p-3 h-11 w-11"
                          onClick={() => handleShareAgent(conversation)}
                          aria-label={`Share agent ID for ${conversation.name}`}
                          title="Share Agent ID"
                        >
                          <Share2 className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="relative flex-1 flex flex-col p-4 pt-0">
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed flex-1 line-clamp-3">
                      {conversation.about}
                    </p>
                    
                    {/* Additional Stats */}
                    <div className="mb-3 flex-shrink-0">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                        <span className="flex items-center">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          {conversation.sections.reduce((acc, section) => acc + section.intents.length, 0)} intents
                        </span>
                        <span className="flex items-center">
                          <BarChart3 className="w-3 h-3 mr-1" />
                          {conversation.sections.length} sections
                        </span>
                      </div>
                    </div>
                    
                    {/* Simple Section Count Display */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100 leading-relaxed flex-shrink-0">
                      <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(conversation.createdAt).toLocaleDateString()}
                      </span>
                   
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No conversations yet</h3>
                <p className="text-gray-600 mb-6">Create your first conversation flow to get started</p>
                <Button
                  onClick={onOpenForm}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Create First Conversation
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Share Agent Modal */}
      {showShareModal && selectedAgent && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowShareModal(false);
            }
          }}
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 transform animate-in zoom-in-95 duration-300 relative">
            {/* Close Button */}
            <button
              onClick={() => {
                console.log('Close button clicked');
                setShowShareModal(false);
              }}
              className="absolute top-4 right-4 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors duration-200 group z-10"
              aria-label="Close modal"
              type="button"
            >
              <X className="w-4 h-4 text-gray-600 group-hover:text-gray-800" />
            </button>

            {/* Header Section */}
            <div className="text-center mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 via-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Share2 className="w-8 h-8 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Share Conversation Link</h3>
              <p className="text-gray-600 text-sm leading-relaxed">Copy the link to use with external voice applications.</p>
            </div>

            {/* Agent ID Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Conversation Link for Integration
                </label>
              </div>
              <div className="relative group">
                <div className="flex items-center bg-gray-50 border-2 border-gray-200 rounded-xl p-3 transition-all duration-200 group-hover:border-gray-300 group-hover:bg-gray-100/50">
                  <a
                    href={`http://localhost:3000/?agentId=${selectedAgent.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-mono text-blue-700 hover:underline flex-1 break-all pr-3"
                    title="Open agent link"
                  >
                    {`http://localhost:3000/?agentId=${selectedAgent.id}`}
                  </a>
                </div>
              </div>
            </div>

            {/* Integration Instructions */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 mb-6">
              <div className="flex items-center mb-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                  <ExternalLink className="w-3 h-3 text-blue-600" />
                </div>
                <h4 className="font-bold text-blue-900 text-base">Integration Instructions</h4>
              </div>
              <div className="space-y-2">
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                  <p className="text-xs text-blue-800">Redirect to the link above to use our agent in your external voice application</p>
                </div>
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                  <p className="text-xs text-blue-800">The agent is ready to respond to voice interactions</p>
                </div>
                <div className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                  <p className="text-xs text-blue-800">All sections and intents are available</p>
                </div>
              </div>
            </div>

            {/* Status Indicators */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  <span className="text-xs font-medium text-green-800">Agent Active</span>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  <span className="text-xs font-medium text-blue-800">Ready for Integration</span>
                </div>
              </div>
            </div>

            {/* Footer Note */}
            <div className="text-center">
              <p className="text-xs text-gray-500">
                Need help? Contact our support team for integration assistance
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};