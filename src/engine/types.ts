export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type CellValue = 0 | Digit;
export type Grid = number[]; // length 81, values 0..9

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type TechniqueId =
  | 'conflict'
  | 'naked-single'
  | 'hidden-single'
  | 'naked-pair'
  | 'hidden-pair'
  | 'pointing'
  | 'box-line'
  | 'naked-triple'
  | 'hidden-triple'
  | 'x-wing'
  | 'direct-reveal';

export type UnitKind = 'row' | 'col' | 'box';

export interface UnitRef {
  kind: UnitKind;
  index: number; // 0..8
}

export interface CandidateElimination {
  cellIndex: number;
  digit: Digit;
}

export interface HintStep {
  technique: TechniqueId;
  title: string;
  nudgeText: string;
  explainText: string;
  applyText: string;
  /** Primary cells involved in the logical pattern (spotlight ring) */
  targetCells: number[];
  /** Supporting / peer / context cells shaded lightly */
  contextCells: number[];
  /** Units (row/col/box) highlighted softly */
  contextUnits: UnitRef[];
  /** Digit(s) central to the pattern */
  focusDigits: Digit[];
  /** If placing a deduced digit directly */
  placement?: {
    cellIndex: number;
    digit: Digit;
  };
  /** If eliminating candidate pencil marks */
  eliminations: CandidateElimination[];
  /** If user has wrong entries conflicting with the unique solution */
  conflicts?: number[];
  /** True when the puzzle required a direct fallback reveal beyond implemented techniques */
  isFallback?: boolean;
}

export interface PuzzleRecord {
  id: string;
  seed: string;
  difficulty: Difficulty;
  clues: Grid;
  solution: Grid;
  clueCount: number;
  maxTechnique: TechniqueId;
  score: number;
  isDaily?: boolean;
  dailyDate?: string;
}

export interface DifficultyMeta {
  id: Difficulty;
  label: string;
  clueRange: [number, number];
  techniqueSummary: string;
  description: string;
  minScore: number;
  maxScore: number;
}

export const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    clueRange: [38, 43],
    techniqueSummary: 'Singles',
    description: 'Brisk, relaxing warm-up using Naked & Box Hidden Singles.',
    minScore: 0,
    maxScore: 60,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    clueRange: [32, 37],
    techniqueSummary: 'Pairs',
    description: 'Thoughtful scanning with Hidden Singles and Naked/Hidden Pairs.',
    minScore: 61,
    maxScore: 140,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    clueRange: [27, 32],
    techniqueSummary: 'Pointing',
    description: 'Locked candidates, Box-Line reduction, and Triples.',
    minScore: 141,
    maxScore: 260,
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    clueRange: [23, 28],
    techniqueSummary: 'X-Wing',
    description: 'Deep pattern recognition including X-Wing eliminations.',
    minScore: 261,
    maxScore: 460,
  },
  master: {
    id: 'master',
    label: 'Master',
    clueRange: [20, 26],
    techniqueSummary: 'Advanced',
    description: 'Sparse symmetrical puzzles requiring layered chains & insight.',
    minScore: 461,
    maxScore: 9999,
  },
};

export const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'expert', 'master'];
