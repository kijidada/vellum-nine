import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { APP_NAME } from '../config/brand';
import { DIFFICULTY_META, type Difficulty } from '../engine/types';
import { formatTime } from './AppHeader';

interface VictoryModalProps {
  status: 'won' | 'lost' | 'playing' | 'paused';
  difficulty: Difficulty;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  streak: number;
  hintsUsed: number;
  mistakes: number;
  isDaily?: boolean;
  suppressed?: boolean;
  reducedMotion: boolean;
  onShare: () => void;
  onNewGame: () => void;
  onRestart: () => void;
}

const CONFETTI_COLORS = ['#2563EB', '#D9911A', '#2F7A52', '#C95424', '#5EEAD4', '#A78BFA'];

export function VictoryModal({
  status,
  difficulty,
  elapsedSeconds,
  bestTimeSeconds,
  streak,
  hintsUsed,
  mistakes,
  isDaily,
  suppressed = false,
  reducedMotion,
  onShare,
  onNewGame,
  onRestart,
}: VictoryModalProps) {
  const pieces = useMemo(() => {
    if (status !== 'won' || reducedMotion) return [];
    return Array.from({ length: 34 }, (_, i) => ({
      id: i,
      left: `${4 + ((i * 29) % 92)}%`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: `${(i % 9) * 90}ms`,
      dur: `${2.1 + (i % 5) * 0.25}s`,
      drift: `${((i % 2 === 0 ? 1 : -1) * (18 + (i % 6) * 14))}px`,
      spin: `${(i % 2 === 0 ? 1 : -1) * (280 + (i % 4) * 120)}deg`,
      radius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '0px',
    }));
  }, [status, reducedMotion]);

  const isOpen = (status === 'won' || status === 'lost') && !suppressed;
  const isPure = status === 'won' && hintsUsed === 0 && mistakes === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {pieces.length > 0 && (
            <div className="confetti-layer" aria-hidden="true">
              {pieces.map((p) => (
                <span
                  key={p.id}
                  className="confetti-piece"
                  style={{
                    left: p.left,
                    backgroundColor: p.color,
                    borderRadius: p.radius,
                    ['--fall-delay' as string]: p.delay,
                    ['--fall-dur' as string]: p.dur,
                    ['--drift-x' as string]: p.drift,
                    ['--spin' as string]: p.spin,
                  }}
                />
              ))}
            </div>
          )}

          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={status === 'won' ? 'Puzzle complete' : 'Round ended'}
              style={{ textAlign: 'center', maxWidth: 380 }}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.22, 1.18, 0.36, 1] }}
            >
              <div style={{ marginBottom: 10 }}>
                {isPure && (
                  <span className="pure-badge">
                    <Sparkles size={12} /> Pure Solve
                  </span>
                )}
              </div>

              <h2 className="modal-title" style={{ fontSize: '1.65rem', marginBottom: 4 }}>
                {status === 'won' ? 'Puzzle Complete!' : 'Out of Tries'}
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {APP_NAME} · {isDaily ? 'Daily ' : ''}
                {DIFFICULTY_META[difficulty].label}
              </p>

              {status === 'won' ? (
                <div className="stats-grid">
                  <div className="stat-tile">
                    <p className="stat-value">{formatTime(elapsedSeconds)}</p>
                    <p className="stat-label">Time</p>
                  </div>
                  <div className="stat-tile">
                    <p className="stat-value">
                      {bestTimeSeconds !== null ? formatTime(bestTimeSeconds) : formatTime(elapsedSeconds)}
                    </p>
                    <p className="stat-label">Best</p>
                  </div>
                  <div className="stat-tile">
                    <p className="stat-value">{streak}</p>
                    <p className="stat-label">Streak</p>
                  </div>
                  <div className="stat-tile">
                    <p className="stat-value">{hintsUsed}</p>
                    <p className="stat-label">Hints</p>
                  </div>
                </div>
              ) : (
                <div style={{ margin: '8px 0 20px', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                  <Award size={26} style={{ color: 'var(--error-text)', marginBottom: 6 }} />
                  <p style={{ margin: 0 }}>
                    You reached the 3-mistake limit. Try again or start a fresh board.
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                {status === 'won' ? (
                  <button type="button" className="btn-secondary" onClick={onShare}>
                    <Share2 size={15} />
                    Share
                  </button>
                ) : (
                  <button type="button" className="btn-secondary" onClick={onRestart}>
                    <RotateCcw size={15} />
                    Retry
                  </button>
                )}
                <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={onNewGame}>
                  New Game
                </button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
