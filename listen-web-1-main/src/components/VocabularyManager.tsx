import { useState } from 'react';
import { Word } from '../types';
import { Plus, Trash2, Import } from 'lucide-react';

interface Props {
  words: Word[];
  addWords: (words: Omit<Word, 'id' | 'masteryLevel' | 'mistakesCount'>[]) => void;
  saveWords: (words: Word[]) => void;
}

export default function VocabularyManager({ words, addWords, saveWords }: Props) {
  const [importText, setImportText] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const [isTranslating, setIsTranslating] = useState(false);

  const handleImport = async () => {
    if (!importText.trim()) return;
    
    setIsTranslating(true);
    
    const lines = importText.split('\n');
    const completeWords: { english: string; chinese: string }[] = [];
    const englishOnlyWords: string[] = [];
    
    for (const line of lines) {
      if (!line.trim()) continue;
      
      const delimiterRegex = /[=,\-;\t]+| {2,}/;
      if (delimiterRegex.test(line)) {
        const parts = line.split(delimiterRegex);
        const en = parts[0].trim();
        const zh = parts.slice(1).join(' ').trim();
        if (en && zh) {
          completeWords.push({ english: en, chinese: zh });
        } else if (en) {
          englishOnlyWords.push(en);
        }
      } else {
        const chineseCharIdx = line.search(/[\u4e00-\u9fa5]/);
        if (chineseCharIdx !== -1) {
          const en = line.substring(0, chineseCharIdx).trim();
          const zh = line.substring(chineseCharIdx).trim();
          if (en && zh) {
            completeWords.push({ english: en, chinese: zh });
          } else if (en) {
            englishOnlyWords.push(en);
          }
        } else {
          const en = line.trim();
          if (en) {
            englishOnlyWords.push(en);
          }
        }
      }
    }

    try {
      let translatedWords: { english: string; chinese: string }[] = [];
      
      if (englishOnlyWords.length > 0) {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ words: englishOnlyWords })
        });
        
        if (!response.ok) {
          throw new Error('Translation failed');
        }
        
        const data = await response.json();
        
        if (data.translations && Array.isArray(data.translations)) {
          translatedWords = englishOnlyWords.map((en, index) => ({
            english: en,
            chinese: data.translations[index] || '未知'
          }));
        }
      }
      
      const newWords = [...completeWords, ...translatedWords];

      if (newWords.length > 0) {
        addWords(newWords);
        setImportText('');
        setIsImporting(false);
        alert(`Successfully imported ${newWords.length} words!`);
      } else {
        alert("Format error. Please provide valid words.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during translation. Some words might not have been imported.");
    } finally {
      setIsTranslating(false);
    }
  };

  const removeWord = (id: string) => {
    if (confirm("Are you sure you want to delete this word?")) {
      saveWords(words.filter(w => w.id !== id));
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Vocabulary Manager</h2>
        <button 
          onClick={() => setIsImporting(!isImporting)}
          className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-indigo-100 transition-colors"
        >
          <Import className="w-4 h-4" />
          Batch Import
        </button>
      </div>

      {isImporting && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 mb-1">Batch Import</h3>
            <p className="text-sm text-slate-500 mb-2">Paste your words. Format: English - Chinese (or just English to auto-translate)</p>
            <textarea 
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full h-32 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-mono"
              placeholder={'apple - 苹果\nbanana = 香蕉\ncat, 猫\ndog'}
              disabled={isTranslating}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button 
              onClick={() => setIsImporting(false)}
              disabled={isTranslating}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={handleImport}
              disabled={isTranslating}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {isTranslating ? 'Processing...' : 'Import Words'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">English</th>
                <th className="px-6 py-4 font-medium">Chinese</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Mastery</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Mistakes</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {words.map(word => (
                <tr key={word.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{word.english}</td>
                  <td className="px-6 py-4 text-slate-600">{word.chinese}</td>
                  <td className="px-6 py-4">
                    <span className={word.masteryLevel >= 3 ? "text-emerald-500 font-medium" : "text-slate-400"}>
                      {word.masteryLevel >= 3 ? 'Mastered' : 'Not Mastered'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-rose-500">{word.mistakesCount > 0 ? word.mistakesCount : '-'}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => removeWord(word.id)}
                      className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {words.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No words found. Try adding some vocabulary!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
