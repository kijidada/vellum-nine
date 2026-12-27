import { countClues, createSeededRng, shuffleWithRng } from './bitmask';
import { gradePuzzle } from './grader';
import { generateSolvedBoard, hasUniqueSolution } from './solver';
import { DIFFICULTY_META, type Difficulty, type Grid, type PuzzleRecord } from './types';

function makeSeedString(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getSymmetricPair(idx: number): [number, number] {
  return [idx, 80 - idx];
}

function carveOnce(
  solution: Grid,
  targetClues: number,
  rng: () => number,
  symmetric: boolean,
): Grid {
  const board = [...solution];
  const indices = shuffleWithRng(
    symmetric ? Array.from({ length: 41 }, (_, i) => i) : Array.from({ length: 81 }, (_, i) => i),
    rng,
  );
  let clues = 81;

  for (const idx of indices) {
    if (clues <= targetClues) break;
    const pair = symmetric ? getSymmetricPair(idx) : [idx];
    const uniquePair = pair[0] === pair[1] ? [pair[0]] : pair;
    if (uniquePair.some((i) => board[i] === 0)) continue;

    const saved = uniquePair.map((i) => board[i]);
    for (const i of uniquePair) board[i] = 0;

    if (!hasUniqueSolution(board)) {
      uniquePair.forEach((cell, k) => {
        board[cell] = saved[k];
      });
    } else {
      clues -= uniquePair.length;
    }
  }
  return board;
}

const RANK_DIST: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
  expert: 3,
  master: 4,
};

export interface GenerateOptions {
  difficulty: Difficulty;
  seed?: string;
  maxAttempts?: number;
  isDaily?: boolean;
  dailyDate?: string;
}

/**
 * Generates a unique-solution Sudoku puzzle matching the target difficulty band.
 * Always returns a verified unique puzzle, choosing the closest match if maxAttempts hits.
 */
export function generatePuzzle(options: GenerateOptions): PuzzleRecord {
  const { difficulty, isDaily, dailyDate } = options;
  const seed = options.seed ?? makeSeedString(difficulty);
  const rng = createSeededRng(seed);
  const meta = DIFFICULTY_META[difficulty];
  const [minClues, maxClues] = meta.clueRange;
  const maxAttempts =
    options.maxAttempts ??
    (difficulty === 'easy' ? 14 : difficulty === 'medium' ? 22 : difficulty === 'hard' ? 32 : 42);

  let best: {
    clues: Grid;
    solution: Grid;
    grade: ReturnType<typeof gradePuzzle>;
    dist: number;
  } | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = generateSolvedBoard(rng);
    const targetClues =
      minClues + Math.floor(rng() * (Math.max(1, maxClues - minClues + 1)));
    const useSymmetric = attempt < Math.floor(maxAttempts * 0.72) || difficulty === 'easy' || difficulty === 'medium';
    const clues = carveOnce(solution, targetClues, rng, useSymmetric);
    const grade = gradePuzzle(clues);
    const diffDist = Math.abs(RANK_DIST[grade.difficulty] - RANK_DIST[difficulty]);
    const clueTargetMid = (minClues + maxClues) / 2;
    const clueDist = Math.abs(grade.clueCount - clueTargetMid) / 10;
    const totalDist = diffDist * 10 + clueDist;

    if (!best || totalDist < best.dist) {
      best = { clues, solution, grade, dist: totalDist };
    }

    if (
      grade.difficulty === difficulty &&
      grade.clueCount >= minClues - 1 &&
      grade.clueCount <= maxClues + 1
    ) {
      return {
        id: `${difficulty}-${seed}`,
        seed,
        difficulty,
        clues,
        solution,
        clueCount: grade.clueCount,
        maxTechnique: grade.maxTechnique,
        score: grade.score,
        isDaily,
        dailyDate,
      };
    }
  }

  if (!best) {
    const solution = generateSolvedBoard(rng);
    const clues = carveOnce(solution, maxClues, rng, true);
    const grade = gradePuzzle(clues);
    return {
      id: `${difficulty}-${seed}`,
      seed,
      difficulty,
      clues,
      solution,
      clueCount: countClues(clues),
      maxTechnique: grade.maxTechnique,
      score: grade.score,
      isDaily,
      dailyDate,
    };
  }

  return {
    id: `${difficulty}-${seed}`,
    seed,
    difficulty: best.grade.difficulty,
    clues: best.clues,
    solution: best.solution,
    clueCount: best.grade.clueCount,
    maxTechnique: best.grade.maxTechnique,
    score: best.grade.score,
    isDaily,
    dailyDate,
  };
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyDifficulty(dateKey: string): Difficulty {
  const dayNum = Number(dateKey.replace(/-/g, '')) || 1;
  const cycle: Difficulty[] = ['easy', 'medium', 'hard', 'medium', 'hard', 'expert', 'medium'];
  return cycle[dayNum % cycle.length];
}

export function generateDailyPuzzle(dateKey = getTodayDateKey()): PuzzleRecord {
  const difficulty = getDailyDifficulty(dateKey);
  return generatePuzzle({
    difficulty,
    seed: `daily-${dateKey}`,
    isDaily: true,
    dailyDate: dateKey,
    maxAttempts: 24,
  });
}
