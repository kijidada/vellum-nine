import type { Digit, Grid, UnitKind } from './types';

export const ALL_DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const ALL_MASK = 0b111111111; // bits 0..8 represent digits 1..9

export const digitBit = (d: number): number => 1 << (d - 1);

export const rowOf = (index: number): number => Math.floor(index / 9);
export const colOf = (index: number): number => index % 9;
export const boxOf = (index: number): number => Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);
export const cellIndex = (row: number, col: number): number => row * 9 + col;

export const ROWS: readonly (readonly number[])[] = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => r * 9 + c),
);

export const COLS: readonly (readonly number[])[] = Array.from({ length: 9 }, (_, c) =>
  Array.from({ length: 9 }, (_, r) => r * 9 + c),
);

export const BOXES: readonly (readonly number[])[] = Array.from({ length: 9 }, (_, b) => {
  const br = Math.floor(b / 3) * 3;
  const bc = (b % 3) * 3;
  const out: number[] = [];
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      out.push((br + dr) * 9 + (bc + dc));
    }
  }
  return out;
});

export interface UnitListEntry {
  kind: UnitKind;
  index: number;
  cells: readonly number[];
}

export const ALL_UNITS: readonly UnitListEntry[] = [
  ...ROWS.map((cells, index) => ({ kind: 'row' as const, index, cells })),
  ...COLS.map((cells, index) => ({ kind: 'col' as const, index, cells })),
  ...BOXES.map((cells, index) => ({ kind: 'box' as const, index, cells })),
];

export const PEERS: readonly (readonly number[])[] = Array.from({ length: 81 }, (_, idx) => {
  const r = rowOf(idx);
  const c = colOf(idx);
  const b = boxOf(idx);
  const set = new Set<number>([...ROWS[r], ...COLS[c], ...BOXES[b]]);
  set.delete(idx);
  return Array.from(set);
});

export function popCount(mask: number): number {
  let n = mask;
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

export function maskToDigits(mask: number): Digit[] {
  const out: Digit[] = [];
  for (let d = 1; d <= 9; d++) {
    if ((mask & digitBit(d)) !== 0) out.push(d as Digit);
  }
  return out;
}

export function digitsToMask(digits: readonly number[]): number {
  let m = 0;
  for (const d of digits) {
    if (d >= 1 && d <= 9) m |= digitBit(d);
  }
  return m;
}

/**
 * Computes candidate bitmasks (length 81) strictly from current filled values on grid.
 * Filled cells get mask 0.
 */
export function computeCandidates(grid: Grid): number[] {
  const rowUsed = new Int32Array(9);
  const colUsed = new Int32Array(9);
  const boxUsed = new Int32Array(9);

  for (let i = 0; i < 81; i++) {
    const val = grid[i];
    if (val >= 1 && val <= 9) {
      const bit = digitBit(val);
      rowUsed[rowOf(i)] |= bit;
      colUsed[colOf(i)] |= bit;
      boxUsed[boxOf(i)] |= bit;
    }
  }

  const cands = new Array<number>(81);
  for (let i = 0; i < 81; i++) {
    if (grid[i] !== 0) {
      cands[i] = 0;
    } else {
      const used = rowUsed[rowOf(i)] | colUsed[colOf(i)] | boxUsed[boxOf(i)];
      cands[i] = ALL_MASK & ~used;
    }
  }
  return cands;
}

/** Returns indices of all cells that directly conflict with another identical digit in row/col/box. */
export function findRuleConflicts(grid: Grid): Set<number> {
  const conflicts = new Set<number>();
  for (const unit of ALL_UNITS) {
    const seen = new Map<number, number[]>();
    for (const idx of unit.cells) {
      const val = grid[idx];
      if (val >= 1 && val <= 9) {
        const list = seen.get(val) ?? [];
        list.push(idx);
        seen.set(val, list);
      }
    }
    for (const list of seen.values()) {
      if (list.length > 1) {
        for (const idx of list) conflicts.add(idx);
      }
    }
  }
  return conflicts;
}

/** Returns completed units (row, col, box) where all 9 digits 1..9 are present with zero duplicates. */
export function getCompletedUnits(grid: Grid): {
  rows: number[];
  cols: number[];
  boxes: number[];
  digits: Digit[];
} {
  const rows: number[] = [];
  const cols: number[] = [];
  const boxes: number[] = [];
  const digitCounts = new Array<number>(10).fill(0);

  for (let r = 0; r < 9; r++) {
    let mask = 0;
    for (const idx of ROWS[r]) {
      const v = grid[idx];
      if (v >= 1 && v <= 9) mask |= digitBit(v);
    }
    if (mask === ALL_MASK) rows.push(r);
  }
  for (let c = 0; c < 9; c++) {
    let mask = 0;
    for (const idx of COLS[c]) {
      const v = grid[idx];
      if (v >= 1 && v <= 9) mask |= digitBit(v);
    }
    if (mask === ALL_MASK) cols.push(c);
  }
  for (let b = 0; b < 9; b++) {
    let mask = 0;
    for (const idx of BOXES[b]) {
      const v = grid[idx];
      if (v >= 1 && v <= 9) mask |= digitBit(v);
    }
    if (mask === ALL_MASK) boxes.push(b);
  }

  for (let i = 0; i < 81; i++) {
    const v = grid[i];
    if (v >= 1 && v <= 9) digitCounts[v]++;
  }
  const conflicts = findRuleConflicts(grid);
  const digits: Digit[] = [];
  for (let d = 1; d <= 9; d++) {
    if (digitCounts[d] === 9) {
      let clean = true;
      for (let i = 0; i < 81; i++) {
        if (grid[i] === d && conflicts.has(i)) {
          clean = false;
          break;
        }
      }
      if (clean) digits.push(d as Digit);
    }
  }
  return { rows, cols, boxes, digits };
}

export function gridToString(grid: Grid): string {
  return grid.map((v) => (v >= 1 && v <= 9 ? String(v) : '.')).join('');
}

export function stringToGrid(str: string): Grid {
  const clean = str.replace(/[^0-9.]/g, '');
  if (clean.length !== 81) {
    throw new Error(`Expected 81-char Sudoku string, got ${clean.length}`);
  }
  return Array.from(clean, (ch) => (ch === '.' || ch === '0' ? 0 : Number(ch)));
}

export function areSameCellUnit(a: number, b: number): boolean {
  return rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b);
}

/** Simple deterministic PRNG (Mulberry32) */
export function createSeededRng(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function areGridsEqual(a: Grid, b: Grid): boolean {
  for (let i = 0; i < 81; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function isGridCompleteAndValid(grid: Grid): boolean {
  for (let i = 0; i < 81; i++) {
    if (grid[i] < 1 || grid[i] > 9) return false;
  }
  return findRuleConflicts(grid).size === 0;
}

export function countClues(grid: Grid): number {
  let c = 0;
  for (let i = 0; i < 81; i++) {
    if (grid[i] >= 1 && grid[i] <= 9) c++;
  }
  return c;
}
