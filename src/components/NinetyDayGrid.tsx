import React from 'react';
import { Flame, Trophy, Calendar } from 'lucide-react';
import type { ChallengeSettings, DailyLog, Rule } from '../types';
import { calculateDayNumber, calculateStreak, formatDateKey, getStoredLogs } from '../utils/storage';

interface NinetyDayGridProps {
  settings: ChallengeSettings;
  currentDateStr: string;
  onSelectDate: (dateStr: string) => void;
  activeRules: Rule[];
}

export const NinetyDayGrid: React.FC<NinetyDayGridProps> = ({
  settings,
  currentDateStr,
  onSelectDate,
  activeRules
}) => {
  const logs = getStoredLogs();
  const { currentStreak, bestStreak } = calculateStreak(logs, activeRules);

  const currentDayNum = calculateDayNumber(settings.startDate, currentDateStr);
  const startDateObj = new Date(settings.startDate + 'T00:00:00');

  // Build 90 day array
  const dayBoxes = Array.from({ length: settings.targetDays }, (_, index) => {
    const dayIndex = index + 1;
    const dateObj = new Date(startDateObj);
    dateObj.setDate(startDateObj.getDate() + index);
    const dateKey = formatDateKey(dateObj);
    const log: DailyLog | undefined = logs[dateKey];

    let status: 'completed' | 'partial' | 'empty' = 'empty';
    if (log && log.totalRules > 0) {
      if (log.percentage >= 90) {
        status = 'completed';
      } else if (log.score > 0) {
        status = 'partial';
      }
    }

    return {
      dayNumber: dayIndex,
      dateKey,
      status,
      isCurrent: dayIndex === currentDayNum
    };
  });

  return (
    <div className="sidebar-panel">
      {/* Streak Widget Card */}
      <div className="widget-card">
        <h3 className="widget-title">
          <Flame color="#f97316" fill="#f97316" size={20} />
          Challenge Streaks
        </h3>
        <div className="streak-box">
          <div className="streak-stat">
            <div className="streak-value" style={{ color: '#f97316' }}>
              {currentStreak} <span style={{ fontSize: '1rem' }}>days</span>
            </div>
            <div className="streak-label">CURRENT STREAK</div>
          </div>
          <div className="streak-stat">
            <div className="streak-value" style={{ color: '#10b981' }}>
              <Trophy size={18} color="#10b981" />
              {bestStreak}
            </div>
            <div className="streak-label">BEST STREAK</div>
          </div>
        </div>
      </div>

      {/* 90-Day Matrix Card */}
      <div className="widget-card">
        <h3 className="widget-title">
          <Calendar size={20} color="#3b82f6" />
          90-Day Progress Grid
        </h3>

        <div className="matrix-grid">
          {dayBoxes.map((box) => (
            <button
              key={box.dayNumber}
              className={`matrix-cell ${box.status} ${box.isCurrent ? 'current' : ''}`}
              onClick={() => onSelectDate(box.dateKey)}
              title={`Day ${box.dayNumber} (${box.dateKey}) - ${box.status}`}
            >
              {box.dayNumber}
            </button>
          ))}
        </div>

        <div className="matrix-legend">
          <div>
            <span className="legend-dot" style={{ background: '#10b981' }} />
            Done (90%+)
          </div>
          <div>
            <span className="legend-dot" style={{ background: '#f59e0b' }} />
            Partial
          </div>
          <div>
            <span className="legend-dot" style={{ background: 'var(--bg-card)', border: '1px solid #475569' }} />
            Empty
          </div>
        </div>
      </div>
    </div>
  );
};
