import { beforeEach, describe, expect, it } from 'vitest';
import { APP_STATS_KEY } from '../src/config/brand';
import { DEFAULT_SETTINGS } from '../src/state/gameReducer';
import {
  createEmptyStats,
  loadStats,
  recordGameLoss,
  recordGameWon,
} from '../src/state/storage';

describe('Stats Persistence & Streak Integrity', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('prevents duplicate streak/win increments for the same outcomeKey', () => {
    let stats = createEmptyStats();
    stats = recordGameWon(stats, 'easy', 120, 0, undefined, 'easy-1#1');
    expect(stats.currentStreak).toBe(1);
    expect(stats.byDifficulty.easy.won).toBe(1);
    expect(stats.byDifficulty.easy.pureWins).toBe(1);

    // Simulate reload / StrictMode re-invocation with the same outcomeKey
    stats = recordGameWon(stats, 'easy', 120, 0, undefined, 'easy-1#1');
    expect(stats.currentStreak).toBe(1);
    expect(stats.byDifficulty.easy.won).toBe(1);
    expect(stats.byDifficulty.easy.pureWins).toBe(1);

    // A different game increments normally
    stats = recordGameWon(stats, 'medium', 200, 1, undefined, 'med-1#2');
    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(2);
    expect(stats.byDifficulty.medium.won).toBe(1);
  });

  it('resets streak on loss and prevents double-recording the same loss', () => {
    let stats = createEmptyStats();
    stats = recordGameWon(stats, 'easy', 90, 0, undefined, 'easy-1#1');
    stats = recordGameLoss(stats, 'hard', 'hard-1#2');
    expect(stats.currentStreak).toBe(0);
    expect(stats.byDifficulty.hard.played).toBe(1);

    stats = recordGameLoss(stats, 'hard', 'hard-1#2');
    expect(stats.byDifficulty.hard.played).toBe(1);
  });

  it('runs one-time v2 migration to clear inflated pre-1.2 streak stats', () => {
    localStorage.setItem(
      APP_STATS_KEY,
      JSON.stringify({
        byDifficulty: {
          easy: { played: 12, won: 12, pureWins: 12, bestTimeSeconds: 45, totalWinTimeSeconds: 540 },
        },
        currentStreak: 12,
        bestStreak: 12,
        dailyCompletedDates: [],
        lastPlayedDate: '2026-12-27',
      }),
    );

    const migrated = loadStats();
    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.currentStreak).toBe(0);
    expect(migrated.bestStreak).toBe(0);
    expect(migrated.byDifficulty.easy.won).toBe(0);
  });

  it('defaults showAutoNotesButton to true in game settings', () => {
    expect(DEFAULT_SETTINGS.showAutoNotesButton).toBe(true);
  });
});
