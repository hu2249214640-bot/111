import { DailyStat, Word } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface Props {
  words: Word[];
  history: DailyStat[];
}

export default function StatsReport({ words, history }: Props) {
  const chartData = history.slice(-14).map(h => ({ // Last 14 days
    date: h.date.split('-').slice(1).join('/'), // MM/DD
    practiced: h.practiced,
    correct: h.correct
  }));

  const masteryGroups = [
    { name: 'Not Mastered (未掌握)', count: words.filter(w => w.masteryLevel < 3).length, fill: '#cbd5e1' },
    { name: 'Mastered (已掌握)', count: words.filter(w => w.masteryLevel >= 3).length, fill: '#10b981' },
  ];

  return (
    <div className="space-y-8 fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Progress Report</h2>
        <p className="text-slate-500 mt-1">Track your listening review progress over time.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="font-bold text-slate-900 mb-6">Recent Activity (Words Practiced)</h3>
          <div className="flex-1 w-full h-64 min-h-[250px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="practiced" name="Total Practiced" fill="#818cf8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="correct" name="Correct Hits" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No practice data yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="font-bold text-slate-900 mb-6">Mastery Distribution</h3>
          <div className="flex-1 flex flex-col justify-center gap-4">
            {masteryGroups.map(group => (
              <div key={group.name} className="flex items-center gap-4">
                <div className="w-32 text-sm text-slate-600 font-medium">{group.name}</div>
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${words.length > 0 ? (group.count / words.length) * 100 : 0}%`, backgroundColor: group.fill }}
                  />
                </div>
                <div className="w-8 text-right text-sm font-medium text-slate-900">{group.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
