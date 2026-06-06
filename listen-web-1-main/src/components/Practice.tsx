import { useState, useEffect, useMemo, useRef, FormEvent } from 'react';
import { Word, ViewState } from '../types';
import { playWord } from '../lib/audio';
import { Play, RotateCcw, Volume2, ArrowRight, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import { cn, getEditDistance } from '../lib/utils';
import { COMMON_DICTIONARY } from '../lib/dictionary';

interface Props {
  onNav: (view: ViewState) => void;
  words: Word[];
  updateWordProgress: (id: string, meaningCorrect: boolean, spellingCorrect: boolean) => void;
  mode: 'all' | 'mistakes';
}

export default function Practice({ onNav, words, updateWordProgress, mode }: Props) {
  const [speed, setSpeed] = useState<number>(1.0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [step, setStep] = useState<'meaning' | 'spelling' | 'result'>('meaning');
  
  // Results for current word
  const [meaningCorrect, setMeaningCorrect] = useState<boolean | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingCorrect, setSpellingCorrect] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const practiceList = useMemo(() => {
    let list = mode === 'all' 
      ? words.filter(w => w.masteryLevel < 3)
      : words.filter(w => w.mistakesCount > 0 && w.masteryLevel < 3);
    return list.sort(() => Math.random() - 0.5); // Simple shuffle
  }, [words, mode]);

  const currentWord = practiceList[currentIndex];

  const options = useMemo(() => {
    if (!currentWord) return [];
    
    // Combine user's vocabulary and our common dictionary for more distractor options
    const allKnownWords = [...words.map(w => ({ en: w.english, zh: w.chinese })), ...COMMON_DICTIONARY];
    
    // Filter out the current word exactly to prevent duplicate meanings
    const otherWords = allKnownWords.filter(w => 
      w.en.toLowerCase() !== currentWord.english.toLowerCase() && 
      w.zh !== currentWord.chinese
    );

    // Remove true duplicates in meanings from our pool
    const uniqueOtherWords = Array.from(new Map(otherWords.map(item => [item.zh, item])).values());

    const wordsWithDistance = uniqueOtherWords.map(w => ({
      chinese: w.zh,
      distance: getEditDistance(currentWord.english.toLowerCase(), w.en.toLowerCase())
    }));
    
    // Sort by smallest distance meaning more similar spelling/pronunciation
    wordsWithDistance.sort((a, b) => a.distance - b.distance);
    
    const candidates = wordsWithDistance.slice(0, 15).map(w => w.chinese);
    const shuffledDistractors = candidates.sort(() => Math.random() - 0.5).slice(0, 3);
    
    return [currentWord.chinese, ...shuffledDistractors].sort(() => Math.random() - 0.5);
  }, [currentWord, words]);

  // Auto play audio when seeing new word
  useEffect(() => {
    if (step === 'meaning' && currentWord) {
      playAudio();
    }
  }, [currentIndex, step, currentWord]);

  // Focus input when entering spelling
  useEffect(() => {
    if (step === 'spelling') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [step]);

  const playAudio = () => {
    if (currentWord) playWord(currentWord.english, speed);
  };

  const handleMeaningSelect = (option: string) => {
    if (meaningCorrect !== null) return; // Prevent double click
    
    setSelectedOption(option);
    const isCorrect = option === currentWord.chinese;
    setMeaningCorrect(isCorrect);
    
    setTimeout(() => {
      setStep('spelling');
      playAudio(); // play again when spelling
    }, 1200);
  };

  const handleSpellingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!spellingInput.trim()) return;
    
    const isCorrect = spellingInput.trim().toLowerCase() === currentWord.english.toLowerCase();
    setSpellingCorrect(isCorrect);
    setStep('result');
  };

  const handleNext = () => {
    updateWordProgress(currentWord.id, meaningCorrect!, spellingCorrect!);
    
    // reset for next word
    setStep('meaning');
    setMeaningCorrect(null);
    setSelectedOption(null);
    setSpellingInput('');
    setSpellingCorrect(null);
    setCurrentIndex(prev => prev + 1);
  };

  if (!currentWord) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-sm text-center border border-slate-100 fade-in mt-12">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Session Complete!</h2>
        <p className="text-slate-500 mb-8">You've finished the review queue.</p>
        <button onClick={() => onNav('dashboard')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors">
          Back to Dashboard
        </button>
      </div>
    );
  }

  const progressPercent = (currentIndex / practiceList.length) * 100;

  return (
    <div className="max-w-xl mx-auto space-y-6 fade-in pt-4">
      <div className="flex justify-between items-center px-2 mb-2">
        <button onClick={() => onNav('dashboard')} className="p-2 -ml-2 text-slate-400 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h2 className="text-lg font-bold text-slate-900">
            {mode === 'mistakes' ? 'Mistakes Review' : 'Listening Practice'}
          </h2>
          <p className="text-sm text-slate-500">{currentIndex + 1} of {practiceList.length} words</p>
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1">
          {[0.5, 0.8, 1.0, 1.5].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={cn("px-3 py-1 text-xs font-medium rounded-md transition-colors", speed === s ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-900")}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-10 text-center min-h-[400px] flex flex-col items-center">
        
        {/* Audio Button */}
        <button 
          onClick={playAudio}
          className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-colors mb-8 shrink-0"
        >
          <Volume2 className="w-10 h-10" />
        </button>

        {/* Step 1: Meaning Selection */}
        {step === 'meaning' && (
          <div className="w-full flex-1 flex flex-col gap-3 fade-in mt-4">
            <p className="text-slate-400 text-sm mb-2 font-medium">Select the meaning</p>
            {options.map(option => {
              const isSelected = selectedOption === option;
              const isCorrectOpt = option === currentWord.chinese;
              let btnClass = "border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer";
              
              if (meaningCorrect !== null) {
                if (isCorrectOpt) {
                  btnClass = "bg-emerald-50 border-emerald-500 text-emerald-700";
                } else if (isSelected && !isCorrectOpt) {
                  btnClass = "bg-rose-50 border-rose-500 text-rose-700";
                } else {
                  btnClass = "border-slate-100 text-slate-300 opacity-50";
                }
              }

              return (
                <button
                  key={option}
                  onClick={() => handleMeaningSelect(option)}
                  disabled={meaningCorrect !== null}
                  className={cn("w-full p-4 border-2 rounded-xl text-lg font-medium transition-all text-left", btnClass)}
                >
                  {option}
                </button>
              )
            })}
          </div>
        )}

        {/* Step 2: Spelling */}
        {step === 'spelling' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center fade-in">
            <p className="text-slate-900 font-bold text-xl mb-6">{currentWord.chinese}</p>
            <form onSubmit={handleSpellingSubmit} className="w-full relative">
              <input 
                ref={inputRef}
                type="text" 
                value={spellingInput}
                onChange={e => setSpellingInput(e.target.value)}
                placeholder="Type what you hear..."
                className="w-full text-center text-2xl p-4 border-b-2 border-slate-200 focus:border-indigo-500 focus:outline-none bg-transparent transition-colors"
                autoComplete="off"
                autoCorrect="off" 
                spellCheck="false"
              />
              <button type="submit" className="mt-8 bg-slate-900 hover:bg-slate-800 text-white w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2">
                Submit Spelling <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Step 3: Result Summary */}
        {step === 'result' && (
          <div className="w-full flex-1 flex flex-col items-center justify-center fade-in mt-4 space-y-6">
            <h3 className="text-3xl font-bold text-slate-900">{currentWord.english}</h3>
            <p className="text-lg text-slate-500">{currentWord.chinese}</p>
            
            <div className="flex gap-8 justify-center my-6">
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2 font-medium">Meaning</div>
                {meaningCorrect ? <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" /> : <XCircle className="w-8 h-8 text-rose-500 mx-auto" />}
              </div>
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2 font-medium">Spelling</div>
                {spellingCorrect ? <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" /> : <XCircle className="w-8 h-8 text-rose-500 mx-auto" />}
              </div>
            </div>

            <div className="bg-slate-50 text-slate-600 text-sm py-2 px-4 rounded-lg">
              {meaningCorrect && spellingCorrect ? "Perfect! Marked as Mastered. 🌟" : "Needs review. Marked as Not Mastered. 📓"}
            </div>

            <button onClick={handleNext} className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white w-full py-4 rounded-xl font-medium">
              Next Word
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
