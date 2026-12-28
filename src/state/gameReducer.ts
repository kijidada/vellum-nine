import {
  PEERS,
  computeCandidates,
  digitBit,
  findRuleConflicts,
  getCompletedUnits,
  isGridCompleteAndValid,
} from '../engine/bitmask';
import { getProgressiveHint } from '../engine/hints';
import type { Digit, Grid, HintStep, PuzzleRecord } from '../engine/types';

export interface HistorySnapshot {
  grid: Grid;
  notes: number[];
  appliedElims: string[];
  thoughtCells: number[];
}

export interface ThoughtCheckpoint {
  grid: Grid;
  notes: number[];
  appliedElims: string[];
  savedAt: number;
}

export type MistakeCheckMode = 'instant' | 'rules' | 'off';

export interface GameSettings {
  mistakeMode: MistakeCheckMode;
  mistakeLimit: number | null; // null = unlimited, 3 = challenge mode
  autoClearNotes: boolean;
  highlightMatches: boolean;
  highlightUnits: boolean;
  showRemainingCounts: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  digitFirstMode: boolean;
  showAutoNotesButton: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  mistakeMode: 'instant',
  mistakeLimit: null,
  autoClearNotes: true,
  highlightMatches: true,
  highlightUnits: true,
  showRemainingCounts: true,
  soundEnabled: true,
  reducedMotion: false,
  digitFirstMode: false,
  showAutoNotesButton: true,
};

export interface ActiveHintState {
  step: HintStep;
  stage: 1 | 2; // 1 = Nudge, 2 = Explain
}

export type GameStatus = 'playing' | 'paused' | 'won' | 'lost';

export interface LastPlacementEvent {
  cellIndex: number;
  digit: Digit;
  wasMistake: boolean;
  isThought: boolean;
  completedRows: number[];
  completedCols: number[];
  completedBoxes: number[];
  completedDigits: Digit[];
  clearedNoteCells: number[];
  stamp: number;
}

export interface GameState {
  puzzle: PuzzleRecord;
  grid: Grid;
  notes: number[]; // bitmask length 81
  appliedElims: string[];
  /** Cell indices modified since the active Thought Checkpoint */
  thoughtCells: number[];
  thoughtCheckpoint: ThoughtCheckpoint | null;
  selectedCell: number | null;
  activeDigitFilter: Digit | null; // used in Digit-First fast input
  notesMode: boolean;
  history: HistorySnapshot[];
  future: HistorySnapshot[];
  mistakes: number;
  hintsUsed: number;
  elapsedSeconds: number;
  status: GameStatus;
  activeHint: ActiveHintState | null;
  lastEvent: LastPlacementEvent | null;
  gameSerial: number;
  outcomeRecorded: boolean;
  lastSavedAt: number;
}

export type GameAction =
  | { type: 'LOAD_PUZZLE'; puzzle: PuzzleRecord }
  | { type: 'SELECT_CELL'; index: number | null }
  | { type: 'MOVE_SELECTION'; dr: number; dc: number }
  | { type: 'INPUT_DIGIT'; digit: Digit; settings: GameSettings; targetCell?: number }
  | { type: 'ERASE'; targetCell?: number }
  | { type: 'TOGGLE_NOTES_MODE' }
  | { type: 'SET_DIGIT_FILTER'; digit: Digit | null }
  | { type: 'AUTO_FILL_NOTES' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'TICK'; seconds?: number }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'SET_PAUSED'; paused: boolean }
  | { type: 'REQUEST_HINT' }
  | { type: 'ADVANCE_HINT' }
  | { type: 'APPLY_HINT'; settings: GameSettings }
  | { type: 'DISMISS_HINT' }
  | { type: 'START_THOUGHT' }
  | { type: 'COMMIT_THOUGHT' }
  | { type: 'REVERT_THOUGHT' }
  | { type: 'RESTART_GAME' }
  | { type: 'MARK_OUTCOME_RECORDED' }
  | { type: 'HYDRATE'; state: GameState };

