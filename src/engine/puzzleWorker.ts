import { generateDailyPuzzle, generatePuzzle } from './generator';
import type { Difficulty, PuzzleRecord } from './types';

export type WorkerRequest =
  | { id: string; type: 'generate'; difficulty: Difficulty; seed?: string }
  | { id: string; type: 'daily'; dateKey: string };

export type WorkerResponse =
  | { id: string; ok: true; puzzle: PuzzleRecord }
  | { id: string; ok: false; error: string };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  try {
    const puzzle =
      msg.type === 'daily'
        ? generateDailyPuzzle(msg.dateKey)
        : generatePuzzle({ difficulty: msg.difficulty, seed: msg.seed });
    const response: WorkerResponse = { id: msg.id, ok: true, puzzle };
    self.postMessage(response);
  } catch (err) {
    const response: WorkerResponse = {
      id: msg.id,
      ok: false,
      error: err instanceof Error ? err.message : 'Generation failed',
    };
    self.postMessage(response);
  }
};
