import { useState } from 'react';
import { AppProvider, useApp } from './AppContext';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Courses } from './components/Courses';
import { StudyTracker } from './components/StudyTracker';
import { Insights } from './components/Insights';
import { Reports } from './components/Reports';

function AppContent() {
  const { isLoggedIn } = useApp();
  const [currentView, setCurrentView] = useState('dashboard');

  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'courses' && <Courses />}
          {currentView === 'study' && <StudyTracker />}
          {currentView === 'insights' && <Insights />}
          {currentView === 'reports' && <Reports />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}