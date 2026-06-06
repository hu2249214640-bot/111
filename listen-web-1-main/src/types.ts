export interface Word {
  id: string;
  english: string;
  chinese: string;
  masteryLevel: number; // 0 to 3 (3 means mastered)
  mistakesCount: number;
  lastPracticed?: number;
}

export interface DailyStat {
  date: string; // YYYY-MM-DD
  practiced: number;
  correct: number;
}

export type ViewState = 'dashboard' | 'practice' | 'practice-mistakes' | 'manage' | 'stats';
