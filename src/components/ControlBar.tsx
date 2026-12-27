import {
  Undo2,
  Redo2,
  Eraser,
  Pencil,
  Lightbulb,
  Bookmark,
} from 'lucide-react';

interface ControlBarProps {
  canUndo: boolean;
  canRedo: boolean;
  notesMode: boolean;
  hasThought: boolean;
  thoughtCount: number;
  hasHint: boolean;
  disabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onHint: () => void;
  onThought: () => void;
}

export function ControlBar({
  canUndo,
  canRedo,
  notesMode,
  hasThought,
  thoughtCount,
  hasHint,
  disabled,
  onUndo,
  onRedo,
  onErase,
  onToggleNotes,
  onHint,
  onThought,
}: ControlBarProps) {
  return (
    <div className="control-bar" role="toolbar" aria-label="Game controls">
      <button
        type="button"
        className="control-action"
        disabled={disabled || !canUndo}
        onClick={onUndo}
        title="Undo (Z)"
        aria-label="Undo"
      >
        <span className="control-circle">
          <Undo2 size={18} />
        </span>
        <span className="control-label">Undo</span>
      </button>

      <button
        type="button"
        className="control-action"
        disabled={disabled || !canRedo}
        onClick={onRedo}
        title="Redo (Y)"
        aria-label="Redo"
      >
        <span className="control-circle">
          <Redo2 size={18} />
        </span>
        <span className="control-label">Redo</span>
      </button>

      <button
        type="button"
        className="control-action"
        disabled={disabled}
        onClick={onErase}
        title="Erase (Backspace)"
        aria-label="Erase cell"
      >
        <span className="control-circle">
          <Eraser size={18} />
        </span>
        <span className="control-label">Erase</span>
      </button>

      <button
        type="button"
        className={`control-action ${notesMode ? 'control-action--active' : ''}`}
        disabled={disabled}
        onClick={onToggleNotes}
        title="Pencil Notes (N)"
        aria-pressed={notesMode}
        aria-label="Toggle pencil notes"
      >
        <span className="control-circle">
          <Pencil size={17} />
        </span>
        <span className="control-label">Notes</span>
      </button>

      <button
        type="button"
        className={`control-action ${hasHint ? 'control-action--active' : ''}`}
        disabled={disabled}
        onClick={onHint}
        title="Progressive Hint (H)"
        aria-label="Get progressive hint"
      >
        <span className="control-circle">
          <Lightbulb size={18} />
          {!hasHint && <span className="control-badge-dot" aria-hidden="true" />}
        </span>
        <span className="control-label">Hint</span>
      </button>

      <button
        type="button"
        className={`control-action ${hasThought ? 'control-action--thought' : ''}`}
        disabled={disabled}
        onClick={onThought}
        title="Save temporary thought checkpoint (T)"
        aria-pressed={hasThought}
        aria-label={hasThought ? 'Thought checkpoint active' : 'Save thought checkpoint'}
      >
        <span className="control-circle">
          <Bookmark size={17} fill={hasThought ? 'currentColor' : 'none'} />
          {hasThought && thoughtCount > 0 && (
            <span className="control-badge-dot" aria-hidden="true">
              {thoughtCount}
            </span>
          )}
        </span>
        <span className="control-label">Thought</span>
      </button>
    </div>
  );
}
