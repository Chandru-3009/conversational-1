import React from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { Dashboard } from '@/components/Dashboard';
import { ConversationForm } from '@/components/ConversationForm';
import { ResultsView } from '@/components/ResultsView';
import './styles/voice-animation.css';

const AppContent: React.FC = () => {
  const { currentView, setCurrentView, agents, setCurrentAgent, currentAgent, clearError, loadAgent, loadAgents } = useApp();

  return (
    <div className="min-h-screen">
      {currentView === 'dashboard' ? (
        <Dashboard 
          onOpenForm={() => {
            setCurrentAgent(null); // Clear current agent to start fresh
            clearError(); // Clear any error messages
            setCurrentView('form');
          }}
          conversations={agents}
          onViewResults={(agent) => {
            setCurrentAgent(agent);
            setCurrentView('results');
          }}
        />
      ) : currentView === 'results' && currentAgent ? (
        <ResultsView 
          conversation={{
            ...currentAgent,
            agentName: currentAgent.name,
            objective: currentAgent.about
          }}
          onBackToDashboard={() => setCurrentView('dashboard')}
          onEditConversation={async () => {
            // Refresh agent data from API to ensure we have latest sections/intents
            if (currentAgent?.id) {
              try {
                await loadAgent(currentAgent.id);
                setCurrentView('form');
              } catch (error) {
                console.error('Failed to load agent for editing:', error);
                // Still switch to form view with existing data if API call fails
                setCurrentView('form');
              }
            } else {
              setCurrentView('form');
            }
          }}
        />
      ) : (
        <ConversationForm 
          onGoToDashboard={async () => {
            try {
              // Refresh the agents list to include any newly created agents
              await loadAgents();
            } catch (error) {
              console.error('Failed to refresh agents list:', error);
            }
            setCurrentView('dashboard');
          }}
          onShowResults={() => setCurrentView('results')}
          editingAgent={currentAgent}
        />
      )}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;