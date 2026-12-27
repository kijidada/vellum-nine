import {
  ALL_DIGITS,
  ALL_UNITS,
  BOXES,
  COLS,
  ROWS,
  boxOf,
  colOf,
  digitBit,
  digitsToMask,
  maskToDigits,
  popCount,
  rowOf,
} from './bitmask';
import type { CandidateElimination, Digit, Grid, HintStep, TechniqueId, UnitKind, UnitRef } from './types';

const formatCoord = (idx: number): string => `R${rowOf(idx) + 1}C${colOf(idx) + 1}`;
const formatCoords = (indices: readonly number[]): string => indices.map(formatCoord).join(', ');
const formatUnit = (unit: UnitRef): string =>
  unit.kind === 'row' ? `Row ${unit.index + 1}` : unit.kind === 'col' ? `Column ${unit.index + 1}` : `Box ${unit.index + 1}`;
const formatDigits = (digits: readonly Digit[]): string =>
  digits.length === 1 ? `${digits[0]}` : digits.length === 2 ? `${digits[0]} & ${digits[1]}` : digits.join(', ');

function filterUsefulElims(elims: CandidateElimination[], cands: readonly number[], requireMask?: readonly number[]): CandidateElimination[] {
  return elims.filter((e) => {
    const bit = digitBit(e.digit);
    if ((cands[e.cellIndex] & bit) === 0) return false;
    if (requireMask && requireMask[e.cellIndex] !== 0 && (requireMask[e.cellIndex] & bit) === 0) {
      return false;
    }
    return true;
  });
}

function getBoxLineUnits(kind: UnitKind, index: number): readonly number[] {
  if (kind === 'row') return ROWS[index];
  if (kind === 'col') return COLS[index];
  return BOXES[index];
}

export function findNakedSingle(grid: Grid, cands: readonly number[]): HintStep | null {
  for (let i = 0; i < 81; i++) {
    if (grid[i] !== 0) continue;
    const mask = cands[i];
    if (popCount(mask) === 1) {
      const digit = maskToDigits(mask)[0];
      const r = rowOf(i);
      const c = colOf(i);
      const b = boxOf(i);
      const context = Array.from(new Set([...ROWS[r], ...COLS[c], ...BOXES[b]])).filter((x) => x !== i);
      return {
        technique: 'naked-single',
        title: 'Naked Single',
        nudgeText: `Only one digit can fit in ${formatCoord(i)}.`,
        explainText: `Every digit except ${digit} is already ruled out by ${formatCoord(i)}'s row, column, and box peers.`,
        applyText: `Placed ${digit} in ${formatCoord(i)}.`,
        targetCells: [i],
        contextCells: context,
        contextUnits: [
          { kind: 'row', index: r },
          { kind: 'col', index: c },
          { kind: 'box', index: b },
        ],
        focusDigits: [digit],
        placement: { cellIndex: i, digit },
        eliminations: [],
      };
    }
  }
  return null;
}

export function findHiddenSingle(grid: Grid, cands: readonly number[], boxOnly = false): HintStep | null {
  // Check boxes first because box hidden singles feel easiest to spot for humans
  const orderedUnits = boxOnly
    ? ALL_UNITS.filter((u) => u.kind === 'box')
    : [
        ...ALL_UNITS.filter((u) => u.kind === 'box'),
        ...ALL_UNITS.filter((u) => u.kind === 'row'),
        ...ALL_UNITS.filter((u) => u.kind === 'col'),
      ];

  for (const unit of orderedUnits) {
    for (const d of ALL_DIGITS) {
      const bit = digitBit(d);
      let alreadyPlaced = false;
      const spots: number[] = [];
      for (const idx of unit.cells) {
        if (grid[idx] === d) {
          alreadyPlaced = true;
          break;
        }
        if (grid[idx] === 0 && (cands[idx] & bit) !== 0) {
          spots.push(idx);
        }
      }
      if (!alreadyPlaced && spots.length === 1) {
        const target = spots[0];
        const unitLabel = formatUnit({ kind: unit.kind, index: unit.index });
        return {
          technique: 'hidden-single',
          title: `Hidden Single · ${unitLabel}`,
          nudgeText: `Look closely at where ${d} can go inside ${unitLabel}.`,
          explainText: `Within ${unitLabel}, ${formatCoord(target)} is the only remaining cell that can hold ${d}.`,
          applyText: `Placed ${d} in ${formatCoord(target)}.`,
          targetCells: [target],
          contextCells: unit.cells.filter((x) => x !== target),
          contextUnits: [{ kind: unit.kind, index: unit.index }],
          focusDigits: [d],
          placement: { cellIndex: target, digit: d },
          eliminations: [],
        };
      }
    }
  }
  return null;
}

