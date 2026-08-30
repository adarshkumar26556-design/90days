import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ClipboardCard } from './components/ClipboardCard';
import { NinetyDayGrid } from './components/NinetyDayGrid';
import { HabitToolsModal } from './components/HabitToolsModal';
import { RuleManagerModal } from './components/RuleManagerModal';
import { ShareCardModal } from './components/ShareCardModal';
import type { ChallengeSettings, DailyLog } from './types';
import {
  formatDateKey,
  getLogForDate,
  getStoredLogs,
  getStoredSettings,
  saveLogForDate,
  saveSettings,
  calculateStreak
} from './utils/storage';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<ChallengeSettings>(getStoredSettings());
  const [currentDateStr, setCurrentDateStr] = useState<string>(formatDateKey(new Date()));
  const [currentLog, setCurrentLog] = useState<DailyLog>(() =>
    getLogForDate(formatDateKey(new Date()), getStoredSettings().customRules)
  );

  // Modal Visibility
  const [isRuleManagerOpen, setIsRuleManagerOpen] = useState(false);
  const [isHabitToolsOpen, setIsHabitToolsOpen] = useState(false);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);

  // Apply Theme attribute to HTML element on load & change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Sync log whenever date or rules change
  useEffect(() => {
    const updated = getLogForDate(currentDateStr, settings.customRules);
    setCurrentLog(updated);
  }, [currentDateStr, settings.customRules]);

  const handleUpdateSettings = (newSettings: ChallengeSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleToggleRule = (ruleId: string) => {
    const activeRules = settings.customRules.filter((r) => r.enabled);
    const nextChecked = {
      ...currentLog.checkedRules,
      [ruleId]: !currentLog.checkedRules[ruleId]
    };

    const checkedCount = activeRules.filter((r) => nextChecked[r.id]).length;
    const totalRules = activeRules.length;
    const percentage = totalRules > 0 ? Math.round((checkedCount / totalRules) * 100) : 0;

    const updatedLog: DailyLog = {
      ...currentLog,
      checkedRules: nextChecked,
      score: checkedCount,
      totalRules,
      percentage
    };

    setCurrentLog(updatedLog);
    saveLogForDate(currentDateStr, updatedLog);
  };

  const handleCheckAll = () => {
    const activeRules = settings.customRules.filter((r) => r.enabled);
    const nextChecked: Record<string, boolean> = {};
    activeRules.forEach((r) => {
      nextChecked[r.id] = true;
    });

    const updatedLog: DailyLog = {
      ...currentLog,
      checkedRules: nextChecked,
      score: activeRules.length,
      totalRules: activeRules.length,
      percentage: 100
    };

    setCurrentLog(updatedLog);
    saveLogForDate(currentDateStr, updatedLog);
  };

  const handleResetToday = () => {
    const activeRules = settings.customRules.filter((r) => r.enabled);
    const updatedLog: DailyLog = {
      ...currentLog,
      checkedRules: {},
      score: 0,
      totalRules: activeRules.length,
      percentage: 0
    };

    setCurrentLog(updatedLog);
    saveLogForDate(currentDateStr, updatedLog);
  };

  const handleUpdateLogFromModal = (updatedLog: DailyLog) => {
    setCurrentLog(updatedLog);
    saveLogForDate(currentDateStr, updatedLog);
  };

  const logs = getStoredLogs();
  const activeRules = settings.customRules.filter((r) => r.enabled);
  const { currentStreak } = calculateStreak(logs, activeRules);

  const handleRefreshData = () => {
    const s = getStoredSettings();
    setSettings(s);
    setCurrentLog(getLogForDate(currentDateStr, s.customRules));
  };

  return (
    <div className="app-container">
      {/* Top Header & Navigation */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        currentDateStr={currentDateStr}
        onDateChange={setCurrentDateStr}
        currentStreak={currentStreak}
        onOpenRuleManager={() => setIsRuleManagerOpen(true)}
        onOpenHabitTools={() => setIsHabitToolsOpen(true)}
        onOpenShareCard={() => setIsShareCardOpen(true)}
        onRefreshData={handleRefreshData}
      />

      {/* Main App Grid: Clipboard Card on Left, 90-Day Grid & Stats on Right */}
      <main className="main-layout">
        <ClipboardCard
          settings={settings}
          log={currentLog}
          currentDateStr={currentDateStr}
          onToggleRule={handleToggleRule}
          onCheckAll={handleCheckAll}
          onResetToday={handleResetToday}
          cardRef={cardRef}
        />

        <NinetyDayGrid
          settings={settings}
          currentDateStr={currentDateStr}
          onSelectDate={setCurrentDateStr}
          activeRules={activeRules}
        />
      </main>

      {/* Modals */}
      <HabitToolsModal
        isOpen={isHabitToolsOpen}
        onClose={() => setIsHabitToolsOpen(false)}
        log={currentLog}
        onUpdateLog={handleUpdateLogFromModal}
      />

      <RuleManagerModal
        isOpen={isRuleManagerOpen}
        onClose={() => setIsRuleManagerOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <ShareCardModal
        isOpen={isShareCardOpen}
        onClose={() => setIsShareCardOpen(false)}
        cardRef={cardRef}
        dateStr={currentDateStr}
      />
    </div>
  );
};

export default App;
