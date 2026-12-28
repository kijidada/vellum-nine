import { APP_SETTINGS_KEY, APP_STATS_KEY, APP_STORAGE_KEY } from '../config/brand';
import type { Difficulty } from '../engine/types';
import type { ThemeId } from '../themes/themes';
import { DEFAULT_SETTINGS, type GameSettings, type GameState } from './gameReducer';

export interface DifficultyStats {
  played: number;
  won: number;
  pureWins: number;
  bestTimeSeconds: number | null;
  totalWinTimeSeconds: number;
}

export interface PlayerStats {
  schemaVersion: number;
  byDifficulty: Record<Difficulty, DifficultyStats>;
  currentStreak: number;
  bestStreak: number;
  dailyCompletedDates: string[];
  recordedOutcomeKeys: string[];
  lastPlayedDate: string | null;
}

const STATS_SCHEMA_VERSION = 2;

const emptyDiffStats = (): DifficultyStats => ({
  played: 0,
  won: 0,
  pureWins: 0,
  bestTimeSeconds: null,
  totalWinTimeSeconds: 0,
});

export function createEmptyStats(): PlayerStats {
  return {
    schemaVersion: STATS_SCHEMA_VERSION,
    byDifficulty: {
      easy: emptyDiffStats(),
      medium: emptyDiffStats(),
      hard: emptyDiffStats(),
      expert: emptyDiffStats(),
      master: emptyDiffStats(),
    },
    currentStreak: 0,
    bestStreak: 0,
    dailyCompletedDates: [],
    recordedOutcomeKeys: [],
    lastPlayedDate: null,
  };
}

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const parsed = safeParse<GameState>(localStorage.getItem(APP_STORAGE_KEY));
    if (
      !parsed ||
      !parsed.puzzle ||
      !Array.isArray(parsed.grid) ||
      parsed.grid.length !== 81 ||
      !Array.isArray(parsed.notes) ||
      parsed.notes.length !== 81
    ) {
      return null;
    }
    return {
      ...parsed,
      appliedElims: Array.isArray(parsed.appliedElims) ? parsed.appliedElims : [],
      thoughtCells: Array.isArray(parsed.thoughtCells) ? parsed.thoughtCells : [],
      thoughtCheckpoint: parsed.thoughtCheckpoint ?? null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      future: Array.isArray(parsed.future) ? parsed.future : [],
      outcomeRecorded: Boolean(parsed.outcomeRecorded),
      activeHint: null,
      lastEvent: null,
    };
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  try {
    const compact: GameState = {
      ...state,
      // Trim history slightly for storage safety
      history: state.history.slice(-60),
      future: state.future.slice(0, 30),
      activeHint: null,
      lastEvent: null,
    };
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // ignore quota errors gracefully
  }
}

