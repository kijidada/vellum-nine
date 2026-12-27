import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { Digit, Grid } from '../engine/types';

interface NumberPadProps {
  grid: Grid;
  solution: Grid;
  activeDigitFilter: Digit | null;
  digitFirstMode: boolean;
  showRemainingCounts: boolean;
  mistakeMode: 'instant' | 'rules' | 'off';
  completedDigitsEvent: Digit[];
  disabled: boolean;
  onDigitPress: (digit: Digit) => void;
}

const DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function NumberPad({
  grid,
  solution,
  activeDigitFilter,
  digitFirstMode,
  showRemainingCounts,
  mistakeMode,
  completedDigitsEvent,
  disabled,
  onDigitPress,
}: NumberPadProps) {
  const [sealedDigit, setSealedDigit] = useState<Digit | null>(null);

  useEffect(() => {
    if (completedDigitsEvent.length > 0) {
      setSealedDigit(completedDigitsEvent[0]);
      const id = window.setTimeout(() => setSealedDigit(null), 500);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [completedDigitsEvent]);

  const counts = DIGITS.map((d) => {
    let used = 0;
    for (let i = 0; i < 81; i++) {
      if (grid[i] === d) {
        if (mistakeMode === 'instant') {
          if (solution[i] === d) used++;
        } else {
          used++;
        }
      }
    }
    return Math.max(0, 9 - used);
  });

  return (
    <div className="numpad" role="group" aria-label="Number keypad">
      {DIGITS.map((d, idx) => {
        const remaining = counts[idx];
        const isComplete = remaining === 0;
        const isSelected = digitFirstMode && activeDigitFilter === d;
        const classes = ['num-key'];
        if (isSelected) classes.push('num-key--selected');
        if (isComplete && !isSelected) classes.push('num-key--complete');
        if (sealedDigit === d) classes.push('num-key--seal');

        return (
          <button
            key={d}
            type="button"
            disabled={disabled}
            className={classes.join(' ')}
            onClick={() => onDigitPress(d)}
            aria-label={`Digit ${d}, ${remaining} remaining`}
          >
            <span>{d}</span>
            {showRemainingCounts &&
              (isComplete ? (
                <Check size={12} className="num-key-check" strokeWidth={3} aria-hidden="true" />
              ) : (
                <span className="num-key-count" aria-hidden="true">
                  {remaining}
                </span>
              ))}
          </button>
        );
      })}
    </div>
  );
}
