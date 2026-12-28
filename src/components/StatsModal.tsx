import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, RotateCcw, X } from 'lucide-react';
import { DIFFICULTY_META, DIFFICULTY_ORDER } from '../engine/types';
import type { PlayerStats } from '../state/storage';
import { formatTime } from './AppHeader';

interface StatsModalProps {
  open: boolean;
  stats: PlayerStats;
  onResetStats: () => void;
  onClose: () => void;
}

export function StatsModal({ open, stats, onResetStats, onClose }: StatsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);
  const totalWon = DIFFICULTY_ORDER.reduce((acc, d) => acc + stats.byDifficulty[d].won, 0);
  const totalPlayed = DIFFICULTY_ORDER.reduce((acc, d) => acc + stats.byDifficulty[d].played, 0);
  const totalPure = DIFFICULTY_ORDER.reduce((acc, d) => acc + stats.byDifficulty[d].pureWins, 0);
  const winRate = totalPlayed > 0 ? Math.round((totalWon / totalPlayed) * 100) : 0;
  const maxWins = Math.max(1, ...DIFFICULTY_ORDER.map((d) => stats.byDifficulty[d].won));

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
            aria-label="Statistics"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Statistics</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close statistics">
                <X size={17} />
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-tile">
                <p className="stat-value">{totalWon}</p>
                <p className="stat-label">Won</p>
              </div>
              <div className="stat-tile">
                <p className="stat-value">{winRate}%</p>
                <p className="stat-label">Win Rate</p>
              </div>
              <div className="stat-tile">
                <p className="stat-value">{stats.currentStreak}</p>
                <p className="stat-label">Streak</p>
              </div>
              <div className="stat-tile">
                <p className="stat-value">{totalPure}</p>
                <p className="stat-label">Pure</p>
              </div>
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>
              Wins by Difficulty
            </div>
            <div className="bar-chart" aria-label="Wins by difficulty chart">
              {DIFFICULTY_ORDER.map((id) => {
                const wins = stats.byDifficulty[id].won;
                const pct = wins === 0 ? 4 : Math.max(10, Math.round((wins / maxWins) * 100));
                return (
                  <div key={id} className="bar-col">
                    <div className="bar-track" title={`${DIFFICULTY_META[id].label}: ${wins} wins`}>
                      <div className="bar-fill" style={{ height: `${pct}%`, opacity: wins === 0 ? 0.25 : 1 }} />
                    </div>
                    <span className="bar-label">{DIFFICULTY_META[id].label.slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>

            <div className="settings-list">
              {DIFFICULTY_ORDER.map((id) => {
                const ds = stats.byDifficulty[id];
                const avg = ds.won > 0 ? Math.round(ds.totalWinTimeSeconds / ds.won) : null;
                return (
                  <div key={id} className="setting-row" style={{ padding: '8px 12px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                      {DIFFICULTY_META[id].label}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        gap: 12,
                        fontSize: '0.74rem',
                        color: 'var(--text-secondary)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      <span>Best {ds.bestTimeSeconds !== null ? formatTime(ds.bestTimeSeconds) : '--:--'}</span>
                      <span>Avg {avg !== null ? formatTime(avg) : '--:--'}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Award size={12} /> {ds.pureWins}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', gap: 8 }}>
              {!confirmReset ? (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={14} />
                  Reset Statistics &amp; Streak
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1, background: 'var(--error-border)', color: '#fff' }}
                    onClick={() => {
                      onResetStats();
                      setConfirmReset(false);
                    }}
                  >
                    Confirm Reset
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
