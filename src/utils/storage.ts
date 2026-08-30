import type { ChallengeSettings, DailyLog, Rule } from '../types';
import { DEFAULT_RULES } from '../types';

const STORAGE_KEY_SETTINGS = '90days_settings';
const STORAGE_KEY_LOGS = '90days_logs';

// Format Date to YYYY-MM-DD in local time
export const formatDateKey = (date: Date): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// Format Date to DD / MM / YYYY for visual clipboard header
export const formatDateDisplay = (dateStr: string): string => {
  if (!dateStr) return '';
  const [yyyy, mm, dd] = dateStr.split('-');
  return `${dd} / ${mm} / ${yyyy}`;
};

// Calculate Day Number (e.g. Day 16 / 90)
export const calculateDayNumber = (startDateStr: string, currentDateStr: string): number => {
  const start = new Date(startDateStr + 'T00:00:00');
  const current = new Date(currentDateStr + 'T00:00:00');
  const diffTime = current.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
};

export const getDefaultSettings = (): ChallengeSettings => {
  const today = formatDateKey(new Date());
  return {
    startDate: today,
    targetDays: 90,
    theme: 'clipboard',
    creatorName: 'ELIASNOURI.FIT',
    customRules: DEFAULT_RULES
  };
};

export const getStoredSettings = (): ChallengeSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return getDefaultSettings();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultSettings(),
      ...parsed,
      customRules: parsed.customRules?.length ? parsed.customRules : DEFAULT_RULES
    };
  } catch (e) {
    return getDefaultSettings();
  }
};

export const saveSettings = (settings: ChallengeSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
};

export const getStoredLogs = (): Record<string, DailyLog> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOGS);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
};

export const saveLogForDate = (dateKey: string, log: DailyLog): void => {
  try {
    const logs = getStoredLogs();
    logs[dateKey] = log;
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save log', e);
  }
};

export const getLogForDate = (dateKey: string, activeRules: Rule[]): DailyLog => {
  const logs = getStoredLogs();
  const existing = logs[dateKey];
  const enabledRules = activeRules.filter(r => r.enabled);
  
  if (existing) {
    // Recalculate score based on current enabled rules
    const checkedCount = enabledRules.filter(r => existing.checkedRules[r.id]).length;
    const totalCount = enabledRules.length;
    const percentage = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    
    return {
      ...existing,
      score: checkedCount,
      totalRules: totalCount,
      percentage
    };
  }

  return {
    date: dateKey,
    checkedRules: {},
    waterLiters: 0,
    meditationMinutes: 0,
    walkMinutes: 0,
    workoutLog: [],
    notes: '',
    score: 0,
    totalRules: enabledRules.length,
    percentage: 0
  };
};

export const calculateStreak = (logs: Record<string, DailyLog>, activeRules: Rule[]): { currentStreak: number; bestStreak: number } => {
  const dates = Object.keys(logs).sort();
  if (dates.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const enabledRulesCount = activeRules.filter(r => r.enabled).length;
  if (enabledRulesCount === 0) return { currentStreak: 0, bestStreak: 0 };

  let current = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  const todayStr = formatDateKey(new Date());

  // Check streak leading up to today
  let checkDate = new Date();
  
  while (true) {
    const dateStr = formatDateKey(checkDate);
    const log = logs[dateStr];
    
    if (log && log.score >= Math.ceil(enabledRulesCount * 0.8)) { // 80% completion counts for streak
      current++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (dateStr === todayStr) {
      // If today isn't completed yet, check yesterday
      checkDate.setDate(checkDate.getDate() - 1);
      const yesterdayStr = formatDateKey(checkDate);
      const yLog = logs[yesterdayStr];
      if (!yLog || yLog.score < Math.ceil(enabledRulesCount * 0.8)) {
        break;
      }
    } else {
      break;
    }
  }

  // Calculate best streak historically
  const sortedAsc = [...dates].sort();
  sortedAsc.forEach((d) => {
    const log = logs[d];
    if (log && log.score >= Math.ceil(enabledRulesCount * 0.8)) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  });

  return {
    currentStreak: current,
    bestStreak: Math.max(maxStreak, current)
  };
};

export const exportAllData = () => {
  const data = {
    settings: getStoredSettings(),
    logs: getStoredLogs(),
    exportDate: new Date().toISOString(),
    version: '1.0'
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `90_day_challenge_backup_${formatDateKey(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importAllData = (jsonString: string): boolean => {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.settings) {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(parsed.settings));
    }
    if (parsed.logs) {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(parsed.logs));
    }
    return true;
  } catch (e) {
    console.error('Import error', e);
    return false;
  }
};