export function findNakedPair(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const unit of ALL_UNITS) {
    const pairs = unit.cells.filter((i) => grid[i] === 0 && popCount(cands[i]) === 2);
    for (let a = 0; a < pairs.length; a++) {
      for (let b = a + 1; b < pairs.length; b++) {
        const i1 = pairs[a];
        const i2 = pairs[b];
        if (cands[i1] !== cands[i2]) continue;
        const pairMask = cands[i1];
        const digits = maskToDigits(pairMask);
        const rawElims: CandidateElimination[] = [];
        for (const peer of unit.cells) {
          if (peer === i1 || peer === i2 || grid[peer] !== 0) continue;
          const overlap = cands[peer] & pairMask;
          if (overlap !== 0) {
            for (const d of maskToDigits(overlap)) {
              rawElims.push({ cellIndex: peer, digit: d });
            }
          }
        }
        const elims = filterUsefulElims(rawElims, cands, requireMask);
        if (elims.length > 0) {
          const unitLabel = formatUnit({ kind: unit.kind, index: unit.index });
          return {
            technique: 'naked-pair',
            title: `Naked Pair · ${unitLabel}`,
            nudgeText: `Two cells in ${unitLabel} share the exact same pair of candidates (${formatDigits(digits)}).`,
            explainText: `${formatCoord(i1)} and ${formatCoord(i2)} must hold ${formatDigits(digits)}, so those digits can be removed from other cells in ${unitLabel}.`,
            applyText: `Removed ${elims.length} candidate${elims.length === 1 ? '' : 's'} from ${unitLabel}.`,
            targetCells: [i1, i2],
            contextCells: unit.cells.filter((x) => x !== i1 && x !== i2),
            contextUnits: [{ kind: unit.kind, index: unit.index }],
            focusDigits: digits,
            eliminations: elims,
          };
        }
      }
    }
  }
  return null;
}

export function findHiddenPair(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const unit of ALL_UNITS) {
    const digitCells = new Map<Digit, number[]>();
    for (const d of ALL_DIGITS) {
      const bit = digitBit(d);
      const list = unit.cells.filter((i) => grid[i] === 0 && (cands[i] & bit) !== 0);
      if (list.length === 2) digitCells.set(d, list);
    }
    const candidates = Array.from(digitCells.keys());
    for (let a = 0; a < candidates.length; a++) {
      for (let b = a + 1; b < candidates.length; b++) {
        const d1 = candidates[a];
        const d2 = candidates[b];
        const l1 = digitCells.get(d1)!;
        const l2 = digitCells.get(d2)!;
        if (l1[0] !== l2[0] || l1[1] !== l2[1]) continue;
        const pairMask = digitsToMask([d1, d2]);
        const rawElims: CandidateElimination[] = [];
        for (const cell of l1) {
          const extra = cands[cell] & ~pairMask;
          for (const d of maskToDigits(extra)) {
            rawElims.push({ cellIndex: cell, digit: d });
          }
        }
        const elims = filterUsefulElims(rawElims, cands, requireMask);
        if (elims.length > 0) {
          const unitLabel = formatUnit({ kind: unit.kind, index: unit.index });
          return {
            technique: 'hidden-pair',
            title: `Hidden Pair · ${unitLabel}`,
            nudgeText: `Notice where ${d1} and ${d2} are restricted inside ${unitLabel}.`,
            explainText: `${d1} and ${d2} can only appear in ${formatCoord(l1[0])} and ${formatCoord(l1[1])}, so all other candidates in those two cells can be cleared.`,
            applyText: `Cleared ${elims.length} extra candidate${elims.length === 1 ? '' : 's'} from ${formatCoords(l1)}.`,
            targetCells: [...l1],
            contextCells: unit.cells.filter((x) => !l1.includes(x)),
            contextUnits: [{ kind: unit.kind, index: unit.index }],
            focusDigits: [d1, d2],
            eliminations: elims,
          };
        }
      }
    }
  }
  return null;
}