export function loadStats(): PlayerStats {
  try {
    const parsed = safeParse<Partial<PlayerStats>>(localStorage.getItem(APP_STATS_KEY));
    if (!parsed || !parsed.byDifficulty) return createEmptyStats();

    // One-time v2 migration: reset inflated pre-1.2 streak/win counters caused by reload bug
    if (parsed.schemaVersion !== STATS_SCHEMA_VERSION) {
      const clean = createEmptyStats();
      saveStats(clean);
      return clean;
    }

    const base = createEmptyStats();
    (['easy', 'medium', 'hard', 'expert', 'master'] as Difficulty[]).forEach((d) => {
      if (parsed.byDifficulty?.[d]) {
        base.byDifficulty[d] = { ...emptyDiffStats(), ...parsed.byDifficulty[d] };
      }
    });
    return {
      ...base,
      currentStreak: parsed.currentStreak ?? 0,
      bestStreak: parsed.bestStreak ?? 0,
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      recordedOutcomeKeys: Array.isArray(parsed.recordedOutcomeKeys)
        ? parsed.recordedOutcomeKeys
        : [],
      lastPlayedDate: parsed.lastPlayedDate ?? null,
    };
  } catch {
    return createEmptyStats();
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(APP_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function recordGameWon(
  stats: PlayerStats,
  difficulty: Difficulty,
  timeSeconds: number,
  hintsUsed: number,
  dailyDate?: string,
  outcomeKey?: string,
): PlayerStats {
  if (outcomeKey && stats.recordedOutcomeKeys.includes(outcomeKey)) {
    return stats;
  }

  const prevDiff = stats.byDifficulty[difficulty];
  const nextDiff: DifficultyStats = {
    played: prevDiff.played + 1,
    won: prevDiff.won + 1,
    pureWins: prevDiff.pureWins + (hintsUsed === 0 ? 1 : 0),
    bestTimeSeconds:
      prevDiff.bestTimeSeconds === null
        ? timeSeconds
        : Math.min(prevDiff.bestTimeSeconds, timeSeconds),
    totalWinTimeSeconds: prevDiff.totalWinTimeSeconds + timeSeconds,
  };

  const currentStreak = stats.currentStreak + 1;
  const bestStreak = Math.max(stats.bestStreak, currentStreak);
  const dailyCompletedDates =
    dailyDate && !stats.dailyCompletedDates.includes(dailyDate)
      ? [...stats.dailyCompletedDates, dailyDate].slice(-90)
      : stats.dailyCompletedDates;
  const recordedOutcomeKeys = outcomeKey
    ? [...stats.recordedOutcomeKeys, outcomeKey].slice(-200)
    : stats.recordedOutcomeKeys;

  return {
    ...stats,
    schemaVersion: STATS_SCHEMA_VERSION,
    byDifficulty: {
      ...stats.byDifficulty,
      [difficulty]: nextDiff,
    },
    currentStreak,
    bestStreak,
    dailyCompletedDates,
    recordedOutcomeKeys,
    lastPlayedDate: new Date().toISOString().slice(0, 10),
  };
}

export function recordGameLoss(
  stats: PlayerStats,
  difficulty: Difficulty,
  outcomeKey?: string,
): PlayerStats {
  if (outcomeKey && stats.recordedOutcomeKeys.includes(outcomeKey)) {
    return stats;
  }
  const prevDiff = stats.byDifficulty[difficulty];
  const recordedOutcomeKeys = outcomeKey
    ? [...stats.recordedOutcomeKeys, outcomeKey].slice(-200)
    : stats.recordedOutcomeKeys;
  return {
    ...stats,
    schemaVersion: STATS_SCHEMA_VERSION,
    byDifficulty: {
      ...stats.byDifficulty,
      [difficulty]: {
        ...prevDiff,
        played: prevDiff.played + 1,
      },
    },
    currentStreak: 0,
    recordedOutcomeKeys,
    lastPlayedDate: new Date().toISOString().slice(0, 10),
  };
}

export interface StoredPreferences {
  theme: ThemeId;
  lastLightTheme: ThemeId;
  lastDarkTheme: ThemeId;
  settings: GameSettings;
}

export function detectPreferredTheme(): ThemeId {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'obsidian';
  }
  return 'porcelain';
}

export function detectReducedMotion(): boolean {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

export function loadPreferences(): StoredPreferences {
  const fallbackTheme = detectPreferredTheme();
  const fallbackSettings: GameSettings = {
    ...DEFAULT_SETTINGS,
    reducedMotion: detectReducedMotion(),
  };
  try {
    const parsed = safeParse<Partial<StoredPreferences>>(localStorage.getItem(APP_SETTINGS_KEY));
    if (!parsed) {
      return {
        theme: fallbackTheme,
        lastLightTheme: 'porcelain',
        lastDarkTheme: 'obsidian',
        settings: fallbackSettings,
      };
    }
    return {
      theme: parsed.theme ?? fallbackTheme,
      lastLightTheme: parsed.lastLightTheme ?? 'porcelain',
      lastDarkTheme: parsed.lastDarkTheme ?? 'obsidian',
      settings: { ...fallbackSettings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return {
      theme: fallbackTheme,
      lastLightTheme: 'porcelain',
      lastDarkTheme: 'obsidian',
      settings: fallbackSettings,
    };
  }
}

export function savePreferences(prefs: StoredPreferences): void {
  try {
    localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}
