import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import { getDailyDifficulty, getTodayDateKey } from '../engine/generator';
import { DIFFICULTY_META, DIFFICULTY_ORDER, type Difficulty } from '../engine/types';

interface NewGameModalProps {
  open: boolean;
  currentDifficulty: Difficulty;
  dailyCompletedToday: boolean;
  currentStreak: number;
  loading: boolean;
  onStartDifficulty: (difficulty: Difficulty) => void;
  onStartDaily: () => void;
  onRestartCurrent: () => void;
  onClose: () => void;
}

export function NewGameModal({
  open,
  currentDifficulty,
  dailyCompletedToday,
  currentStreak,
  loading,
  onStartDifficulty,
  onStartDaily,
  onRestartCurrent,
  onClose,
}: NewGameModalProps) {
  const [selected, setSelected] = useState<Difficulty>(currentDifficulty);
  const todayKey = getTodayDateKey();
  const dailyDiff = getDailyDifficulty(todayKey);

  useEffect(() => {
    if (open) setSelected(currentDifficulty);
  }, [open, currentDifficulty]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="New Game"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">New Game</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close new game">
                <X size={17} />
              </button>
            </div>

            <button type="button" className="daily-card" onClick={onStartDaily} disabled={loading}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.9rem' }}>
                  <Flame size={15} style={{ color: 'var(--gold)' }} />
                  <span>Daily Puzzle · {todayKey}</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  Today&apos;s tier: {DIFFICULTY_META[dailyDiff].label} · Streak {currentStreak}
                </div>
              </div>
              {dailyCompletedToday ? (
                <span className="pure-badge">
                  <Check size={12} /> Done
                </span>
              ) : (
                <Sparkles size={18} style={{ color: 'var(--gold)' }} />
              )}
            </button>

            <div className="diff-list">
              {DIFFICULTY_ORDER.map((id) => {
                const meta = DIFFICULTY_META[id];
                const isSelected = selected === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`diff-row ${isSelected ? 'diff-row--selected' : ''}`}
                    onClick={() => setSelected(id)}
                    aria-pressed={isSelected}
                  >
                    <div>
                      <p className="diff-row-name">{meta.label}</p>
                      <p className="diff-row-meta">
                        {meta.clueRange[0]}–{meta.clueRange[1]} clues · {meta.techniqueSummary}
                      </p>
                    </div>
                    {isSelected && <Check size={17} style={{ color: 'var(--accent)' }} />}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={loading}
                onClick={() => onStartDifficulty(selected)}
              >
                {loading ? 'Generating…' : `Play ${DIFFICULTY_META[selected].label}`}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={onRestartCurrent}
                title="Restart current board"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
