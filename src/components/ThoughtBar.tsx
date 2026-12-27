import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, RotateCcw } from 'lucide-react';

interface ThoughtBarProps {
  active: boolean;
  changeCount: number;
  onCommit: () => void;
  onRevert: () => void;
}

export function ThoughtBar({ active, changeCount, onCommit, onRevert }: ThoughtBarProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="banner-card banner-card--thought"
          role="region"
          aria-label="Thought checkpoint controls"
        >
          <div className="banner-copy">
            <p className="banner-title">
              <Bookmark size={13} fill="currentColor" aria-hidden="true" />
              <span>Thought Checkpoint Active</span>
            </p>
            <p className="banner-text">
              {changeCount === 0
                ? 'Test temporary numbers in amber draft style, then keep or revert.'
                : `${changeCount} tentative cell${changeCount === 1 ? '' : 's'} placed since bookmark.`}
            </p>
          </div>
          <div className="banner-actions">
            <button
              type="button"
              className="banner-pill banner-pill--thought-keep"
              onClick={onCommit}
              title="Keep these draft moves as confirmed"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Check size={13} /> Keep
              </span>
            </button>
            <button
              type="button"
              className="banner-pill banner-pill--ghost"
              onClick={onRevert}
              title="Revert back to your saved bookmark"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <RotateCcw size={13} /> Revert
              </span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
