import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { boxOf, colOf, digitBit, rowOf } from '../engine/bitmask';
import type { Digit } from '../engine/types';
import type { ActiveHintState, GameSettings, GameState } from '../state/gameReducer';
import { getMistakeCells } from '../state/gameReducer';
import { SudokuCell } from './SudokuCell';

interface SudokuBoardProps {
  state: GameState;
  settings: GameSettings;
  onSelectCell: (index: number) => void;
  onResume: () => void;
}

const INDICES = Array.from({ length: 81 }, (_, i) => i);

export function SudokuBoard({ state, settings, onSelectCell, onResume }: SudokuBoardProps) {
  const [introActive, setIntroActive] = useState(true);
  const [sweepStamp, setSweepStamp] = useState<number | null>(null);

  useEffect(() => {
    setIntroActive(true);
    const id = window.setTimeout(() => setIntroActive(false), 760);
    return () => window.clearTimeout(id);
  }, [state.gameSerial]);

  useEffect(() => {
    if (
      state.lastEvent &&
      (state.lastEvent.completedRows.length > 0 ||
        state.lastEvent.completedCols.length > 0 ||
        state.lastEvent.completedBoxes.length > 0 ||
        state.lastEvent.completedDigits.length > 0)
    ) {
      setSweepStamp(state.lastEvent.stamp);
      const id = window.setTimeout(() => setSweepStamp(null), 1100);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [state.lastEvent]);

  const mistakes = useMemo(() => getMistakeCells(state, settings), [state, settings]);
  const thoughtSet = useMemo(() => new Set(state.thoughtCells), [state.thoughtCells]);

  const selectedRow = state.selectedCell !== null ? rowOf(state.selectedCell) : -1;
  const selectedCol = state.selectedCell !== null ? colOf(state.selectedCell) : -1;
  const selectedBox = state.selectedCell !== null ? boxOf(state.selectedCell) : -1;

  const highlightDigit: Digit | null = useMemo(() => {
    if (!settings.highlightMatches) return null;
    if (state.activeDigitFilter !== null) return state.activeDigitFilter;
    if (state.selectedCell !== null && state.grid[state.selectedCell] !== 0) {
      return state.grid[state.selectedCell] as Digit;
    }
    return null;
  }, [settings.highlightMatches, state.activeDigitFilter, state.selectedCell, state.grid]);

  const hintMeta = useMemo(() => {
    const active: ActiveHintState | null = state.activeHint;
    const targets = new Set<number>();
    const context = new Set<number>();
    const elimMasks = new Map<number, number>();
    if (!active) {
      return { targets, context, elimMasks, isNudge: false };
    }
    for (const t of active.step.targetCells) targets.add(t);
    for (const c of active.step.contextCells) context.add(c);
    if (active.stage === 2) {
      for (const el of active.step.eliminations) {
        elimMasks.set(el.cellIndex, (elimMasks.get(el.cellIndex) ?? 0) | digitBit(el.digit));
      }
    }
    return {
      targets,
      context,
      elimMasks,
      isNudge: active.stage === 1,
    };
  }, [state.activeHint]);

  const sweepDelays = useMemo(() => {
    const map = new Map<number, number>();
    const ev = state.lastEvent;
    if (!ev || sweepStamp !== ev.stamp) return map;
    for (const r of ev.completedRows) {
      for (let c = 0; c < 9; c++) {
        map.set(r * 9 + c, c * 42);
      }
    }
    for (const c of ev.completedCols) {
      for (let r = 0; r < 9; r++) {
        const idx = r * 9 + c;
        if (!map.has(idx)) map.set(idx, r * 42);
      }
    }
    for (const b of ev.completedBoxes) {
      const br = Math.floor(b / 3) * 3;
      const bc = (b % 3) * 3;
      let step = 0;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const idx = (br + dr) * 9 + (bc + dc);
          if (!map.has(idx)) map.set(idx, step * 35);
          step++;
        }
      }
    }
    for (const d of ev.completedDigits) {
      for (let i = 0; i < 81; i++) {
        if (state.grid[i] === d && !map.has(i)) {
          map.set(i, (rowOf(i) + colOf(i)) * 24);
        }
      }
    }
    return map;
  }, [state.lastEvent, sweepStamp, state.grid]);

  return (
    <div className="board-frame">
      <div
        className="board-grid"
        role="grid"
        aria-label="9 by 9 logic puzzle grid"
        data-paused={state.status === 'paused' ? 'true' : 'false'}
      >
        {INDICES.map((idx) => {
          const r = rowOf(idx);
          const c = colOf(idx);
          const b = boxOf(idx);
          const val = state.grid[idx];
          const isSelected = state.selectedCell === idx;
          const isUnit =
            settings.highlightUnits &&
            state.selectedCell !== null &&
            !isSelected &&
            (r === selectedRow || c === selectedCol || b === selectedBox);
          const isMatch =
            highlightDigit !== null && val === highlightDigit && !isSelected;
          const popStamp =
            state.lastEvent && state.lastEvent.cellIndex === idx && !state.lastEvent.wasMistake
              ? state.lastEvent.stamp
              : null;
          const shakeStamp =
            state.lastEvent && state.lastEvent.cellIndex === idx && state.lastEvent.wasMistake
              ? state.lastEvent.stamp
              : null;
          const victoryDelay =
            state.status === 'won' ? Math.round(Math.hypot(r - 4, c - 4) * 75) : null;

          return (
            <SudokuCell
              key={idx}
              index={idx}
              row={r}
              col={c}
              value={val}
              isGiven={state.puzzle.clues[idx] !== 0}
              notesMask={state.notes[idx]}
              isSelected={isSelected}
              isUnitHighlight={isUnit}
              isMatchHighlight={isMatch}
              isError={mistakes.has(idx)}
              isThought={thoughtSet.has(idx)}
              isHintTarget={hintMeta.targets.has(idx)}
              isHintContext={hintMeta.context.has(idx)}
              isHintNudge={hintMeta.isNudge}
              highlightDigit={highlightDigit}
              elimDigitsMask={hintMeta.elimMasks.get(idx) ?? 0}
              sweepDelayMs={sweepDelays.get(idx) ?? null}
              victoryDelayMs={victoryDelay}
              popStamp={popStamp}
              shakeStamp={shakeStamp}
              introActive={introActive}
              onSelect={onSelectCell}
            />
          );
        })}
      </div>

      {state.status === 'paused' && (
        <div className="pause-overlay" role="dialog" aria-label="Game paused">
          <Pause size={34} style={{ color: 'var(--text-secondary)' }} />
          <p style={{ margin: 0, fontWeight: 600, fontSize: '1.05rem' }}>Game Paused</p>
          <button type="button" className="btn-primary" onClick={onResume}>
            <Play size={16} />
            Resume
          </button>
        </div>
      )}
    </div>
  );
}
