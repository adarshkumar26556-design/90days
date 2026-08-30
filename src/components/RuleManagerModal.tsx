import React, { useState } from 'react';
import { X, Plus, Trash2, Settings as SettingsIcon, RotateCcw } from 'lucide-react';
import type { ChallengeSettings, Rule } from '../types';
import { DEFAULT_RULES } from '../types';

interface RuleManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ChallengeSettings;
  onUpdateSettings: (newSettings: ChallengeSettings) => void;
}

export const RuleManagerModal: React.FC<RuleManagerModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) => {
  const [newRuleText, setNewRuleText] = useState('');
  const [creatorName, setCreatorName] = useState(settings.creatorName);
  const [startDate, setStartDate] = useState(settings.startDate);
  const [rules, setRules] = useState<Rule[]>(settings.customRules);

  if (!isOpen) return null;

  const handleToggleEnable = (ruleId: string) => {
    const updated = rules.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r));
    setRules(updated);
  };

  const handleDeleteRule = (ruleId: string) => {
    const updated = rules.filter((r) => r.id !== ruleId);
    setRules(updated);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleText.trim()) return;

    const newRule: Rule = {
      id: Date.now().toString(),
      text: newRuleText.trim(),
      category: 'habit',
      enabled: true
    };

    setRules([...rules, newRule]);
    setNewRuleText('');
  };

  const handleResetToDefault = () => {
    if (confirm('Reset rules to original 11 challenge rules?')) {
      setRules(DEFAULT_RULES);
    }
  };

  const handleSave = () => {
    onUpdateSettings({
      ...settings,
      creatorName,
      startDate,
      customRules: rules
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <SettingsIcon size={22} color="#3b82f6" />
            Customize Rules & Settings
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Challenge Config */}
        <div className="workout-form-mobile" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
              Challenge Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                color: 'white'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
              Footer Tag / Handle
            </label>
            <input
              type="text"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              placeholder="e.g. ELIASNOURI.FIT"
              style={{
                width: '100%',
                padding: '0.5rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                color: 'white'
              }}
            />
          </div>
        </div>

        {/* Add Rule Form */}
        <form onSubmit={handleAddRule} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <input
            type="text"
            placeholder="Add new rule (e.g. Cold Shower)..."
            value={newRuleText}
            onChange={(e) => setNewRuleText(e.target.value)}
            style={{
              flex: 1,
              padding: '0.55rem 0.8rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-card)',
              color: 'white'
            }}
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            <span>Add</span>
          </button>
        </form>

        {/* Rules List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto', marginBottom: '1.25rem' }}>
          {rules.map((rule, idx) => (
            <div
              key={rule.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.6rem 0.8rem',
                background: 'var(--bg-card)',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={() => handleToggleEnable(rule.id)}
                  style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                />
                <span style={{ fontWeight: 600, color: rule.enabled ? 'white' : '#64748b' }}>
                  {idx + 1}. {rule.text}
                </span>
              </div>

              <button onClick={() => handleDeleteRule(rule.id)} style={{ color: '#ef4444' }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Modal Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn" onClick={handleResetToDefault} style={{ fontSize: '0.8rem' }}>
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-success" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
