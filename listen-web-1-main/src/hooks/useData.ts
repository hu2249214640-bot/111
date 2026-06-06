import { useState, useEffect } from 'react';
import { Word, DailyStat } from '../types';

const INITIAL_WORDS: Word[] = [
  { id: '1', english: 'apple', chinese: '苹果', masteryLevel: 0, mistakesCount: 0 },
  { id: '2', english: 'book', chinese: '书', masteryLevel: 0, mistakesCount: 0 },
  { id: '3', english: 'computer', chinese: '电脑', masteryLevel: 0, mistakesCount: 0 },
  { id: '4', english: 'student', chinese: '学生', masteryLevel: 0, mistakesCount: 0 },
  { id: '5', english: 'teacher', chinese: '老师', masteryLevel: 0, mistakesCount: 0 },
  { id: '6', english: 'university', chinese: '大学', masteryLevel: 0, mistakesCount: 0 },
  { id: '7', english: 'mountain', chinese: '山', masteryLevel: 0, mistakesCount: 0 },
  { id: '8', english: 'river', chinese: '河流', masteryLevel: 0, mistakesCount: 0 },
];

export function useData() {
  const [words, setWords] = useState<Word[]>([]);
  const [history, setHistory] = useState<DailyStat[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedWords = localStorage.getItem('listening_words');
    const storedHistory = localStorage.getItem('listening_history');
    
    if (storedWords) {
      setWords(JSON.parse(storedWords));
    } else {
      setWords(INITIAL_WORDS);
    }

    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }

    setIsLoaded(true);
  }, []);

  const saveWords = (newWords: Word[]) => {
    setWords(newWords);
    localStorage.setItem('listening_words', JSON.stringify(newWords));
  };

  const saveHistory = (newHistory: DailyStat[]) => {
    setHistory(newHistory);
    localStorage.setItem('listening_history', JSON.stringify(newHistory));
  };

  const addWords = (newWordsToAdd: Omit<Word, 'id' | 'masteryLevel' | 'mistakesCount'>[]) => {
    const newWords: Word[] = newWordsToAdd.map((w) => ({
      ...w,
      id: Math.random().toString(36).substring(2, 9),
      masteryLevel: 0,
      mistakesCount: 0,
    }));
    saveWords([...words, ...newWords]);
  };

  const updateWordProgress = (id: string, isCorrect: boolean, isSpellingCorrect?: boolean) => {
    const updated = words.map(w => {
      if (w.id === id) {
        let newMastery = w.masteryLevel;
        let newMistakes = w.mistakesCount;
        
        if (isCorrect && isSpellingCorrect) {
          // Both meaning and spelling correct increases mastery
          newMastery = 3;
        } else {
          // Mark mistake if either is wrong
          newMastery = 0;
          newMistakes += 1;
        }

        return {
          ...w,
          masteryLevel: newMastery,
          mistakesCount: newMistakes,
          lastPracticed: Date.now()
        };
      }
      return w;
    });
    saveWords(updated);

    // Update history
    const today = new Date().toISOString().split('T')[0];
    let newHistory = [...history];
    const todayStat = newHistory.find(h => h.date === today);
    const correctCountAdd = (isCorrect && isSpellingCorrect) ? 1 : 0;
    
    if (todayStat) {
      todayStat.practiced += 1;
      todayStat.correct += correctCountAdd;
    } else {
      newHistory.push({ date: today, practiced: 1, correct: correctCountAdd });
    }
    saveHistory(newHistory);
  };

  const resetProgress = () => {
    const reset = words.map(w => ({ ...w, masteryLevel: 0, mistakesCount: 0 }));
    saveWords(reset);
    saveHistory([]);
  };

  return {
    words,
    history,
    isLoaded,
    addWords,
    updateWordProgress,
    saveWords,
    resetProgress
  };
}