export function findPointing(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (let b = 0; b < 9; b++) {
    const boxCells = BOXES[b];
    for (const d of ALL_DIGITS) {
      const bit = digitBit(d);
      const spots = boxCells.filter((i) => grid[i] === 0 && (cands[i] & bit) !== 0);
      if (spots.length < 2 || spots.length > 3) continue;

      const sameRow = spots.every((i) => rowOf(i) === rowOf(spots[0]));
      const sameCol = spots.every((i) => colOf(i) === colOf(spots[0]));

      if (sameRow || sameCol) {
        const lineKind: UnitKind = sameRow ? 'row' : 'col';
        const lineIdx = sameRow ? rowOf(spots[0]) : colOf(spots[0]);
        const lineCells = getBoxLineUnits(lineKind, lineIdx);
        const rawElims: CandidateElimination[] = [];
        for (const peer of lineCells) {
          if (boxOf(peer) === b || grid[peer] !== 0) continue;
          if ((cands[peer] & bit) !== 0) {
            rawElims.push({ cellIndex: peer, digit: d });
          }
        }
        const elims = filterUsefulElims(rawElims, cands, requireMask);
        if (elims.length > 0) {
          const lineLabel = formatUnit({ kind: lineKind, index: lineIdx });
          const patternName = spots.length === 2 ? 'Pointing Pair' : 'Pointing Triple';
          return {
            technique: 'pointing',
            title: `${patternName} · Box ${b + 1}`,
            nudgeText: `Look closely at digit ${d} in Box ${b + 1}.`,
            explainText: `${d} in Box ${b + 1} is locked to ${lineLabel} (${formatCoords(spots)}), eliminating other ${d} candidates along ${lineLabel}.`,
            applyText: `Eliminated ${d} from ${elims.length} cell${elims.length === 1 ? '' : 's'} in ${lineLabel}.`,
            targetCells: spots,
            contextCells: Array.from(new Set([...boxCells, ...lineCells])).filter((x) => !spots.includes(x)),
            contextUnits: [
              { kind: 'box', index: b },
              { kind: lineKind, index: lineIdx },
            ],
            focusDigits: [d],
            eliminations: elims,
          };
        }
      }
    }
  }
  return null;
}

export function findBoxLineReduction(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const kind of ['row', 'col'] as const) {
    for (let idx = 0; idx < 9; idx++) {
      const lineCells = getBoxLineUnits(kind, idx);
      for (const d of ALL_DIGITS) {
        const bit = digitBit(d);
        const spots = lineCells.filter((i) => grid[i] === 0 && (cands[i] & bit) !== 0);
        if (spots.length < 2 || spots.length > 3) continue;
        const b = boxOf(spots[0]);
        if (!spots.every((i) => boxOf(i) === b)) continue;

        const rawElims: CandidateElimination[] = [];
        for (const peer of BOXES[b]) {
          const onLine = kind === 'row' ? rowOf(peer) === idx : colOf(peer) === idx;
          if (onLine || grid[peer] !== 0) continue;
          if ((cands[peer] & bit) !== 0) {
            rawElims.push({ cellIndex: peer, digit: d });
          }
        }
        const elims = filterUsefulElims(rawElims, cands, requireMask);
        if (elims.length > 0) {
          const lineLabel = formatUnit({ kind, index: idx });
          return {
            technique: 'box-line',
            title: `Box-Line Reduction · ${lineLabel}`,
            nudgeText: `Check where ${d} can sit inside ${lineLabel}.`,
            explainText: `Every ${d} in ${lineLabel} lies inside Box ${b + 1}, so ${d} can be removed from the rest of Box ${b + 1}.`,
            applyText: `Eliminated ${d} from ${elims.length} cell${elims.length === 1 ? '' : 's'} in Box ${b + 1}.`,
            targetCells: spots,
            contextCells: Array.from(new Set([...lineCells, ...BOXES[b]])).filter((x) => !spots.includes(x)),
            contextUnits: [
              { kind, index: idx },
              { kind: 'box', index: b },
            ],
            focusDigits: [d],
            eliminations: elims,
          };
        }
      }
    }
  }
  return null;
}

