import { STARTER_PUZZLES } from '../data/samplePuzzles';
import { generateDailyPuzzle, generatePuzzle, getTodayDateKey } from './generator';
import type { WorkerRequest, WorkerResponse } from './puzzleWorker';
import type { Difficulty, PuzzleRecord } from './types';

type WorkerPayload =
  | { type: 'generate'; difficulty: Difficulty; seed?: string }
  | { type: 'daily'; dateKey: string };

class PuzzleClient {
  private worker: Worker | null = null;
  private rejectAllPending(reason: string): void {
    const err = new Error(reason);
    for (const [id, entry] of this.pending.entries()) {
      window.clearTimeout(entry.timerId);
      this.pending.delete(id);
      entry.resolve({ id, ok: false, error: err.message });
    }
  }

  private pending = new Map<
    string,
    { resolve: (res: WorkerResponse) => void; timerId: number }
  >();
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
        const entry = this.pending.get(res.id);
        if (entry) {
          window.clearTimeout(entry.timerId);
          this.pending.delete(res.id);
          entry.resolve(res);
        }
      };
      worker.onerror = () => {
        this.worker = null;
        this.rejectAllPending('Worker encountered an error');
      };
      worker.onmessageerror = () => {
        this.worker = null;
        this.rejectAllPending('Worker message error');
      };
      this.worker = worker;
      return worker;
    } catch {
      return null;
    }
  }

  private callWorker(req: WorkerPayload, timeoutMs = 4500): Promise<PuzzleRecord> {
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
      const timerId = window.setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('Puzzle generation timed out'));
      }, timeoutMs);

      this.pending.set(id, {
        timerId,
        resolve: (res) => {
          if (res.ok) resolve(res.puzzle);
          else reject(new Error(res.error));
        },
      });
      try {
        worker.postMessage({ ...req, id } as WorkerRequest);
      } catch (err) {
        window.clearTimeout(timerId);
        this.pending.delete(id);
        reject(err instanceof Error ? err : new Error('Failed to post worker request'));
      }
    });
  }

  public getInstantStarter(difficulty: Difficulty, excludeId?: string): PuzzleRecord {
    const pool = this.cache.get(difficulty);
    if (pool && pool.length > 0) {
      const idx = excludeId ? pool.findIndex((p) => p.id !== excludeId) : 0;
      if (idx !== -1) {
        const [puzzle] = pool.splice(idx, 1);
        void this.refill(difficulty);
        return puzzle;
      }
    }
    const list = STARTER_PUZZLES[difficulty];
    const candidates = excludeId ? list.filter((p) => p.id !== excludeId) : list;
    const source = candidates.length > 0 ? candidates : list;
    const picked = source[Math.floor(Math.random() * source.length)];
    void this.refill(difficulty);
    return picked;
  }

  public async getPuzzle(difficulty: Difficulty, excludeId?: string): Promise<PuzzleRecord> {
    const pool = this.cache.get(difficulty);
    if (pool && pool.length > 0) {
      const idx = excludeId ? pool.findIndex((p) => p.id !== excludeId) : 0;
      if (idx !== -1) {
        const [next] = pool.splice(idx, 1);
        void this.refill(difficulty);
        return next;
      }
    }
    try {
      const generated = await this.callWorker({ type: 'generate', difficulty });
      void this.refill(difficulty);
      return generated;
    } catch {
      return this.getInstantStarter(difficulty, excludeId);
    }
  }

  public async getDailyPuzzle(dateKey = getTodayDateKey()): Promise<PuzzleRecord> {
    const cached = this.dailyCache.get(dateKey);
    if (cached) return cached;
    try {
      const puzzle = await this.callWorker({ type: 'daily', dateKey });
      this.dailyCache.set(dateKey, puzzle);
      return puzzle;
    } catch {
      const fallback = generateDailyPuzzle(dateKey);
      this.dailyCache.set(dateKey, fallback);
      return fallback;
    }
  }

  private async refill(difficulty: Difficulty): Promise<void> {
    const list = this.cache.get(difficulty) ?? [];
    if (list.length >= 1) return;
    try {
      const fresh = await this.callWorker({ type: 'generate', difficulty }, 8000);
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
