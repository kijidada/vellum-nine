import { stringToGrid } from '../engine/bitmask';
import type { Difficulty, PuzzleRecord } from '../engine/types';

function makeRecord(
  id: string,
  seed: string,
  difficulty: Difficulty,
  clueCount: number,
  maxTechnique: PuzzleRecord['maxTechnique'],
  score: number,
  cluesStr: string,
  solutionStr: string,
): PuzzleRecord {
  return {
    id,
    seed,
    difficulty,
    clueCount,
    maxTechnique,
    score,
    clues: stringToGrid(cluesStr),
    solution: stringToGrid(solutionStr),
  };
}

/**
 * 100% algorithmically generated & uniqueness-verified starter puzzle bank.
 * Zero puzzles copied from external publications.
 */
export const STARTER_PUZZLES: Record<Difficulty, PuzzleRecord[]> = {
  easy: [
    makeRecord(
      'easy-vellum-starter-easy-1',
      'vellum-starter-easy-1',
      'easy',
      42,
      'naked-single',
      39,
      '.6758...4..39.45...8..263..172659..88.......55..842197..431..6...14.78..3...6574.',
      '967583214213974586485126379172659438849731625536842197754318962621497853398265741',
    ),
    makeRecord(
      'easy-vellum-starter-easy-2',
      'vellum-starter-easy-2',
      'easy',
      42,
      'naked-single',
      39,
      '5..4.271......5..4.926.7..597.32.581.5.9.1.2.281.56.438..2.317.1..5......491.8..2',
      '538492716617835294492617835976324581354981627281756943865243179123579468749168352',
    ),
  ],
  medium: [
    makeRecord(
      'medium-vellum-starter-medium-1',
      'vellum-starter-medium-1',
      'medium',
      32,
      'hidden-single',
      52,
      '.......1.8.913.5.25..9...3...32.5.67...4.3...21.6.73...3...8..17.8.214.9.5.......',
      '376852914849136572521974836493285167687413295215697348934568721768321459152749683',
    ),
    makeRecord(
      'medium-vellum-starter-medium-2',
      'vellum-starter-medium-2',
      'medium',
      33,
      'hidden-single',
      54,
      '13...9..7.5.1.8239...5....8.46.1......5.9.7......5.48.4....5...2817.6.5.5..9...23',
      '138429567654178239972563148746812395825394716319657482493285671281736954567941823',
    ),
  ],
  hard: [
    makeRecord(
      'hard-vellum-starter-hard-1',
      'vellum-starter-hard-1',
      'hard',
      27,
      'pointing',
      88,
      '.3.8...1.8.......45.71...9.16.49........2........86.52.1...84.33.......5.7...4.8.',
      '436859217891267534527143896162495378758321649943786152619578423384912765275634981',
    ),
    makeRecord(
      'hard-vellum-starter-hard-2',
      'vellum-starter-hard-2',
      'hard',
      27,
      'naked-pair',
      80,
      '314....8..2..87.6....3...9....6.3....8...2.169....1.........3.84..5...7.23....6.9',
      '314965782529187463876324195145693827783452916962871534657219348498536271231748659',
    ),
  ],
  expert: [
    makeRecord(
      'expert-vellum-exp-27',
      'vellum-exp-27',
      'expert',
      26,
      'x-wing',
      237,
      '.3.....67..2.7...8.6...1......79...2.7.1.8.9.4...56......9...8.7...8.6..91.....4.',
      '839425167142679538567831924681793452275148396493256871326914785754382619918567243',
    ),
    makeRecord(
      'expert-vellum-exp-44',
      'vellum-exp-44',
      'expert',
      28,
      'x-wing',
      343,
      '5..9.4.1...621..54.4........6..35...3.......2...62..9........8.42..983...8.3.7..9',
      '538974216796213854142586937269735148315849672874621593953462781427198365681357429',
    ),
  ],
  master: [
    makeRecord(
      'master-vellum-starter-master-1',
      'vellum-starter-master-1',
      'master',
      26,
      'direct-reveal',
      594,
      '....2......7..41.2..937..5.8.....9.1.4.....6.3.6.....5.7..436..5.39..2......6....',
      '185629734637854192429371856852436971741295368396187425278543619563918247914762583',
    ),
    makeRecord(
      'master-vellum-starter-master-2',
      'vellum-starter-master-2',
      'master',
      27,
      'direct-reveal',
      397,
      '..5684...41............7.45.32....8..9..5..2..5....36.84.9............53...3421..',
      '375684912416529837289137645132476589694853721758291364843915276921768453567342198',
    ),
  ],
};