export function findNakedTriple(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const unit of ALL_UNITS) {
    const elig = unit.cells.filter((i) => {
      if (grid[i] !== 0) return false;
      const cnt = popCount(cands[i]);
      return cnt >= 2 && cnt <= 3;
    });
    for (let a = 0; a < elig.length; a++) {
      for (let b = a + 1; b < elig.length; b++) {
        const unionAB = cands[elig[a]] | cands[elig[b]];
        if (popCount(unionAB) > 3) continue;
        for (let c = b + 1; c < elig.length; c++) {
          const union = unionAB | cands[elig[c]];
          if (popCount(union) !== 3) continue;
          const triple = [elig[a], elig[b], elig[c]];
          const digits = maskToDigits(union);
          const rawElims: CandidateElimination[] = [];
          for (const peer of unit.cells) {
            if (triple.includes(peer) || grid[peer] !== 0) continue;
            const overlap = cands[peer] & union;
            for (const d of maskToDigits(overlap)) {
              rawElims.push({ cellIndex: peer, digit: d });
            }
          }
          const elims = filterUsefulElims(rawElims, cands, requireMask);
          if (elims.length > 0) {
            const unitLabel = formatUnit({ kind: unit.kind, index: unit.index });
            return {
              technique: 'naked-triple',
              title: `Naked Triple · ${unitLabel}`,
              nudgeText: `Three cells in ${unitLabel} only allow ${formatDigits(digits)}.`,
              explainText: `${formatCoords(triple)} together contain only ${formatDigits(digits)}, eliminating those digits from the rest of ${unitLabel}.`,
              applyText: `Removed ${elims.length} candidate${elims.length === 1 ? '' : 's'} from ${unitLabel}.`,
              targetCells: triple,
              contextCells: unit.cells.filter((x) => !triple.includes(x)),
              contextUnits: [{ kind: unit.kind, index: unit.index }],
              focusDigits: digits,
              eliminations: elims,
            };
          }
        }
      }
    }
  }
  return null;
}

export function findHiddenTriple(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const unit of ALL_UNITS) {
    const entries: { d: Digit; mask: number; cells: number[] }[] = [];
    for (const d of ALL_DIGITS) {
      const bit = digitBit(d);
      const cells = unit.cells.filter((i) => grid[i] === 0 && (cands[i] & bit) !== 0);
      if (cells.length >= 2 && cells.length <= 3) {
        entries.push({ d, mask: bit, cells });
      }
    }
    for (let a = 0; a < entries.length; a++) {
      for (let b = a + 1; b < entries.length; b++) {
        for (let c = b + 1; c < entries.length; c++) {
          const unionCells = Array.from(
            new Set([...entries[a].cells, ...entries[b].cells, ...entries[c].cells]),
          );
          if (unionCells.length !== 3) continue;
          const keepMask = entries[a].mask | entries[b].mask | entries[c].mask;
          const digits: Digit[] = [entries[a].d, entries[b].d, entries[c].d];
          const rawElims: CandidateElimination[] = [];
          for (const cell of unionCells) {
            const extra = cands[cell] & ~keepMask;
            for (const d of maskToDigits(extra)) {
              rawElims.push({ cellIndex: cell, digit: d });
            }
          }
          const elims = filterUsefulElims(rawElims, cands, requireMask);
          if (elims.length > 0) {
            const unitLabel = formatUnit({ kind: unit.kind, index: unit.index });
            return {
              technique: 'hidden-triple',
              title: `Hidden Triple · ${unitLabel}`,
              nudgeText: `Look at where ${formatDigits(digits)} can fit inside ${unitLabel}.`,
              explainText: `${formatDigits(digits)} are confined to ${formatCoords(unionCells)}, clearing other candidates from those three cells.`,
              applyText: `Cleared ${elims.length} extra candidate${elims.length === 1 ? '' : 's'} from ${formatCoords(unionCells)}.`,
              targetCells: unionCells,
              contextCells: unit.cells.filter((x) => !unionCells.includes(x)),
              contextUnits: [{ kind: unit.kind, index: unit.index }],
              focusDigits: digits,
              eliminations: elims,
            };
          }
        }
      }
    }
  }
  return null;
}

