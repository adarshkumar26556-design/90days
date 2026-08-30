import React from 'react';
import confetti from 'canvas-confetti';
import { Check, Star } from 'lucide-react';
import type { ChallengeSettings, DailyLog } from '../types';
import { calculateDayNumber, formatDateDisplay } from '../utils/storage';

interface ClipboardCardProps {
  settings: ChallengeSettings;
  log: DailyLog;
  currentDateStr: string;
  onToggleRule: (ruleId: string) => void;
  onCheckAll: () => void;
  onResetToday: () => void;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

export const ClipboardCard: React.FC<ClipboardCardProps> = ({
  settings,
  log,
  currentDateStr,
  onToggleRule,
  onCheckAll,
  onResetToday,
  cardRef
}) => {
  const activeRules = settings.customRules.filter((r) => r.enabled);
  const dayNum = calculateDayNumber(settings.startDate, currentDateStr);

  const handleCircleClick = (ruleId: string) => {
    const isCurrentlyChecked = !!log.checkedRules[ruleId];
    onToggleRule(ruleId);

    // If this toggle completes the whole checklist, trigger celebratory confetti!
    if (!isCurrentlyChecked) {
      const willBeCheckedCount = activeRules.filter(
        (r) => r.id === ruleId || log.checkedRules[r.id]
      ).length;
      if (willBeCheckedCount === activeRules.length && activeRules.length > 0) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }
  };

  return (
    <div className="clipboard-wrapper" ref={cardRef}>
      {/* Clip top element */}
      <div className="clipboard-clip">
        <div className="clip-screw" />
        <div className="clip-grip" />
        <div className="clip-screw" />
      </div>

      {/* Paper content sheet */}
      <div className="paper-sheet">
        <header className="paper-header">
          <div className="paper-title-row">
            <div className="challenge-title-box">
              <h2>90 DAY CHALLENGE</h2>
              <div className="star-divider">
                <Star size={14} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={14} fill="currentColor" />
              </div>
              <div className="day-badge-large">
                Day {dayNum} / {settings.targetDays}
              </div>
            </div>

            <div className="meta-stats-box">
              <div className="meta-stat-item">
                <span>Date :</span>
                <span>{formatDateDisplay(currentDateStr)}</span>
              </div>
              <div className="meta-stat-item">
                <span>Score :</span>
                <span style={{ fontWeight: log.score === activeRules.length ? 800 : 700 }}>
                  {log.score} / {activeRules.length}
                </span>
              </div>
              <div className="meta-stat-item">
                <span>Percentage :</span>
                <span>{log.percentage}%</span>
              </div>
            </div>
          </div>
        </header>

        <h3 className="rules-section-title">RULES CHECKLIST</h3>

        <div className="checklist-container">
          {activeRules.map((rule, idx) => {
            const isChecked = !!log.checkedRules[rule.id];
            return (
              <div
                key={rule.id}
                className={`rule-item-row ${isChecked ? 'completed' : ''}`}
                onClick={() => handleCircleClick(rule.id)}
                style={{ cursor: 'pointer' }}
              >
                <div className="rule-number-and-text">
                  <span className="rule-index">{idx + 1}.</span>
                  <span className="rule-text">{rule.text}</span>
                </div>

                <button
                  type="button"
                  className={`check-circle-btn ${isChecked ? 'checked' : ''}`}
                  aria-label={`Toggle ${rule.text}`}
                >
                  {isChecked && <Check className="check-mark-icon" />}
                </button>
              </div>
            );
          })}
        </div>

        {/* Quick Toolbar inside paper bottom */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.25rem',
            paddingTop: '0.75rem',
            fontSize: '0.85rem'
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={onCheckAll}
              style={{
                fontSize: '0.8rem',
                color: 'var(--paper-text)',
                fontWeight: 700,
                textDecoration: 'underline'
              }}
            >
              Check All
            </button>
            <span style={{ color: 'var(--paper-text)', opacity: 0.5 }}>•</span>
            <button
              onClick={onResetToday}
              style={{
                fontSize: '0.8rem',
                color: '#ef4444',
                fontWeight: 700,
                textDecoration: 'underline'
              }}
            >
              Reset Today
            </button>
          </div>
        </div>

        {/* Paper Footer Brand Signature */}
        <footer className="paper-footer">
          — {settings.creatorName || 'ELIASNOURI.FIT'} —
        </footer>
      </div>
    </div>
  );
};
