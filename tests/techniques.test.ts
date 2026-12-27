import { describe, expect, it } from 'vitest';
import { cellIndex, digitsToMask } from '../src/engine/bitmask';
import {
  findBoxLineReduction,
  findHiddenSingle,
  findNakedPair,
  findNakedSingle,
  findPointing,
  findXWing,
} from '../src/engine/techniques';

const emptyGrid = () => new Array<number>(81).fill(0);
const emptyCands = () => new Array<number>(81).fill(digitsToMask([1, 2, 3, 4, 5, 6, 7, 8, 9]));

describe('Human Logic Technique Detectors', () => {
  it('detects a Naked Single', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    cands[cellIndex(0, 0)] = digitsToMask([7]);
    const step = findNakedSingle(grid, cands);
    expect(step?.technique).toBe('naked-single');
    expect(step?.placement).toEqual({ cellIndex: 0, digit: 7 });
  });

  it('detects a Box Hidden Single', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    // Remove 9 from every cell in box 0 except R2C2
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        cands[cellIndex(r, c)] = r === 1 && c === 1 ? digitsToMask([2, 9]) : digitsToMask([2, 3]);
      }
    }
    const step = findHiddenSingle(grid, cands, true);
    expect(step?.technique).toBe('hidden-single');
    expect(step?.placement).toEqual({ cellIndex: cellIndex(1, 1), digit: 9 });
  });

  it('detects a Naked Pair and targets only peer eliminations', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    for (let c = 0; c < 9; c++) cands[cellIndex(0, c)] = digitsToMask([4, 5, 6, 7]);
    cands[cellIndex(0, 0)] = digitsToMask([4, 5]);
    cands[cellIndex(0, 1)] = digitsToMask([4, 5]);
    const step = findNakedPair(grid, cands);
    expect(step?.technique).toBe('naked-pair');
    expect(step?.targetCells).toEqual([0, 1]);
    expect(step?.eliminations.every((e) => e.digit === 4 || e.digit === 5)).toBe(true);
    expect(step?.eliminations.some((e) => e.cellIndex === 0 || e.cellIndex === 1)).toBe(false);
  });

  it('detects a Pointing Pair (Locked Candidates Type 1)', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    // In Box 1 (rows 0..2, cols 3..5), place 7 only in R1C4 (3,7) and R1C5 (5,7)
    for (let r = 0; r < 3; r++) {
      for (let c = 3; c < 6; c++) {
        const idx = cellIndex(r, c);
        if (r === 0 && c === 3) cands[idx] = digitsToMask([3, 7]);
        else if (r === 0 && c === 4) cands[idx] = digitsToMask([5, 7]);
        else cands[idx] = digitsToMask([1, 2, 3, 5]);
      }
    }
    // Keep 7 in R1C7 and R1C8 outside Box 1
    const step = findPointing(grid, cands);
    expect(step?.technique).toBe('pointing');
    expect(step?.focusDigits).toEqual([7]);
    expect(step?.targetCells).toEqual([cellIndex(0, 3), cellIndex(0, 4)]);
    expect(step?.eliminations.some((e) => e.cellIndex === cellIndex(0, 6) && e.digit === 7)).toBe(true);
  });

  it('detects Box-Line Reduction (Locked Candidates Type 2)', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    // In Row 0, restrict digit 8 strictly to Box 0 (cols 0,1)
    for (let c = 0; c < 9; c++) {
      cands[cellIndex(0, c)] = c < 2 ? digitsToMask([4, 8]) : digitsToMask([4, 5]);
    }
    const step = findBoxLineReduction(grid, cands);
    expect(step?.technique).toBe('box-line');
    expect(step?.eliminations.some((e) => e.cellIndex === cellIndex(1, 0) && e.digit === 8)).toBe(true);
  });

  it('detects an X-Wing fish elimination', () => {
    const grid = emptyGrid();
    const cands = emptyCands();
    // In Row 1 and Row 5, restrict digit 6 strictly to Col 2 and Col 7
    for (let c = 0; c < 9; c++) {
      cands[cellIndex(1, c)] = c === 2 || c === 7 ? digitsToMask([6, 9]) : digitsToMask([1, 9]);
      cands[cellIndex(5, c)] = c === 2 || c === 7 ? digitsToMask([6, 9]) : digitsToMask([1, 9]);
    }
    // Other rows shouldn't trigger simpler row restrictions for 6
    const step = findXWing(grid, cands);
    expect(step?.technique).toBe('x-wing');
    expect(step?.focusDigits).toEqual([6]);
    expect(step?.eliminations.some((e) => e.cellIndex === cellIndex(0, 2) && e.digit === 6)).toBe(true);
    expect(step?.eliminations.some((e) => e.cellIndex === cellIndex(8, 7) && e.digit === 6)).toBe(true);
  });
});
