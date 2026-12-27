import { PEERS, computeCandidates, countClues, digitBit } from './bitmask';
import { TECHNIQUE_RANK, TECHNIQUE_WEIGHT, findNextLogicalStep } from './techniques';
import type { Difficulty, Grid, TechniqueId } from './types';

export interface GradeResult {
  difficulty: Difficulty;
  maxTechnique: TechniqueId;
  score: number;
  clueCount: number;
  solvedByLogic: boolean;
  stepsCount: number;
}

export function gradePuzzle(clues: Grid): GradeResult {
  const board = [...clues];
  const cands = computeCandidates(board);
  let maxTechnique: TechniqueId = 'naked-single';
  let score = 0;
  let stepsCount = 0;
  const clueCount = countClues(clues);

  while (board.includes(0)) {
    const step = findNextLogicalStep(board, cands);
    if (!step) {
      // Requires techniques beyond X-Wing -> Master tier
      const remaining = board.filter((v) => v === 0).length;
      score += 240 + remaining * 6;
      return {
        difficulty: 'master',
        maxTechnique: 'direct-reveal',
        score,
        clueCount,
        solvedByLogic: false,
        stepsCount,
      };
    }

    stepsCount++;
    if (TECHNIQUE_RANK[step.technique] > TECHNIQUE_RANK[maxTechnique]) {
      maxTechnique = step.technique;
    }
    score += TECHNIQUE_WEIGHT[step.technique];

    if (step.placement) {
      const { cellIndex, digit } = step.placement;
      board[cellIndex] = digit;
      cands[cellIndex] = 0;
      const bit = digitBit(digit);
      for (const peer of PEERS[cellIndex]) {
        cands[peer] &= ~bit;
      }
    } else if (step.eliminations.length > 0) {
      for (const el of step.eliminations) {
        cands[el.cellIndex] &= ~digitBit(el.digit);
      }
    } else {
      break;
    }
  }

  // Combine required logical technique with clue count & total weighted effort
  let difficulty: Difficulty;
  if (maxTechnique === 'x-wing') {
    difficulty = score >= 420 || clueCount <= 25 ? 'master' : 'expert';
  } else if (
    maxTechnique === 'hidden-triple' ||
    maxTechnique === 'naked-triple' ||
    maxTechnique === 'box-line'
  ) {
    difficulty = score >= 255 ? 'expert' : 'hard';
  } else if (maxTechnique === 'pointing' || maxTechnique === 'hidden-pair') {
    difficulty = clueCount <= 29 ? 'hard' : 'medium';
  } else if (maxTechnique === 'naked-pair') {
    difficulty = clueCount <= 30 ? 'hard' : 'medium';
  } else if (maxTechnique === 'hidden-single') {
    difficulty = clueCount <= 34 ? 'medium' : 'easy';
  } else {
    difficulty = 'easy';
  }

  // Guardrail so very dense boards never get mislabeled as Master/Expert
  if (difficulty === 'easy' && clueCount <= 32) difficulty = 'medium';
  if (difficulty === 'master' && clueCount >= 32) difficulty = 'expert';

  return {
    difficulty,
    maxTechnique,
    score,
    clueCount,
    solvedByLogic: true,
    stepsCount,
  };
}
