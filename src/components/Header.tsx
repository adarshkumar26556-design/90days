import React from 'react';
import { Flame, Moon, Sun, Download, Upload, Settings, Dumbbell, Share2, Calendar } from 'lucide-react';
import type { ChallengeSettings } from '../types';
import { exportAllData, importAllData } from '../utils/storage';

interface HeaderProps {
  settings: ChallengeSettings;
  onUpdateSettings: (newSettings: ChallengeSettings) => void;
  currentDateStr: string;
  onDateChange: (dateStr: string) => void;
  currentStreak: number;
  onOpenRuleManager: () => void;
  onOpenHabitTools: () => void;
  onOpenShareCard: () => void;
  onRefreshData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  currentDateStr,
  onDateChange,
  currentStreak,
  onOpenRuleManager,
  onOpenHabitTools,
  onOpenShareCard,
  onRefreshData
}) => {

  const toggleTheme = () => {
    const nextTheme: 'clipboard' | 'modern' = settings.theme === 'clipboard' ? 'modern' : 'clipboard';
    const updated: ChallengeSettings = { ...settings, theme: nextTheme };
    onUpdateSettings(updated);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content && importAllData(content)) {
          alert('Data imported successfully!');
          onRefreshData();
        } else {
          alert('Invalid backup file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleTodayClick = () => {
    const today = new Date().toISOString().split('T')[0];
    onDateChange(today);
  };

  const handlePrevDay = () => {
    const d = new Date(currentDateStr + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    onDateChange(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(currentDateStr + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    onDateChange(d.toISOString().split('T')[0]);
  };

  return (
    <header className="header-bar">
      <div className="brand-title">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Flame size={28} color="#f97316" fill="#f97316" />
          <div>
            <h1>90 DAY CHALLENGE</h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Zero Login • Saved in Browser • {currentStreak} Day Streak 🔥
            </div>
          </div>
        </div>
      </div>

      {/* Date Ribbon Navigation */}
      <div className="date-selector-container">
        <button className="date-btn" onClick={handlePrevDay} title="Previous Day">
          &lt;
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Calendar size={18} color="#3b82f6" />
          <input
            type="date"
            className="current-date-picker"
            value={currentDateStr}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </div>
        <button className="date-btn" onClick={handleNextDay} title="Next Day">
          &gt;
        </button>
        <button className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={handleTodayClick}>
          Today
        </button>
      </div>

      {/* Control Buttons */}
      <div className="header-actions">
        <button className="btn" onClick={onOpenHabitTools} title="Quick Habit Utilities (Timers, Water, Workout)">
          <Dumbbell size={16} />
          <span>Tools</span>
        </button>

        <button className="btn" onClick={onOpenRuleManager} title="Customize Rules">
          <Settings size={16} />
          <span>Rules</span>
        </button>

        <button className="btn" onClick={onOpenShareCard} title="Shareable Card">
          <Share2 size={16} color="#10b981" />
          <span>Share</span>
        </button>

        <button className="btn" onClick={toggleTheme} title="Toggle Theme">
          {settings.theme === 'clipboard' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{settings.theme === 'clipboard' ? 'Dark Mode' : 'Paper Mode'}</span>
        </button>

        <button className="btn" onClick={exportAllData} title="Export Backup">
          <Download size={16} />
        </button>

        <label className="btn" style={{ cursor: 'pointer' }} title="Import Backup">
          <Upload size={16} />
          <input type="file" accept=".json" onChange={handleImportFile} style={{ display: 'none' }} />
        </label>
      </div>
    </header>
  );
};
