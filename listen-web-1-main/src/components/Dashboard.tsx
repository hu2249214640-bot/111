import { Play, AlertCircle } from 'lucide-react';
import { Word, DailyStat, ViewState } from '../types';

interface DashboardProps {
  onNav: (view: ViewState) => void;
  words: Word[];
  history: DailyStat[];
}

export default function Dashboard({ onNav, words, history }: DashboardProps) {
  const totalWords = words.length;
  const masteredWords = words.filter(w => w.masteryLevel >= 3).length;
  const mistakeWords = words.filter(w => w.mistakesCount > 0 && w.masteryLevel < 3).length;
  const unmasteredWords = totalWords - masteredWords;
  
  const today = new Date().toISOString().split('T')[0];
  const todayStat = history.find(h => h.date === today);

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back!</h2>
        <p className="text-slate-500 mt-2">Ready to improve your English listening skills?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Main Practice Action */}
        <button 
          onClick={() => unmasteredWords > 0 && onNav('practice')}
          className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-4 transition-transform shadow-sm
            ${unmasteredWords > 0
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
        >
          <div className={`${unmasteredWords > 0 ? 'bg-white/20' : 'bg-slate-200'} p-4 rounded-full`}>
            <Play className={`w-8 h-8 ${unmasteredWords > 0 ? 'fill-current' : ''}`} />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold">Start Practice</h3>
            <p className={unmasteredWords > 0 ? "text-indigo-100 mt-1" : "mt-1 opacity-80"}>
              {unmasteredWords > 0 ? `Review ${unmasteredWords} un-mastered words` : 'All words mastered!'}
            </p>
          </div>
        </button>

        {/* Mistakes Review Action */}
        <button 
          onClick={() => mistakeWords > 0 && onNav('practice-mistakes')}
          className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-4 transition-transform shadow-sm
            ${mistakeWords > 0 
              ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 hover:scale-[1.02] active:scale-[0.98] cursor-pointer' 
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
        >
          <div className={`${mistakeWords > 0 ? 'bg-rose-200' : 'bg-slate-200'} p-4 rounded-full`}>
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold">Review Mistakes</h3>
            <p className="mt-1 opacity-80">{mistakeWords} words to review</p>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium mb-1">Total Words</p>
          <p className="text-2xl font-bold text-slate-900">{totalWords}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium mb-1">Mastered</p>
          <p className="text-2xl font-bold text-emerald-600">{masteredWords}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium mb-1">Practiced Today</p>
          <p className="text-2xl font-bold text-indigo-600">{todayStat?.practiced || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium mb-1">Accuracy Today</p>
          <p className="text-2xl font-bold text-sky-600">
            {todayStat && todayStat.practiced > 0 
              ? Math.round((todayStat.correct / todayStat.practiced) * 100) 
              : 0}%
          </p>
        </div>
      </div>
    </div>
  );
}
