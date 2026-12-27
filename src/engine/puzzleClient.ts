import { STARTER_PUZZLES } from '../data/samplePuzzles';
import { generateDailyPuzzle, generatePuzzle, getTodayDateKey } from './generator';
import type { WorkerRequest, WorkerResponse } from './puzzleWorker';
import type { Difficulty, PuzzleRecord } from './types';

type WorkerPayload =
  | { type: 'generate'; difficulty: Difficulty; seed?: string }
  | { type: 'daily'; dateKey: string };

class PuzzleClient {
  private worker: Worker | null = null;
  private pending = new Map<string, (res: WorkerResponse) => void>();
  private cache = new Map<Difficulty, PuzzleRecord[]>();
  private dailyCache = new Map<string, PuzzleRecord>();
  private counter = 0;
  private warmupStarted = false;

  private ensureWorker(): Worker | null {
    if (typeof Worker === 'undefined') return null;
    if (this.worker) return this.worker;
    try {
      const worker = new Worker(new URL('./puzzleWorker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const res = event.data;
        const cb = this.pending.get(res.id);
        if (cb) {
          this.pending.delete(res.id);
          cb(res);
        }
      };
      worker.onerror = () => {
        this.worker = null;
      };
      this.worker = worker;
      return worker;
    } catch {
      return null;
    }
  }

  private callWorker(req: WorkerPayload): Promise<PuzzleRecord> {
    const worker = this.ensureWorker();
    if (!worker) {
      return Promise.resolve(
        req.type === 'daily'
          ? generateDailyPuzzle(req.dateKey)
          : generatePuzzle({ difficulty: req.difficulty, seed: req.seed }),
      );
    }

    const id = `req-${++this.counter}-${Date.now()}`;
    return new Promise<PuzzleRecord>((resolve, reject) => {
      this.pending.set(id, (res) => {
        if (res.ok) resolve(res.puzzle);
        else reject(new Error(res.error));
      });
      worker.postMessage({ ...req, id } as WorkerRequest);
    });
  }

  public getInstantStarter(difficulty: Difficulty): PuzzleRecord {
    const pool = this.cache.get(difficulty);
    if (pool && pool.length > 0) {
      const puzzle = pool.shift()!;
      void this.refill(difficulty);
      return puzzle;
    }
    const list = STARTER_PUZZLES[difficulty];
    const picked = list[Math.floor(Math.random() * list.length)];
    void this.refill(difficulty);
    return picked;
  }

  public async getPuzzle(difficulty: Difficulty): Promise<PuzzleRecord> {
    const pool = this.cache.get(difficulty);
    if (pool && pool.length > 0) {
      const next = pool.shift()!;
      void this.refill(difficulty);
      return next;
    }
    const generated = await this.callWorker({ type: 'generate', difficulty });
    void this.refill(difficulty);
    return generated;
  }

  public async getDailyPuzzle(dateKey = getTodayDateKey()): Promise<PuzzleRecord> {
    const cached = this.dailyCache.get(dateKey);
    if (cached) return cached;
    const puzzle = await this.callWorker({ type: 'daily', dateKey });
    this.dailyCache.set(dateKey, puzzle);
    return puzzle;
  }

  private async refill(difficulty: Difficulty): Promise<void> {
    const list = this.cache.get(difficulty) ?? [];
    if (list.length >= 1) return;
    try {
      const fresh = await this.callWorker({ type: 'generate', difficulty });
      const current = this.cache.get(difficulty) ?? [];
      if (current.length < 2) {
        current.push(fresh);
        this.cache.set(difficulty, current);
      }
    } catch {
      // ignore background refill error; starter bank stays available
    }
  }

  public warmUp(): void {
    if (this.warmupStarted || typeof Worker === 'undefined') return;
    this.warmupStarted = true;
    // Gently pre-generate one fresh board per tier off the main thread
    const tiers: Difficulty[] = ['easy', 'medium', 'hard', 'expert', 'master'];
    tiers.forEach((tier, idx) => {
      window.setTimeout(() => {
        void this.refill(tier);
      }, 300 + idx * 450);
    });
  }
}

export const puzzleClient = new PuzzleClient();
