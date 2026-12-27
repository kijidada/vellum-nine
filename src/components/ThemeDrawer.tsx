import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { THEMES, type ThemeId } from '../themes/themes';

interface ThemeDrawerProps {
  open: boolean;
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId, origin: { x: number; y: number }) => void;
  onClose: () => void;
}

export function ThemeDrawer({ open, currentTheme, onSelectTheme, onClose }: ThemeDrawerProps) {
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
            aria-label="Choose theme"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Themes</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close themes">
                <X size={17} />
              </button>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Six WCAG AA accessible palettes designed for long, calm sessions.
            </p>
            <div className="theme-grid">
              {THEMES.map((theme) => {
                const selected = theme.id === currentTheme;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className={`theme-card ${selected ? 'theme-card--selected' : ''}`}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      onSelectTheme(theme.id, {
                        x: rect.left + rect.width / 2,
                        y: rect.top + rect.height / 2,
                      });
                    }}
                    aria-pressed={selected}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div className="theme-swatches">
                        {theme.swatches.map((hex, i) => (
                          <span
                            key={`${theme.id}-${i}`}
                            className="theme-dot"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      {selected && <Check size={15} style={{ color: 'var(--accent)' }} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{theme.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                        {theme.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