const makeSnapshot = (state: GameState): HistorySnapshot => ({
  grid: [...state.grid],
  notes: [...state.notes],
  appliedElims: [...state.appliedElims],
  thoughtCells: [...state.thoughtCells],
});

const pushHistory = (state: GameState): { history: HistorySnapshot[]; future: HistorySnapshot[] } => {
  const next = [...state.history, makeSnapshot(state)];
  // Keep stack generous yet bounded for localStorage size
  const trimmed = next.length > 180 ? next.slice(next.length - 180) : next;
  return { history: trimmed, future: [] };
};

export function createInitialGameState(puzzle: PuzzleRecord, serial = 1): GameState {
  return {
    puzzle,
    grid: [...puzzle.clues],
    notes: new Array<number>(81).fill(0),
    appliedElims: [],
    thoughtCells: [],
    thoughtCheckpoint: null,
    selectedCell: null,
    activeDigitFilter: null,
    notesMode: false,
    history: [],
    future: [],
    mistakes: 0,
    hintsUsed: 0,
    elapsedSeconds: 0,
    status: 'playing',
    activeHint: null,
    lastEvent: null,
    gameSerial: serial,
    outcomeRecorded: false,
    lastSavedAt: Date.now(),
  };
}

function diffUnits(
  before: ReturnType<typeof getCompletedUnits>,
  after: ReturnType<typeof getCompletedUnits>,
) {
  return {
    completedRows: after.rows.filter((r) => !before.rows.includes(r)),
    completedCols: after.cols.filter((c) => !before.cols.includes(c)),
    completedBoxes: after.boxes.filter((b) => !before.boxes.includes(b)),
    completedDigits: after.digits.filter((d) => !before.digits.includes(d)),
  };
}

function updateThoughtCellMembership(thoughtCells: number[], idx: number, isActive: boolean): number[] {
  if (!isActive) return thoughtCells.filter((c) => c !== idx);
  if (thoughtCells.includes(idx)) return thoughtCells;
  return [...thoughtCells, idx];
}

