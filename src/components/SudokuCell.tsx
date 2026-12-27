import { memo } from 'react';
import { digitBit } from '../engine/bitmask';
import type { Digit } from '../engine/types';

export interface SudokuCellProps {
  index: number;
  row: number;
  col: number;
  value: number;
  isGiven: boolean;
  notesMask: number;
  isSelected: boolean;
  isUnitHighlight: boolean;
  isMatchHighlight: boolean;
  isError: boolean;
  isThought: boolean;
  isHintTarget: boolean;
  isHintContext: boolean;
  isHintNudge: boolean;
  highlightDigit: Digit | null;
  elimDigitsMask: number;
  sweepDelayMs: number | null;
  victoryDelayMs: number | null;
  popStamp: number | null;
  shakeStamp: number | null;
  introActive: boolean;
  onSelect: (index: number) => void;
}

const NOTE_DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const SudokuCell = memo(function SudokuCell({
  index,
  row,
  col,
  value,
  isGiven,
  notesMask,
  isSelected,
  isUnitHighlight,
  isMatchHighlight,
  isError,
  isThought,
  isHintTarget,
  isHintContext,
  isHintNudge,
  highlightDigit,
  elimDigitsMask,
  sweepDelayMs,
  victoryDelayMs,
  popStamp,
  shakeStamp,
  introActive,
  onSelect,
}: SudokuCellProps) {
  const classes = ['board-cell'];
  if (col === 2 || col === 5) classes.push('board-cell--box-right');
  if (row === 2 || row === 5) classes.push('board-cell--box-bottom');
  if (col === 8) classes.push('board-cell--last-col');
  if (row === 8) classes.push('board-cell--last-row');
  if (isGiven) classes.push('board-cell--given');
  if (isHintContext) classes.push('board-cell--hint-context');
  if (isHintTarget) classes.push('board-cell--hint-target');
  if (isHintTarget && isHintNudge) classes.push('board-cell--hint-nudge');
  if (isUnitHighlight) classes.push('board-cell--unit');
  if (isMatchHighlight) classes.push('board-cell--match');
  if (isThought && !isError) classes.push('board-cell--thought');
  if (isError) classes.push('board-cell--error');
  if (isSelected) classes.push('board-cell--selected');
  if (introActive) classes.push('board-cell--intro');
  if (shakeStamp !== null) classes.push('board-cell--shake');

  const digitClass = isError
    ? 'cell-digit cell-digit--error'
    : isGiven
      ? 'cell-digit cell-digit--given'
      : isThought
        ? 'cell-digit cell-digit--thought'
        : 'cell-digit cell-digit--user';

  const waveDelay = (row + col) * 28;
  const ariaStateParts = [`Row ${row + 1} Column ${col + 1}`];
  ariaStateParts.push(value !== 0 ? `${value}${isGiven ? ' given' : ''}` : 'empty');
  if (isThought) ariaStateParts.push('draft thought');
  if (isError) ariaStateParts.push('conflict');

  return (
    <div
      key={shakeStamp ? `cell-${index}-${shakeStamp}` : `cell-${index}`}
      role="gridcell"
      tabIndex={isSelected ? 0 : -1}
      aria-label={ariaStateParts.join(', ')}
      aria-selected={isSelected}
      className={classes.join(' ')}
      style={{
        ['--wave-delay' as string]: `${waveDelay}ms`,
      }}
      onClick={() => onSelect(index)}
    >
      {popStamp !== null && (
        <span
          key={`ripple-${popStamp}`}
          className={`cell-ripple ${isThought ? 'cell-ripple--thought' : ''}`}
          aria-hidden="true"
        />
      )}

      {sweepDelayMs !== null && (
        <span
          key={`sweep-${popStamp ?? sweepDelayMs}`}
          className="cell-sweep-overlay"
          style={{ ['--sweep-delay' as string]: `${sweepDelayMs}ms` }}
          aria-hidden="true"
        />
      )}

      {victoryDelayMs !== null && (
        <span
          className="cell-victory-overlay"
          style={{ ['--victory-delay' as string]: `${victoryDelayMs}ms` }}
          aria-hidden="true"
        />
      )}

      {isError && (
        <span className="cell-error-badge" aria-hidden="true">
          !
        </span>
      )}

      {value !== 0 ? (
        <span
          key={popStamp ? `d-${popStamp}` : undefined}
          className={`${digitClass} ${popStamp !== null ? 'cell-digit--pop' : ''}`}
        >
          {value}
        </span>
      ) : notesMask !== 0 ? (
        <div className="notes-grid" aria-hidden="true">
          {NOTE_DIGITS.map((d) => {
            const bit = digitBit(d);
            const present = (notesMask & bit) !== 0;
            const isElim = (elimDigitsMask & bit) !== 0;
            const isHl = highlightDigit === d && present;
            if (!present && !isElim) return <span key={d} />;
            const noteClasses = ['note-item'];
            if (isElim) noteClasses.push('note-item--elim');
            else if (isHl) noteClasses.push('note-item--highlight');
            else if (isThought) noteClasses.push('note-item--thought');
            return (
              <span key={d} className={noteClasses.join(' ')}>
                {d}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
});
