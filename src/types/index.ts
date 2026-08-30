export interface Rule {
  id: string;
  text: string;
  category?: 'mind' | 'body' | 'diet' | 'habit';
  enabled: boolean;
}

export interface WorkoutSet {
  id: string;
  exercise: string;
  sets: number;
  reps: number;
  weightKg?: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  checkedRules: Record<string, boolean>; // ruleId -> boolean
  waterLiters?: number;
  meditationMinutes?: number;
  walkMinutes?: number;
  workoutLog?: WorkoutSet[];
  notes?: string;
  score: number;
  totalRules: number;
  percentage: number;
}

export interface ChallengeSettings {
  startDate: string; // YYYY-MM-DD
  targetDays: number;
  theme: 'clipboard' | 'modern' | 'minimal';
  creatorName: string;
  customRules: Rule[];
}

export const DEFAULT_RULES: Rule[] = [
  { id: '1', text: 'No Porn', category: 'mind', enabled: true },
  { id: '2', text: 'No Masturbation', category: 'body', enabled: true },
  { id: '3', text: 'No Added Sugar', category: 'diet', enabled: true },
  { id: '4', text: 'No Fast Food', category: 'diet', enabled: true },
  { id: '5', text: 'Sleep 7-9 Hours', category: 'body', enabled: true },
  { id: '6', text: 'Complete Today\'s Workout', category: 'body', enabled: true },
  { id: '7', text: 'Drink 2-3 Liters of Water', category: 'diet', enabled: true },
  { id: '8', text: 'Walk Backward for 5 Minutes', category: 'body', enabled: true },
  { id: '9', text: '10 Minutes of Meditation', category: 'mind', enabled: true },
  { id: '10', text: 'Log Every Working Set', category: 'habit', enabled: true },
  { id: '11', text: 'Social Media Under 3 Hours', category: 'mind', enabled: true }
];