export function getMistakeCells(state: GameState, settings: GameSettings): Set<number> {
  if (settings.mistakeMode === 'off') return new Set();
  if (settings.mistakeMode === 'rules') return findRuleConflicts(state.grid);

  const wrong = new Set<number>();
  const ruleConflicts = findRuleConflicts(state.grid);
  for (const idx of ruleConflicts) wrong.add(idx);
  for (let i = 0; i < 81; i++) {
    if (
      state.puzzle.clues[i] === 0 &&
      state.grid[i] !== 0 &&
      state.grid[i] !== state.puzzle.solution[i]
    ) {
      wrong.add(i);
    }
  }
  return wrong;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_PUZZLE':
      return createInitialGameState(action.puzzle, state.gameSerial + 1);

    case 'HYDRATE':
      return action.state;

    case 'RESTART_GAME':
      return createInitialGameState(state.puzzle, state.gameSerial + 1);

    case 'MARK_OUTCOME_RECORDED':
      if (state.outcomeRecorded) return state;
      return { ...state, outcomeRecorded: true };

    case 'SELECT_CELL':
      return {
        ...state,
        selectedCell: action.index,
      };

    case 'MOVE_SELECTION': {
      if (state.status !== 'playing') return state;
      const cur = state.selectedCell ?? 40;
      const r = (Math.floor(cur / 9) + action.dr + 9) % 9;
      const c = ((cur % 9) + action.dc + 9) % 9;
      return { ...state, selectedCell: r * 9 + c };
    }

    case 'TOGGLE_NOTES_MODE':
      return { ...state, notesMode: !state.notesMode };

    case 'SET_DIGIT_FILTER':
      return {
        ...state,
        activeDigitFilter: state.activeDigitFilter === action.digit ? null : action.digit,
      };

    case 'INPUT_DIGIT': {
      if (state.status !== 'playing') return state;
      const idx = action.targetCell ?? state.selectedCell;
      if (idx === null || idx < 0 || idx >= 81) return state;
      if (state.puzzle.clues[idx] !== 0) return state;

      const { digit, settings } = action;

      // Pencil Notes Mode
      if (state.notesMode) {
        if (state.grid[idx] !== 0) return state;
        const { history, future } = pushHistory(state);
        const notes = [...state.notes];
        const bit = digitBit(digit);
        notes[idx] ^= bit;
        const thoughtCells = updateThoughtCellMembership(
          state.thoughtCells,
          idx,
          state.thoughtCheckpoint !== null,
        );
        return {
          ...state,
          notes,
          thoughtCells,
          history,
          future,
          activeHint: null,
          lastSavedAt: Date.now(),
        };
      }

      // Same value already entered -> toggle clear for effortless play
      if (state.grid[idx] === digit) {
        const { history, future } = pushHistory(state);
        const grid = [...state.grid];
        grid[idx] = 0;
        const thoughtCells = updateThoughtCellMembership(
          state.thoughtCells,
          idx,
          state.thoughtCheckpoint !== null && state.thoughtCheckpoint.grid[idx] !== 0,
        );
        return {
          ...state,
          grid,
          thoughtCells,
          history,
          future,
          activeHint: null,
          lastSavedAt: Date.now(),
        };
      }

      const beforeUnits = getCompletedUnits(state.grid);
      const { history, future } = pushHistory(state);
      const grid = [...state.grid];
      const notes = [...state.notes];
      grid[idx] = digit;
      notes[idx] = 0;

      const clearedNoteCells: number[] = [];
      const isInstantWrong =
        settings.mistakeMode === 'instant' && digit !== state.puzzle.solution[idx];
      const isRuleWrong =
        settings.mistakeMode === 'rules' && findRuleConflicts(grid).has(idx);
      const wasMistake = isInstantWrong || isRuleWrong;

      if (settings.autoClearNotes && !wasMistake) {
        const bit = digitBit(digit);
        for (const peer of PEERS[idx]) {
          if ((notes[peer] & bit) !== 0) {
            notes[peer] &= ~bit;
            clearedNoteCells.push(peer);
          }
        }
      }

      const nextMistakes =
        wasMistake && state.thoughtCheckpoint === null ? state.mistakes + 1 : state.mistakes;
      const isThought = state.thoughtCheckpoint !== null;
      const thoughtCells = isThought
        ? updateThoughtCellMembership(
            state.thoughtCells,
            idx,
            state.thoughtCheckpoint!.grid[idx] !== digit,
          )
        : state.thoughtCells;

      const afterUnits = getCompletedUnits(grid);
      const newlyCompleted = wasMistake
        ? { completedRows: [], completedCols: [], completedBoxes: [], completedDigits: [] }
        : diffUnits(beforeUnits, afterUnits);

      let nextStatus: GameStatus = state.status;
      let nextThoughtCheckpoint = state.thoughtCheckpoint;
      let nextThoughtCells = thoughtCells;

      if (isGridCompleteAndValid(grid)) {
        nextStatus = 'won';
        nextThoughtCheckpoint = null;
        nextThoughtCells = [];
      } else if (
        settings.mistakeLimit !== null &&
        nextMistakes >= settings.mistakeLimit &&
        state.thoughtCheckpoint === null
      ) {
        nextStatus = 'lost';
      }

      return {
        ...state,
        grid,
        notes,
        thoughtCells: nextThoughtCells,
        thoughtCheckpoint: nextThoughtCheckpoint,
        history,
        future,
        mistakes: nextMistakes,
        status: nextStatus,
        activeHint: null,
        lastEvent: {
          cellIndex: idx,
          digit,
          wasMistake,
          isThought,
          ...newlyCompleted,
          clearedNoteCells,
          stamp: Date.now(),
        },
        lastSavedAt: Date.now(),
      };
    }

    case 'ERASE': {
      if (state.status !== 'playing') return state;
      const idx = action.targetCell ?? state.selectedCell;
      if (idx === null || idx < 0 || idx >= 81) return state;
      if (state.puzzle.clues[idx] !== 0) return state;
      if (state.grid[idx] === 0 && state.notes[idx] === 0) return state;

      const { history, future } = pushHistory(state);
      const grid = [...state.grid];
      const notes = [...state.notes];
      grid[idx] = 0;
      notes[idx] = 0;
      const thoughtCells =
        state.thoughtCheckpoint !== null
          ? updateThoughtCellMembership(
              state.thoughtCells,
              idx,
              state.thoughtCheckpoint.grid[idx] !== 0,
            )
          : state.thoughtCells;

      return {
        ...state,
        grid,
        notes,
        thoughtCells,
        history,
        future,
        activeHint: null,
        lastSavedAt: Date.now(),
      };
    }

    case 'AUTO_FILL_NOTES': {
      if (state.status !== 'playing') return state;
      const { history, future } = pushHistory(state);
      const cands = computeCandidates(state.grid);
      for (const key of state.appliedElims) {
        const [cellStr, dStr] = key.split(':');
        const cell = Number(cellStr);
        const d = Number(dStr);
        if (cell >= 0 && cell < 81 && d >= 1 && d <= 9) {
          cands[cell] &= ~digitBit(d);
        }
      }
      return {
        ...state,
        notes: cands,
        history,
        future,
        lastSavedAt: Date.now(),
      };
    }

    case 'UNDO': {
      if (state.status !== 'playing' || state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        grid: [...prev.grid],
        notes: [...prev.notes],
        appliedElims: [...prev.appliedElims],
        thoughtCells: [...prev.thoughtCells],
        history: state.history.slice(0, -1),
        future: [makeSnapshot(state), ...state.future].slice(0, 180),
        activeHint: null,
        lastSavedAt: Date.now(),
      };
    }

    case 'REDO': {
      if (state.status !== 'playing' || state.future.length === 0) return state;
      const next = state.future[0];
      return {
        ...state,
        grid: [...next.grid],
        notes: [...next.notes],
        appliedElims: [...next.appliedElims],
        thoughtCells: [...next.thoughtCells],
        history: [...state.history, makeSnapshot(state)].slice(-180),
        future: state.future.slice(1),
        activeHint: null,
        lastSavedAt: Date.now(),
      };
    }

    case 'TICK': {
      if (state.status !== 'playing') return state;
      return {
        ...state,
        elapsedSeconds: state.elapsedSeconds + (action.seconds ?? 1),
      };
    }

    case 'TOGGLE_PAUSE': {
      if (state.status === 'playing') return { ...state, status: 'paused' };
      if (state.status === 'paused') return { ...state, status: 'playing' };
      return state;
    }

    case 'SET_PAUSED': {
      if (action.paused && state.status === 'playing') return { ...state, status: 'paused' };
      if (!action.paused && state.status === 'paused') return { ...state, status: 'playing' };
      return state;
    }

    case 'REQUEST_HINT': {
      if (state.status !== 'playing') return state;
      const step = getProgressiveHint(
        state.grid,
        state.puzzle.solution,
        state.notes,
        state.puzzle.clues,
        new Set(state.appliedElims),
      );
      if (!step) return state;
      return {
        ...state,
        activeHint: { step, stage: 1 },
        selectedCell: step.targetCells[0] ?? state.selectedCell,
      };
    }

    case 'ADVANCE_HINT': {
      if (!state.activeHint) return state;
      return {
        ...state,
        activeHint: { ...state.activeHint, stage: 2 },
      };
    }

    case 'APPLY_HINT': {
      if (state.status !== 'playing' || !state.activeHint) return state;
      const { step } = state.activeHint;
      const { history, future } = pushHistory(state);
      const grid = [...state.grid];
      const notes = [...state.notes];
      const appliedElims = new Set(state.appliedElims);
      const beforeUnits = getCompletedUnits(state.grid);
      let lastEvent: LastPlacementEvent | null = state.lastEvent;

      if (step.conflicts && step.conflicts.length > 0) {
        for (const cIdx of step.conflicts) {
          if (state.puzzle.clues[cIdx] === 0) {
            grid[cIdx] = 0;
          }
        }
        return {
          ...state,
          grid,
          history,
          future,
          activeHint: null,
          hintsUsed: state.hintsUsed + 1,
          lastSavedAt: Date.now(),
        };
      }

      if (step.placement) {
        const { cellIndex, digit } = step.placement;
        grid[cellIndex] = digit;
        notes[cellIndex] = 0;
        const clearedNoteCells: number[] = [];
        if (action.settings.autoClearNotes) {
          const bit = digitBit(digit);
          for (const peer of PEERS[cellIndex]) {
            if ((notes[peer] & bit) !== 0) {
              notes[peer] &= ~bit;
              clearedNoteCells.push(peer);
            }
          }
        }
        const afterUnits = getCompletedUnits(grid);
        lastEvent = {
          cellIndex,
          digit,
          wasMistake: false,
          isThought: state.thoughtCheckpoint !== null,
          ...diffUnits(beforeUnits, afterUnits),
          clearedNoteCells,
          stamp: Date.now(),
        };
        const won = isGridCompleteAndValid(grid);
        return {
          ...state,
          grid,
          notes,
          history,
          future,
          selectedCell: cellIndex,
          hintsUsed: state.hintsUsed + 1,
          activeHint: null,
          lastEvent,
          status: won ? 'won' : state.status,
          thoughtCheckpoint: won ? null : state.thoughtCheckpoint,
          thoughtCells: won ? [] : state.thoughtCells,
          lastSavedAt: Date.now(),
        };
      }

      if (step.eliminations.length > 0) {
        for (const el of step.eliminations) {
          notes[el.cellIndex] &= ~digitBit(el.digit);
          appliedElims.add(`${el.cellIndex}:${el.digit}`);
        }
      }

      return {
        ...state,
        notes,
        appliedElims: Array.from(appliedElims),
        history,
        future,
        hintsUsed: state.hintsUsed + 1,
        activeHint: null,
        lastSavedAt: Date.now(),
      };
    }

    case 'DISMISS_HINT':
      return { ...state, activeHint: null };

    case 'START_THOUGHT': {
      if (state.status !== 'playing' || state.thoughtCheckpoint !== null) return state;
      return {
        ...state,
        thoughtCheckpoint: {
          grid: [...state.grid],
          notes: [...state.notes],
          appliedElims: [...state.appliedElims],
          savedAt: Date.now(),
        },
        thoughtCells: [],
        lastSavedAt: Date.now(),
      };
    }

    case 'COMMIT_THOUGHT': {
      if (state.thoughtCheckpoint === null) return state;
      const preThoughtSnap: HistorySnapshot = {
        grid: [...state.thoughtCheckpoint.grid],
        notes: [...state.thoughtCheckpoint.notes],
        appliedElims: [...state.thoughtCheckpoint.appliedElims],
        thoughtCells: [],
      };
      return {
        ...state,
        thoughtCheckpoint: null,
        thoughtCells: [],
        history: [...state.history, preThoughtSnap].slice(-180),
        future: [],
        lastSavedAt: Date.now(),
      };
    }

    case 'REVERT_THOUGHT': {
      if (state.thoughtCheckpoint === null) return state;
      const cp = state.thoughtCheckpoint;
      return {
        ...state,
        grid: [...cp.grid],
        notes: [...cp.notes],
        appliedElims: [...cp.appliedElims],
        thoughtCheckpoint: null,
        thoughtCells: [],
        history: [...state.history, makeSnapshot(state)].slice(-180),
        future: [],
        activeHint: null,
        lastSavedAt: Date.now(),
      };
    }

    default:
      return state;
  }
}
