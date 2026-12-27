import { ALL_MASK, PEERS, colOf, computeCandidates, digitBit, popCount, rowOf } from './bitmask';
import { findNextLogicalStep } from './techniques';
import type { Digit, Grid, HintStep } from './types';

const formatCoord = (idx: number): string => `R${rowOf(idx) + 1}C${colOf(idx) + 1}`;

/**
 * Generates a progressive pedagogical hint for the current board state.
 * 1. Checks for any user entries conflicting with the unique solution first.
 * 2. Computes effective candidates (auto-candidates minus valid eliminations).
 * 3. Searches ordered human techniques (Naked Single -> X-Wing).
 * 4. Falls back gracefully to a labeled Direct Reveal if a Master step is beyond X-Wing.
 */
export function getProgressiveHint(
  currentGrid: Grid,
  solution: Grid,
  userNotes: readonly number[],
  clues: Grid,
  appliedElims?: ReadonlySet<string>,
): HintStep | null {
  // Step 1: Catch wrong user entries first so hints never lead the player astray
  const wrongCells: number[] = [];
  for (let i = 0; i < 81; i++) {
    if (clues[i] === 0 && currentGrid[i] !== 0 && currentGrid[i] !== solution[i]) {
      wrongCells.push(i);
    }
  }

  if (wrongCells.length > 0) {
    const first = wrongCells[0];
    return {
      technique: 'conflict',
      title: wrongCells.length === 1 ? 'Conflict Found' : `${wrongCells.length} Conflicts Found`,
      nudgeText: `Fix ${wrongCells.length === 1 ? 'a misplaced digit' : `${wrongCells.length} misplaced digits`} before hinting.`,
      explainText: `${wrongCells.map(formatCoord).slice(0, 3).join(', ')}${wrongCells.length > 3 ? '…' : ''} ${wrongCells.length === 1 ? 'does' : 'do'} not match the unique solution. Clear or undo ${wrongCells.length === 1 ? 'it' : 'them'} to stay on track.`,
      applyText: `Cleared ${wrongCells.length} conflicting entr${wrongCells.length === 1 ? 'y' : 'ies'}.`,
      targetCells: wrongCells,
      contextCells: PEERS[first].filter((p) => !wrongCells.includes(p)),
      contextUnits: [],
      focusDigits: Array.from(new Set(wrongCells.map((i) => currentGrid[i] as Digit))),
      eliminations: [],
      conflicts: wrongCells,
    };
  }

  if (!currentGrid.includes(0)) return null;

  // Step 2: Build true candidate mask (minus any previously applied hint eliminations)
  const cands = computeCandidates(currentGrid);
  if (appliedElims && appliedElims.size > 0) {
    for (const key of appliedElims) {
      const [cellStr, dStr] = key.split(':');
      const idx = Number(cellStr);
      const d = Number(dStr);
      if (idx >= 0 && idx < 81 && d >= 1 && d <= 9) {
        cands[idx] &= ~digitBit(d);
      }
    }
  }

  // Only require elimination candidates to exist in userNotes if the player has actually populated notes
  const anyUserNotes = userNotes.some((m, i) => currentGrid[i] === 0 && m !== 0);
  const requireMask = anyUserNotes ? userNotes : undefined;

  // Step 3: Search human logic techniques
  const step = findNextLogicalStep(currentGrid, cands, requireMask);
  if (step) return step;

  // Step 3b: Try again without requireMask (for players who cleared some notes or didn't auto-fill)
  if (requireMask) {
    const rawStep = findNextLogicalStep(currentGrid, cands);
    if (rawStep && rawStep.placement) return rawStep;
  }

  // Step 4: Graceful Direct Reveal fallback (chooses empty cell with fewest candidates)
  let bestCell = -1;
  let bestCount = 10;
  for (let i = 0; i < 81; i++) {
    if (currentGrid[i] !== 0) continue;
    const cnt = popCount(cands[i] & ALL_MASK);
    if (cnt < bestCount) {
      bestCount = cnt;
      bestCell = i;
    }
  }
  if (bestCell === -1) return null;
  const digit = solution[bestCell] as Digit;
  return {
    technique: 'direct-reveal',
    title: 'Direct Reveal · Advanced Step',
    nudgeText: `Look closely at ${formatCoord(bestCell)} — this board requires a multi-step chain beyond X-Wing.`,
    explainText: `Following the unique solution path, ${formatCoord(bestCell)} resolves to ${digit}.`,
    applyText: `Placed ${digit} in ${formatCoord(bestCell)}.`,
    targetCells: [bestCell],
    contextCells: [...PEERS[bestCell]],
    contextUnits: [
      { kind: 'row', index: rowOf(bestCell) },
      { kind: 'col', index: colOf(bestCell) },
      { kind: 'box', index: Math.floor(rowOf(bestCell) / 3) * 3 + Math.floor(colOf(bestCell) / 3) },
    ],
    focusDigits: [digit],
    placement: { cellIndex: bestCell, digit },
    eliminations: [],
    isFallback: true,
  };
}
