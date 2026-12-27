import { describe, expect, it } from 'vitest';
import {
  areGridsEqual,
  createSeededRng,
  isGridCompleteAndValid,
  stringToGrid,
} from '../src/engine/bitmask';
import { countSolutions, generateSolvedBoard, hasUniqueSolution, solveGrid } from '../src/engine/solver';
import { STARTER_PUZZLES } from '../src/data/samplePuzzles';
import { DIFFICULTY_ORDER } from '../src/engine/types';

describe('Sudoku Solver & Uniqueness Engine', () => {
  it('solves every starter puzzle uniquely and matches its stored solution', () => {
    for (const diff of DIFFICULTY_ORDER) {
      for (const puzzle of STARTER_PUZZLES[diff]) {
        expect(countSolutions(puzzle.clues, 2)).toBe(1);
        expect(hasUniqueSolution(puzzle.clues)).toBe(true);
        const solved = solveGrid(puzzle.clues);
        expect(solved).not.toBeNull();
        expect(isGridCompleteAndValid(solved!)).toBe(true);
        expect(areGridsEqual(solved!, puzzle.solution)).toBe(true);
      }
    }
  });

  it('detects invalid boards with duplicate clues as unsolvable (0 solutions)', () => {
    const invalid = new Array<number>(81).fill(0);
    invalid[0] = 5;
    invalid[1] = 5;
    expect(countSolutions(invalid, 2)).toBe(0);
    expect(solveGrid(invalid)).toBeNull();
  });

  it('detects under-constrained boards as having multiple solutions', () => {
    const almostEmpty = new Array<number>(81).fill(0);
    almostEmpty[0] = 1;
    expect(countSolutions(almostEmpty, 2)).toBe(2);
    expect(hasUniqueSolution(almostEmpty)).toBe(false);
  });

  it('generates valid, deterministic solved boards from a seed', () => {
    const b1 = generateSolvedBoard(createSeededRng('seed-alpha'));
    const b2 = generateSolvedBoard(createSeededRng('seed-alpha'));
    expect(isGridCompleteAndValid(b1)).toBe(true);
    expect(areGridsEqual(b1, b2)).toBe(true);
  });

  it('throws cleanly on malformed grid strings', () => {
    expect(() => stringToGrid('12345')).toThrow();
  });
});
