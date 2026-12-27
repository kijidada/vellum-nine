import { describe, expect, it } from 'vitest';
import { getProgressiveHint } from '../src/engine/hints';
import { STARTER_PUZZLES } from '../src/data/samplePuzzles';

describe('Progressive Hint Engine', () => {
  it('flags wrong user entries before giving any logical hint', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const grid = [...puzzle.clues];
    const emptyIdx = grid.findIndex((v) => v === 0);
    const wrongDigit = puzzle.solution[emptyIdx] === 1 ? 2 : 1;
    grid[emptyIdx] = wrongDigit;

    const hint = getProgressiveHint(grid, puzzle.solution, new Array(81).fill(0), puzzle.clues);
    expect(hint).not.toBeNull();
    expect(hint?.technique).toBe('conflict');
    expect(hint?.conflicts).toContain(emptyIdx);
  });

  it('produces valid placement or elimination hints on a clean board', () => {
    const puzzle = STARTER_PUZZLES.medium[0];
    const hint = getProgressiveHint(
      puzzle.clues,
      puzzle.solution,
      new Array(81).fill(0),
      puzzle.clues,
    );
    expect(hint).not.toBeNull();
    expect(hint?.technique).not.toBe('conflict');
    if (hint?.placement) {
      expect(puzzle.solution[hint.placement.cellIndex]).toBe(hint.placement.digit);
    } else {
      expect(hint?.eliminations.length).toBeGreaterThan(0);
    }
  });

  it('returns null on an already completed board', () => {
    const puzzle = STARTER_PUZZLES.easy[0];
    const hint = getProgressiveHint(
      puzzle.solution,
      puzzle.solution,
      new Array(81).fill(0),
      puzzle.clues,
    );
    expect(hint).toBeNull();
  });
});
