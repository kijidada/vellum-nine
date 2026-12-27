import {
  ALL_DIGITS,
  ALL_MASK,
  boxOf,
  colOf,
  digitBit,
  maskToDigits,
  popCount,
  rowOf,
  shuffleWithRng,
} from './bitmask';
import type { Grid } from './types';

function initMasks(grid: Grid): {
  board: Int32Array;
  rowMask: Int32Array;
  colMask: Int32Array;
  boxMask: Int32Array;
  valid: boolean;
} {
  const board = new Int32Array(81);
  const rowMask = new Int32Array(9);
  const colMask = new Int32Array(9);
  const boxMask = new Int32Array(9);

  for (let i = 0; i < 81; i++) {
    const v = grid[i];
    if (v === 0) continue;
    if (v < 1 || v > 9) return { board, rowMask, colMask, boxMask, valid: false };
    const r = rowOf(i);
    const c = colOf(i);
    const b = boxOf(i);
    const bit = digitBit(v);
    if ((rowMask[r] & bit) || (colMask[c] & bit) || (boxMask[b] & bit)) {
      return { board, rowMask, colMask, boxMask, valid: false };
    }
    board[i] = v;
    rowMask[r] |= bit;
    colMask[c] |= bit;
    boxMask[b] |= bit;
  }
  return { board, rowMask, colMask, boxMask, valid: true };
}

function findBestCell(
  board: Int32Array,
  rowMask: Int32Array,
  colMask: Int32Array,
  boxMask: Int32Array,
): { idx: number; candidates: number } | null {
  let bestIdx = -1;
  let bestMask = 0;
  let bestCount = 10;

  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0) continue;
    const used = rowMask[rowOf(i)] | colMask[colOf(i)] | boxMask[boxOf(i)];
    const cand = ALL_MASK & ~used;
    const count = popCount(cand);
    if (count === 0) return { idx: i, candidates: 0 };
    if (count < bestCount) {
      bestCount = count;
      bestIdx = i;
      bestMask = cand;
      if (count === 1) break;
    }
  }
  if (bestIdx === -1) return null;
  return { idx: bestIdx, candidates: bestMask };
}

/**
 * Solves a Sudoku grid using MRV backtracking.
 * Returns a fresh solved Grid array or null if unsolvable.
 */
export function solveGrid(grid: Grid, rng?: () => number): Grid | null {
  const { board, rowMask, colMask, boxMask, valid } = initMasks(grid);
  if (!valid) return null;

  const backtrack = (): boolean => {
    const next = findBestCell(board, rowMask, colMask, boxMask);
    if (next === null) return true;
    if (next.candidates === 0) return false;

    const { idx, candidates } = next;
    const r = rowOf(idx);
    const c = colOf(idx);
    const b = boxOf(idx);
    const digits = rng ? shuffleWithRng(maskToDigits(candidates), rng) : maskToDigits(candidates);

    for (const d of digits) {
      const bit = digitBit(d);
      board[idx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;

      if (backtrack()) return true;

      board[idx] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;
    }
    return false;
  };

  return backtrack() ? Array.from(board) : null;
}

/**
 * Counts solutions up to `limit` (default 2 for fast uniqueness verification).
 */
export function countSolutions(grid: Grid, limit = 2): number {
  const { board, rowMask, colMask, boxMask, valid } = initMasks(grid);
  if (!valid) return 0;

  let count = 0;

  const backtrack = (): void => {
    if (count >= limit) return;
    const next = findBestCell(board, rowMask, colMask, boxMask);
    if (next === null) {
      count++;
      return;
    }
    if (next.candidates === 0) return;

    const { idx, candidates } = next;
    const r = rowOf(idx);
    const c = colOf(idx);
    const b = boxOf(idx);

    for (let d = 1; d <= 9; d++) {
      const bit = digitBit(d);
      if ((candidates & bit) === 0) continue;

      board[idx] = d;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;

      backtrack();

      board[idx] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;

      if (count >= limit) return;
    }
  };

  backtrack();
  return count;
}

export function hasUniqueSolution(grid: Grid): boolean {
  return countSolutions(grid, 2) === 1;
}

/**
 * Generates a fully solved, valid random Sudoku grid.
 */
export function generateSolvedBoard(rng: () => number): Grid {
  const empty = new Array<number>(81).fill(0);
  // Seed the 3 diagonal 3x3 boxes randomly first for huge speed + entropy
  for (let box = 0; box < 3; box++) {
    const digits = shuffleWithRng(ALL_DIGITS, rng);
    const startR = box * 3;
    const startC = box * 3;
    let k = 0;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        empty[(startR + dr) * 9 + (startC + dc)] = digits[k++];
      }
    }
  }
  const solved = solveGrid(empty, rng);
  if (!solved) {
    throw new Error('Failed to generate solved Sudoku grid');
  }
  return solved;
}
