import { describe, expect, it } from 'vitest';
import { STARTER_PUZZLES } from '../src/data/samplePuzzles';
import { digitBit } from '../src/engine/bitmask';
import type { Digit } from '../src/engine/types';
import {
  DEFAULT_SETTINGS,
  createInitialGameState,
  gameReducer,
} from '../src/state/gameReducer';

describe('Game Reducer (Notes, Thought Checkpoint, Undo/Redo, Victory)', () => {
  it('supports pencil notes toggling and undo/redo', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const emptyIdx = puzzle.clues.findIndex((v) => v === 0);
    let state = createInitialGameState(puzzle);

    state = gameReducer(state, { type: 'SELECT_CELL', index: emptyIdx });
    state = gameReducer(state, { type: 'TOGGLE_NOTES_MODE' });
    state = gameReducer(state, { type: 'INPUT_DIGIT', digit: 4, settings: DEFAULT_SETTINGS });
    expect((state.notes[emptyIdx] & digitBit(4)) !== 0).toBe(true);

    state = gameReducer(state, { type: 'UNDO' });
    expect(state.notes[emptyIdx]).toBe(0);

    state = gameReducer(state, { type: 'REDO' });
    expect((state.notes[emptyIdx] & digitBit(4)) !== 0).toBe(true);
  });

  it('supports Thought Checkpoint save, tentative amber edits, revert, and commit', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const emptyIndices = puzzle.clues
      .map((v, i) => (v === 0 ? i : -1))
      .filter((i) => i !== -1);
    const [e1, e2] = emptyIndices;

    let state = createInitialGameState(puzzle);
    state = gameReducer(state, { type: 'START_THOUGHT' });
    expect(state.thoughtCheckpoint).not.toBeNull();

    state = gameReducer(state, {
      type: 'INPUT_DIGIT',
      digit: puzzle.solution[e1] as Digit,
      targetCell: e1,
      settings: DEFAULT_SETTINGS,
    });
    state = gameReducer(state, {
      type: 'INPUT_DIGIT',
      digit: puzzle.solution[e2] as Digit,
      targetCell: e2,
      settings: DEFAULT_SETTINGS,
    });
    expect(state.thoughtCells).toEqual([e1, e2]);
    expect(state.grid[e1]).toBe(puzzle.solution[e1]);

    // Revert restores exact bookmarked board
    state = gameReducer(state, { type: 'REVERT_THOUGHT' });
    expect(state.thoughtCheckpoint).toBeNull();
    expect(state.thoughtCells).toEqual([]);
    expect(state.grid[e1]).toBe(0);
    expect(state.grid[e2]).toBe(0);

    // Start new thought & Commit preserves edits
    state = gameReducer(state, { type: 'START_THOUGHT' });
    state = gameReducer(state, {
      type: 'INPUT_DIGIT',
      digit: puzzle.solution[e1] as Digit,
      targetCell: e1,
      settings: DEFAULT_SETTINGS,
    });
    state = gameReducer(state, { type: 'COMMIT_THOUGHT' });
    expect(state.thoughtCheckpoint).toBeNull();
    expect(state.thoughtCells).toEqual([]);
    expect(state.grid[e1]).toBe(puzzle.solution[e1]);
  });

  it('transitions to won when the final empty cell is solved', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const emptyIdx = puzzle.clues.findIndex((v) => v === 0);
    let state = createInitialGameState(puzzle);
    state = {
      ...state,
      grid: puzzle.solution.map((v, i) => (i === emptyIdx ? 0 : v)),
    };
    state = gameReducer(state, {
      type: 'INPUT_DIGIT',
      digit: puzzle.solution[emptyIdx] as Digit,
      targetCell: emptyIdx,
      settings: DEFAULT_SETTINGS,
    });
    expect(state.status).toBe('won');
  });

  it('does not count mistakes during an active Thought Checkpoint', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const emptyIdx = puzzle.clues.findIndex((v) => v === 0);
    const wrong = (puzzle.solution[emptyIdx] === 1 ? 2 : 1) as Digit;
    let state = createInitialGameState(puzzle);
    state = gameReducer(state, { type: 'START_THOUGHT' });
    state = gameReducer(state, {
      type: 'INPUT_DIGIT',
      digit: wrong,
      targetCell: emptyIdx,
      settings: DEFAULT_SETTINGS,
    });
    expect(state.mistakes).toBe(0);
  });

  it('tracks outcomeRecorded and resets it on LOAD_PUZZLE and RESTART_GAME', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    let state = createInitialGameState(puzzle);
    expect(state.outcomeRecorded).toBe(false);

    state = gameReducer(state, { type: 'MARK_OUTCOME_RECORDED' });
    expect(state.outcomeRecorded).toBe(true);

    state = gameReducer(state, { type: 'RESTART_GAME' });
    expect(state.outcomeRecorded).toBe(false);

    state = gameReducer(state, { type: 'MARK_OUTCOME_RECORDED' });
    state = gameReducer(state, { type: 'LOAD_PUZZLE', puzzle: STARTER_PUZZLES.medium[0] });
    expect(state.outcomeRecorded).toBe(false);
  });
});
