import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { GameSettings, MistakeCheckMode } from '../state/gameReducer';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onAutoFillNotes: () => void;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="setting-row">
      <div className="setting-copy">
        <strong>{label}</strong>
        <span>{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`toggle-switch ${checked ? 'toggle-switch--on' : ''}`}
        onClick={onToggle}
      >
        <span className="toggle-knob" />
      </button>
    </div>
  );
}

const MISTAKE_OPTIONS: { id: MistakeCheckMode; label: string }[] = [
  { id: 'instant', label: 'Instant' },
  { id: 'rules', label: 'Rules' },
  { id: 'off', label: 'Off' },
];

export function SettingsModal({
  open,
  settings,
  onUpdate,
  onAutoFillNotes,
  onClose,
}: SettingsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Settings</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
                <X size={17} />
              </button>
            </div>

            <div className="settings-list">
              <div className="setting-row">
                <div className="setting-copy">
                  <strong>Mistake Check</strong>
                  <span>Highlight solution errors, duplicates, or none</span>
                </div>
                <div className="segmented-control" role="group" aria-label="Mistake check mode">
                  {MISTAKE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`segmented-btn ${settings.mistakeMode === opt.id ? 'segmented-btn--active' : ''}`}
                      onClick={() => onUpdate({ mistakeMode: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <ToggleRow
                label="3-Mistake Challenge"
                description="End the round after three confirmed errors"
                checked={settings.mistakeLimit === 3}
                onToggle={() => onUpdate({ mistakeLimit: settings.mistakeLimit === 3 ? null : 3 })}
              />

              <ToggleRow
                label="Auto-Clear Notes"
                description="Erase matching peer notes when placing a digit"
                checked={settings.autoClearNotes}
                onToggle={() => onUpdate({ autoClearNotes: !settings.autoClearNotes })}
              />

              <ToggleRow
                label="Highlight Matching Digits"
                description="Softly tint identical digits across the grid"
                checked={settings.highlightMatches}
                onToggle={() => onUpdate({ highlightMatches: !settings.highlightMatches })}
              />

              <ToggleRow
                label="Highlight Row, Column & Box"
                description="Show calm crosshair guides from the focused cell"
                checked={settings.highlightUnits}
                onToggle={() => onUpdate({ highlightUnits: !settings.highlightUnits })}
              />

              <ToggleRow
                label="Digit-First Input"
                description="Pick a digit once and tap cells to fill rapidly"
                checked={settings.digitFirstMode}
                onToggle={() => onUpdate({ digitFirstMode: !settings.digitFirstMode })}
              />

              <ToggleRow
                label="Show Auto Notes Button"
                description="Display the Auto Notes button below the keypad"
                checked={settings.showAutoNotesButton}
                onToggle={() => onUpdate({ showAutoNotesButton: !settings.showAutoNotesButton })}
              />

              <ToggleRow
                label="Remaining Digit Counts"
                description="Display how many of each digit remain on keypad"
                checked={settings.showRemainingCounts}
                onToggle={() => onUpdate({ showRemainingCounts: !settings.showRemainingCounts })}
              />

              <ToggleRow
                label="Sound Effects"
                description="Subtle synthesized clicks and completion chimes"
                checked={settings.soundEnabled}
                onToggle={() => onUpdate({ soundEnabled: !settings.soundEnabled })}
              />

              <ToggleRow
                label="Reduced Motion"
                description="Replace waves and confetti with crisp fades"
                checked={settings.reducedMotion}
                onToggle={() => onUpdate({ reducedMotion: !settings.reducedMotion })}
              />

              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', marginTop: 6 }}
                onClick={() => {
                  onAutoFillNotes();
                  onClose();
                }}
              >
                Auto-Fill All Candidate Notes
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
