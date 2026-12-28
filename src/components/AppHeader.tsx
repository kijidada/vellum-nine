import { Pause, Play, Palette, BarChart3, Settings, Sparkles, Sun, Moon } from 'lucide-react';
import { APP_NAME } from '../config/brand';
import { DIFFICULTY_META, type Difficulty } from '../engine/types';
import type { GameStatus } from '../state/gameReducer';

interface AppHeaderProps {
  difficulty: Difficulty;
  isDaily?: boolean;
  elapsedSeconds: number;
  mistakes: number;
  mistakeLimit: number | null;
  status: GameStatus;
  isDarkMode: boolean;
  onOpenNewGame: () => void;
  onTogglePause: () => void;
  onToggleDarkMode: (origin: { x: number; y: number }) => void;
  onOpenThemes: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function AppHeader({
  difficulty,
  isDaily,
  elapsedSeconds,
  mistakes,
  mistakeLimit,
  status,
  isDarkMode,
  onOpenNewGame,
  onTogglePause,
  onToggleDarkMode,
  onOpenThemes,
  onOpenStats,
  onOpenSettings,
}: AppHeaderProps) {
  const diffLabel = DIFFICULTY_META[difficulty].label;
  return (
    <header className="app-header">
      <div className="header-brand-row">
        <div className="brand-group">
          <h1 className="brand-title">{APP_NAME}</h1>
          <button
            type="button"
            className="difficulty-pill"
            onClick={onOpenNewGame}
            aria-label={`Difficulty ${diffLabel}. Click to start a new game`}
          >
            {isDaily && <Sparkles size={11} aria-hidden="true" />}
            <span>{isDaily ? `Daily · ${diffLabel}` : diffLabel}</span>
          </button>
        </div>
        <div className="header-meta-mobile">
          {(mistakeLimit !== null || mistakes > 0) && (
            <span
              className={`mistake-chip ${mistakes > 0 ? 'mistake-chip--warn' : ''}`}
              aria-label={`Mistakes: ${mistakes}`}
            >
              {mistakeLimit !== null ? `${mistakes}/${mistakeLimit}` : `${mistakes} err`}
            </span>
          )}
          <span className="timer-readout" aria-label={`Elapsed time ${formatTime(elapsedSeconds)}`}>
            {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>

      <div className="header-right">
        <div className="header-meta-desktop">
          {(mistakeLimit !== null || mistakes > 0) && (
            <span
              className={`mistake-chip ${mistakes > 0 ? 'mistake-chip--warn' : ''}`}
              aria-label={`Mistakes: ${mistakes}`}
            >
              {mistakeLimit !== null ? `${mistakes}/${mistakeLimit}` : `${mistakes} err`}
            </span>
          )}
          <span className="timer-readout" aria-label={`Elapsed time ${formatTime(elapsedSeconds)}`}>
            {formatTime(elapsedSeconds)}
          </span>
        </div>
        <div className="header-icons">
          <button
            type="button"
            className="icon-btn"
            onClick={onTogglePause}
            disabled={status === 'won' || status === 'lost'}
            aria-label={status === 'paused' ? 'Resume game' : 'Pause game'}
            title={status === 'paused' ? 'Resume (P)' : 'Pause (P)'}
          >
            {status === 'paused' ? <Play size={17} /> : <Pause size={17} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleDarkMode({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDarkMode}
            title={isDarkMode ? 'Light mode (Shift+D)' : 'Dark mode (Shift+D)'}
          >
            {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenThemes}
            aria-label="Open theme selector"
            title="Themes"
          >
            <Palette size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenStats}
            aria-label="Open statistics"
            title="Statistics"
          >
            <BarChart3 size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
          >
            <Settings size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