export function findXWing(grid: Grid, cands: readonly number[], requireMask?: readonly number[]): HintStep | null {
  for (const baseKind of ['row', 'col'] as const) {
    const coverKind: UnitKind = baseKind === 'row' ? 'col' : 'row';
    for (const d of ALL_DIGITS) {
      const bit = digitBit(d);
      const linesWithTwo: { lineIdx: number; covers: [number, number] }[] = [];
      for (let i = 0; i < 9; i++) {
        const lineCells = getBoxLineUnits(baseKind, i);
        const spots = lineCells.filter((cell) => grid[cell] === 0 && (cands[cell] & bit) !== 0);
        if (spots.length === 2) {
          const p0 = baseKind === 'row' ? colOf(spots[0]) : rowOf(spots[0]);
          const p1 = baseKind === 'row' ? colOf(spots[1]) : rowOf(spots[1]);
          linesWithTwo.push({ lineIdx: i, covers: [p0, p1] });
        }
      }

      for (let a = 0; a < linesWithTwo.length; a++) {
        for (let b = a + 1; b < linesWithTwo.length; b++) {
          const l1 = linesWithTwo[a];
          const l2 = linesWithTwo[b];
          if (l1.covers[0] !== l2.covers[0] || l1.covers[1] !== l2.covers[1]) continue;

          const [c1, c2] = l1.covers;
          const corners =
            baseKind === 'row'
              ? [l1.lineIdx * 9 + c1, l1.lineIdx * 9 + c2, l2.lineIdx * 9 + c1, l2.lineIdx * 9 + c2]
              : [c1 * 9 + l1.lineIdx, c2 * 9 + l1.lineIdx, c1 * 9 + l2.lineIdx, c2 * 9 + l2.lineIdx];

          const rawElims: CandidateElimination[] = [];
          const coverCells = [...getBoxLineUnits(coverKind, c1), ...getBoxLineUnits(coverKind, c2)];
          for (const peer of coverCells) {
            if (corners.includes(peer) || grid[peer] !== 0) continue;
            if ((cands[peer] & bit) !== 0) {
              rawElims.push({ cellIndex: peer, digit: d });
            }
          }
          const elims = filterUsefulElims(rawElims, cands, requireMask);
          if (elims.length > 0) {
            const bLabel = baseKind === 'row' ? `Rows ${l1.lineIdx + 1} & ${l2.lineIdx + 1}` : `Columns ${l1.lineIdx + 1} & ${l2.lineIdx + 1}`;
            const cLabel = coverKind === 'col' ? `Columns ${c1 + 1} & ${c2 + 1}` : `Rows ${c1 + 1} & ${c2 + 1}`;
            return {
              technique: 'x-wing',
              title: `X-Wing · Digit ${d}`,
              nudgeText: `Look for a rectangle pattern for ${d} across ${bLabel}.`,
              explainText: `In ${bLabel}, ${d} only appears in ${cLabel}. That locks ${d} to those four corners, eliminating ${d} elsewhere along ${cLabel}.`,
              applyText: `Eliminated ${d} from ${elims.length} cell${elims.length === 1 ? '' : 's'} along ${cLabel}.`,
              targetCells: corners,
              contextCells: Array.from(
                new Set([
                  ...getBoxLineUnits(baseKind, l1.lineIdx),
                  ...getBoxLineUnits(baseKind, l2.lineIdx),
                  ...coverCells,
                ]),
              ).filter((x) => !corners.includes(x)),
              contextUnits: [
                { kind: baseKind, index: l1.lineIdx },
                { kind: baseKind, index: l2.lineIdx },
                { kind: coverKind, index: c1 },
                { kind: coverKind, index: c2 },
              ],
              focusDigits: [d],
              eliminations: elims,
            };
          }
        }
      }
    }
  }
  return null;
}

export const TECHNIQUE_RANK: Record<TechniqueId, number> = {
  conflict: 0,
  'naked-single': 1,
  'hidden-single': 2,
  'naked-pair': 3,
  'hidden-pair': 4,
  pointing: 5,
  'box-line': 6,
  'naked-triple': 7,
  'hidden-triple': 8,
  'x-wing': 9,
  'direct-reveal': 10,
};

export const TECHNIQUE_WEIGHT: Record<TechniqueId, number> = {
  conflict: 0,
  'naked-single': 1,
  'hidden-single': 2,
  'naked-pair': 10,
  'hidden-pair': 16,
  pointing: 18,
  'box-line': 22,
  'naked-triple': 28,
  'hidden-triple': 36,
  'x-wing': 70,
  'direct-reveal': 180,
};

export function findNextLogicalStep(
  grid: Grid,
  cands: readonly number[],
  requireMask?: readonly number[],
): HintStep | null {
  return (
    findNakedSingle(grid, cands) ??
    findHiddenSingle(grid, cands, true) ??
    findHiddenSingle(grid, cands, false) ??
    findNakedPair(grid, cands, requireMask) ??
    findPointing(grid, cands, requireMask) ??
    findBoxLineReduction(grid, cands, requireMask) ??
    findHiddenPair(grid, cands, requireMask) ??
    findNakedTriple(grid, cands, requireMask) ??
    findHiddenTriple(grid, cands, requireMask) ??
    findXWing(grid, cands, requireMask)
  );
}
