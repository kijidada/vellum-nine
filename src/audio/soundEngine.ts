/**
 * Tactile Web Audio synthesizer — zero external audio assets required.
 * Safely unlocks on first user gesture for iOS Safari / iPadOS.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    void this.ensureContext();
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap(): void {
    this.tone(420, 0.045, 'triangle', 0.04, 0, 310);
  }

  public playPlace(isThought = false): void {
    if (isThought) {
      this.tone(540, 0.075, 'sine', 0.045, 0, 620);
    } else {
      this.tone(360, 0.07, 'triangle', 0.065, 0, 520);
    }
  }

  public playNote(): void {
    this.tone(740, 0.04, 'sine', 0.025, 0, 820);
  }

  public playErase(): void {
    this.tone(280, 0.06, 'sine', 0.04, 0, 170);
  }

  public playConflict(): void {
    this.tone(175, 0.16, 'sawtooth', 0.045, 0, 128);
  }

  public playHint(): void {
    this.tone(523.25, 0.12, 'sine', 0.045, 0);
    this.tone(659.25, 0.18, 'sine', 0.04, 0.07);
  }

  public playBookmark(): void {
    this.tone(440, 0.09, 'triangle', 0.045, 0);
    this.tone(587.33, 0.12, 'triangle', 0.04, 0.06);
  }

  public playUnitComplete(): void {
    this.tone(523.25, 0.22, 'sine', 0.045, 0);
    this.tone(659.25, 0.22, 'sine', 0.04, 0.07);
    this.tone(783.99, 0.32, 'sine', 0.045, 0.14);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.tone(f, 0.42, 'sine', 0.055, idx * 0.095);
    });
  }
}

export const soundEngine = new SoundEngine();
