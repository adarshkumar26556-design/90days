import React, { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, Droplet, Dumbbell, Clock } from 'lucide-react';
import type { DailyLog, WorkoutSet } from '../types';

interface HabitToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  log: DailyLog;
  onUpdateLog: (updatedLog: DailyLog) => void;
}

export const HabitToolsModal: React.FC<HabitToolsModalProps> = ({
  isOpen,
  onClose,
  log,
  onUpdateLog
}) => {
  // Timer State
  const [timerType, setTimerType] = useState<'meditation' | 'walk' | null>('meditation');
  const [timerSeconds, setTimerSeconds] = useState<number>(600); // 10 mins default
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Workout state
  const [exerciseInput, setExerciseInput] = useState('');
  const [setsInput, setSetsInput] = useState('3');
  const [repsInput, setRepsInput] = useState('10');
  const [weightInput, setWeightInput] = useState('20');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      alert(`${timerType === 'meditation' ? '10-Minute Meditation' : '5-Minute Backward Walk'} Complete!`);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds, timerType]);

  if (!isOpen) return null;

  const handleSelectTimer = (type: 'meditation' | 'walk') => {
    setTimerType(type);
    setIsTimerRunning(false);
    setTimerSeconds(type === 'meditation' ? 600 : 300); // 10m vs 5m
  };

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(timerType === 'meditation' ? 600 : 300);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleWaterAdd = (amount: number) => {
    const current = log.waterLiters || 0;
    const nextWater = Math.max(0, Math.min(5, Math.round((current + amount) * 10) / 10));
    onUpdateLog({ ...log, waterLiters: nextWater });
  };

  const handleAddWorkoutSet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseInput.trim()) return;

    const newSet: WorkoutSet = {
      id: Date.now().toString(),
      exercise: exerciseInput.trim(),
      sets: parseInt(setsInput) || 1,
      reps: parseInt(repsInput) || 1,
      weightKg: parseFloat(weightInput) || 0
    };

    const updatedWorkoutLog = [...(log.workoutLog || []), newSet];
    onUpdateLog({ ...log, workoutLog: updatedWorkoutLog });
    setExerciseInput('');
  };

  const handleRemoveSet = (setId: string) => {
    const updatedWorkoutLog = (log.workoutLog || []).filter((s) => s.id !== setId);
    onUpdateLog({ ...log, workoutLog: updatedWorkoutLog });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <Clock size={22} color="#3b82f6" />
            Quick Habit Utilities
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Section 1: Timers */}
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <button
              className={`btn ${timerType === 'meditation' ? 'btn-primary' : ''}`}
              onClick={() => handleSelectTimer('meditation')}
              style={{ flex: 1 }}
            >
              🧘 10-Min Meditation
            </button>
            <button
              className={`btn ${timerType === 'walk' ? 'btn-primary' : ''}`}
              onClick={() => handleSelectTimer('walk')}
              style={{ flex: 1 }}
            >
              🚶 5-Min Backward Walk
            </button>
          </div>

          <div className="tool-timer-display">{formatTimer(timerSeconds)}</div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            <button className={`btn ${isTimerRunning ? 'btn-warning' : 'btn-success'}`} onClick={handleToggleTimer}>
              {isTimerRunning ? <Pause size={16} /> : <Play size={16} />}
              <span>{isTimerRunning ? 'Pause' : 'Start'}</span>
            </button>
            <button className="btn" onClick={handleResetTimer}>
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Section 2: Water Tracker */}
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Droplet size={20} color="#38bdf8" />
            <span>Water Intake Tracker (Target: 2-3 Liters)</span>
          </div>

          <div className="water-counter-box">
            <button className="btn" onClick={() => handleWaterAdd(-0.5)}>
              -0.5L
            </button>
            <div className="water-value">{log.waterLiters || 0} L</div>
            <button className="btn btn-primary" onClick={() => handleWaterAdd(0.5)}>
              +0.5L
            </button>
          </div>
        </div>

        {/* Section 3: Workout Set Logger */}
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            <Dumbbell size={20} color="#10b981" />
            <span>Log Working Sets</span>
          </div>

          <form onSubmit={handleAddWorkoutSet} className="workout-logger-form">
            <input
              type="text"
              placeholder="Exercise name (e.g. Bench Press)"
              value={exerciseInput}
              onChange={(e) => setExerciseInput(e.target.value)}
              className="workout-logger-input workout-logger-input-exercise"
            />
            <input
              type="number"
              placeholder="Sets"
              value={setsInput}
              onChange={(e) => setSetsInput(e.target.value)}
              className="workout-logger-input"
            />
            <input
              type="number"
              placeholder="Reps"
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              className="workout-logger-input"
            />
            <input
              type="number"
              placeholder="Kg"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="workout-logger-input"
            />
            <button type="submit" className="btn btn-success" style={{ padding: '0.5rem 0.8rem' }}>
              Add
            </button>
          </form>

          {/* List of sets logged */}
          {log.workoutLog && log.workoutLog.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {log.workoutLog.map((item) => (
                <div key={item.id} className="workout-log-item">
                  <div style={{ flex: 1 }}>
                    <strong>{item.exercise}</strong>: {item.sets} sets × {item.reps} reps @ {item.weightKg} kg
                  </div>
                  <button onClick={() => handleRemoveSet(item.id)} style={{ color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}>
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              No workout sets logged for this date.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
