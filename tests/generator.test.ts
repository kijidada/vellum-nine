import { describe, expect, it } from 'vitest';
import { areGridsEqual, countClues, isGridCompleteAndValid } from '../src/engine/bitmask';
import { generateDailyPuzzle, generatePuzzle } from '../src/engine/generator';
import { hasUniqueSolution } from '../src/engine/solver';
import { gradePuzzle } from '../src/engine/grader';
import { STARTER_PUZZLES } from '../src/data/samplePuzzles';
import { DIFFICULTY_ORDER } from '../src/engine/types';

describe('Generator & Grader', () => {
  it('verifies starter bank grades match their advertised difficulty tier', () => {
    for (const diff of DIFFICULTY_ORDER) {
      for (const puzzle of STARTER_PUZZLES[diff]) {
        const grade = gradePuzzle(puzzle.clues);
        expect(grade.difficulty).toBe(diff);
        expect(grade.clueCount).toBe(countClues(puzzle.clues));
      }
    }
  });

  it('generates unique-solution puzzles reproducibly with a seed', () => {
    const a = generatePuzzle({ difficulty: 'easy', seed: 'test-repro-1', maxAttempts: 12 });
    const b = generatePuzzle({ difficulty: 'easy', seed: 'test-repro-1', maxAttempts: 12 });
    expect(hasUniqueSolution(a.clues)).toBe(true);
    expect(isGridCompleteAndValid(a.solution)).toBe(true);
    expect(areGridsEqual(a.clues, b.clues)).toBe(true);
  });

  it('generates deterministic daily puzzles for a given date', () => {
    const d1 = generateDailyPuzzle('2026-12-27');
    const d2 = generateDailyPuzzle('2026-12-27');
    expect(d1.isDaily).toBe(true);
    expect(d1.dailyDate).toBe('2026-12-27');
    expect(areGridsEqual(d1.clues, d2.clues)).toBe(true);
    expect(hasUniqueSolution(d1.clues)).toBe(true);
  });
});
