import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Lightbulb, X } from 'lucide-react';
import type { ActiveHintState } from '../state/gameReducer';

interface HintBannerProps {
  hint: ActiveHintState | null;
  onAdvance: () => void;
  onApply: () => void;
  onDismiss: () => void;
}

export function HintBanner({ hint, onAdvance, onApply, onDismiss }: HintBannerProps) {
  return (
    <AnimatePresence mode="wait">
      {hint && (
        <motion.div
          key={`${hint.step.technique}-${hint.stage}`}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`banner-card ${hint.step.technique === 'conflict' ? 'banner-card--conflict' : ''}`}
          role="status"
          aria-live="polite"
        >
          <div className="banner-copy">
            <p className="banner-title">
              {hint.step.technique === 'conflict' ? (
                <AlertTriangle size={14} aria-hidden="true" />
              ) : (
                <Lightbulb size={14} aria-hidden="true" />
              )}
              <span>
                {hint.step.technique === 'conflict'
                  ? hint.step.title
                  : `Stage ${hint.stage} · ${hint.step.title}`}
              </span>
            </p>
            <p className="banner-text">
              {hint.stage === 1 ? hint.step.nudgeText : hint.step.explainText}
            </p>
          </div>
          <div className="banner-actions">
            {hint.stage === 1 ? (
              <button type="button" className="banner-pill" onClick={onAdvance}>
                Explain
              </button>
            ) : (
              <button type="button" className="banner-pill" onClick={onApply}>
                {hint.step.technique === 'conflict' ? 'Clear' : 'Apply'}
              </button>
            )}
            <button
              type="button"
              className="banner-pill banner-pill--ghost"
              onClick={onDismiss}
              aria-label="Dismiss hint"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
