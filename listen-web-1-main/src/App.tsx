import { useState } from 'react';
import { useData } from './hooks/useData';
import { ViewState } from './types';
import Dashboard from './components/Dashboard';
import Practice from './components/Practice';
import VocabularyManager from './components/VocabularyManager';
import StatsReport from './components/StatsReport';
import { Headphones, BookOpen, BarChart3, Settings, Play } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const { words, history, isLoaded, addWords, updateWordProgress, saveWords } = useData();
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  if (!isLoaded) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800">Loading...</div>;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Headphones },
    { id: 'manage', label: 'Vocabulary', icon: BookOpen },
    { id: 'stats', label: 'Statistics', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar / Bottom Nav on mobile */}
      <nav className="w-full md:w-64 bg-white border-b md:border-r border-slate-200 p-4 md:min-h-screen flex md:flex-col fixed md:sticky top-auto bottom-0 md:top-0 z-50 order-2 md:order-1">
        <div className="hidden md:flex items-center gap-2 mb-8 px-2 text-indigo-600">
          <Play className="w-6 h-6 fill-current" />
          <h1 className="text-xl font-bold">ListeningReview</h1>
        </div>
        <div className="flex justify-around md:flex-col gap-2 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id || (item.id === 'dashboard' && currentView.startsWith('practice'));
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as ViewState)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium w-full md:w-auto md:justify-start justify-center flex-col md:flex-row",
                  isActive 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] md:text-sm">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 order-1 md:order-2 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto h-full">
          {currentView === 'dashboard' && <Dashboard onNav={setCurrentView} words={words} history={history} />}
          {currentView === 'practice' && <Practice onNav={setCurrentView} words={words} updateWordProgress={updateWordProgress} mode="all" />}
          {currentView === 'practice-mistakes' && <Practice onNav={setCurrentView} words={words} updateWordProgress={updateWordProgress} mode="mistakes" />}
          {currentView === 'manage' && <VocabularyManager words={words} addWords={addWords} saveWords={saveWords} />}
          {currentView === 'stats' && <StatsReport words={words} history={history} />}
        </div>
      </main>
    </div>
  );
}
