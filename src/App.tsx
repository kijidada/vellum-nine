import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Wand2 } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { AppHeader, formatTime } from './components/AppHeader';
import { ControlBar } from './components/ControlBar';
import { HintBanner } from './components/HintBanner';
import { NewGameModal } from './components/NewGameModal';
import { NumberPad } from './components/NumberPad';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { SudokuBoard } from './components/SudokuBoard';
import { ThemeDrawer } from './components/ThemeDrawer';
import { ThoughtBar } from './components/ThoughtBar';
import { VictoryModal } from './components/VictoryModal';
import { APP_NAME } from './config/brand';
import { getTodayDateKey } from './engine/generator';
import { puzzleClient } from './engine/puzzleClient';
import { DIFFICULTY_META, type Difficulty, type Digit } from './engine/types';
import {
  createInitialGameState,
  gameReducer,
  type GameSettings,
} from './state/gameReducer';
import {
  createEmptyStats,
  loadPreferences,
  loadSavedGame,
  loadStats,
  recordGameLoss,
  recordGameWon,
  saveGame,
  savePreferences,
  saveStats,
  type PlayerStats,
} from './state/storage';
import {
  applyThemeWithTransition,
  getToggleTargetTheme,
  isDarkTheme,
  type ThemeId,
} from './themes/themes';

export default function App() {
  const initialPrefs = useRef(loadPreferences());
  const [theme, setTheme] = useState<ThemeId>(initialPrefs.current.theme);
  const [lastLightTheme, setLastLightTheme] = useState<ThemeId>(
    initialPrefs.current.lastLightTheme,
  );
  const [lastDarkTheme, setLastDarkTheme] = useState<ThemeId>(
    initialPrefs.current.lastDarkTheme,
  );
  const [settings, setSettings] = useState<GameSettings>(initialPrefs.current.settings);
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());

  const [state, dispatch] = useReducer(gameReducer, undefined, () => {
    const saved = loadSavedGame();
    if (saved) return saved;
    return createInitialGameState(puzzleClient.getInstantStarter('medium'), 1);
  });

  const [newGameOpen, setNewGameOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loadingPuzzle, setLoadingPuzzle] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const recordedOutcomeKeyRef = useRef<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Apply theme & reduced motion flags on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute(
      'data-reduced-motion',
      settings.reducedMotion ? 'true' : 'false',
    );
    soundEngine.setEnabled(settings.soundEnabled);
    savePreferences({ theme, lastLightTheme, lastDarkTheme, settings });
  }, [theme, lastLightTheme, lastDarkTheme, settings]);

  // Warm up Web Worker cache silently on mount
  useEffect(() => {
    puzzleClient.warmUp();
  }, []);

  // Persist game state
  useEffect(() => {
    saveGame(state);
  }, [state]);

  // Timer tick when actively playing and no modal obscures play
  const modalOpen = newGameOpen || themesOpen || statsOpen || settingsOpen;
  useEffect(() => {
    if (state.status !== 'playing' || modalOpen) return undefined;
    const id = window.setInterval(() => dispatch({ type: 'TICK', seconds: 1 }), 1000);
    return () => window.clearInterval(id);
  }, [state.status, modalOpen]);

  // Auto-pause when tab/app goes into background on phone/iPad
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && state.status === 'playing') {
        dispatch({ type: 'SET_PAUSED', paused: true });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [state.status]);

  // Tactile sound reactions on placement/completion events
  useEffect(() => {
    const ev = state.lastEvent;
    if (!ev) return;
    if (ev.wasMistake) {
      soundEngine.playConflict();
    } else if (
      ev.completedRows.length > 0 ||
      ev.completedCols.length > 0 ||
      ev.completedBoxes.length > 0 ||
      ev.completedDigits.length > 0
    ) {
      soundEngine.playUnitComplete();
    } else {
      soundEngine.playPlace(ev.isThought);
    }
  }, [state.lastEvent]);

  // Record win/loss strictly once per game (persisted in GameState + PlayerStats)
  useEffect(() => {
    const outcomeKey = `${state.puzzle.id}#${state.gameSerial}`;
    if (state.status !== 'won' && state.status !== 'lost') return;
    if (state.outcomeRecorded || recordedOutcomeKeyRef.current === outcomeKey) return;

    recordedOutcomeKeyRef.current = outcomeKey;
    dispatch({ type: 'MARK_OUTCOME_RECORDED' });

    if (state.status === 'won') {
      soundEngine.playVictory();
      setStats((prev) => {
        const next = recordGameWon(
          prev,
          state.puzzle.difficulty,
          state.elapsedSeconds,
          state.hintsUsed,
          state.puzzle.dailyDate,
          outcomeKey,
        );
        saveStats(next);
        return next;
      });
    } else {
      setStats((prev) => {
        const next = recordGameLoss(prev, state.puzzle.difficulty, outcomeKey);
        saveStats(next);
        return next;
      });
    }
  }, [
    state.status,
    state.outcomeRecorded,
    state.gameSerial,
    state.puzzle.id,
    state.puzzle.difficulty,
    state.puzzle.dailyDate,
    state.elapsedSeconds,
    state.hintsUsed,
  ]);

  const handleSelectCell = useCallback(
    (index: number) => {
      soundEngine.unlock();
      if (
        settings.digitFirstMode &&
        state.activeDigitFilter !== null &&
        state.puzzle.clues[index] === 0
      ) {
        if (state.notesMode) soundEngine.playNote();
        dispatch({
          type: 'INPUT_DIGIT',
          digit: state.activeDigitFilter,
          targetCell: index,
          settings,
        });
        dispatch({ type: 'SELECT_CELL', index });
        return;
      }
      soundEngine.playTap();
      dispatch({ type: 'SELECT_CELL', index });
    },
    [settings, state.activeDigitFilter, state.notesMode, state.puzzle.clues],
  );

  const handleDigitPress = useCallback(
    (digit: Digit) => {
      soundEngine.unlock();
      if (settings.digitFirstMode) {
        dispatch({ type: 'SET_DIGIT_FILTER', digit });
        if (
          state.selectedCell !== null &&
          state.puzzle.clues[state.selectedCell] === 0 &&
          state.activeDigitFilter === digit
        ) {
          dispatch({ type: 'INPUT_DIGIT', digit, settings });
        }
        return;
      }
      if (state.notesMode && state.selectedCell !== null && state.grid[state.selectedCell] === 0) {
        soundEngine.playNote();
      }
      dispatch({ type: 'INPUT_DIGIT', digit, settings });
    },
    [settings, state.selectedCell, state.puzzle.clues, state.activeDigitFilter, state.notesMode, state.grid],
  );

  const handleHint = useCallback(() => {
    soundEngine.unlock();
    if (!state.activeHint) {
      soundEngine.playHint();
      dispatch({ type: 'REQUEST_HINT' });
    } else if (state.activeHint.stage === 1) {
      dispatch({ type: 'ADVANCE_HINT' });
    } else {
      dispatch({ type: 'APPLY_HINT', settings });
    }
  }, [state.activeHint, settings]);

  const handleThoughtToggle = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playBookmark();
    if (state.thoughtCheckpoint === null) {
      dispatch({ type: 'START_THOUGHT' });
      showToast('Thought checkpoint saved');
    } else {
      dispatch({ type: 'REVERT_THOUGHT' });
      showToast('Reverted to saved thought');
    }
  }, [state.thoughtCheckpoint, showToast]);

  const handleStartDifficulty = useCallback(
    async (difficulty: Difficulty) => {
      soundEngine.unlock();
      setLoadingPuzzle(true);
      try {
        const puzzle = await puzzleClient.getPuzzle(difficulty, state.puzzle.id);
        dispatch({ type: 'LOAD_PUZZLE', puzzle });
      } catch {
        const fallback = puzzleClient.getInstantStarter(difficulty, state.puzzle.id);
        dispatch({ type: 'LOAD_PUZZLE', puzzle: fallback });
      } finally {
        setLoadingPuzzle(false);
        setNewGameOpen(false);
      }
    },
    [state.puzzle.id],
  );

  const handleStartDaily = useCallback(async () => {
    soundEngine.unlock();
    setLoadingPuzzle(true);
    try {
      const puzzle = await puzzleClient.getDailyPuzzle(getTodayDateKey());
      dispatch({ type: 'LOAD_PUZZLE', puzzle });
    } catch {
      showToast('Could not load daily puzzle');
    } finally {
      setLoadingPuzzle(false);
      setNewGameOpen(false);
    }
  }, [showToast]);

  const handleThemeSelect = useCallback(
    (nextTheme: ThemeId, origin: { x: number; y: number }) => {
      applyThemeWithTransition(nextTheme, origin, settings.reducedMotion);
      setTheme(nextTheme);
      if (isDarkTheme(nextTheme)) setLastDarkTheme(nextTheme);
      else setLastLightTheme(nextTheme);
    },
    [settings.reducedMotion],
  );

  const handleToggleDarkMode = useCallback(
    (origin: { x: number; y: number }) => {
      const next = getToggleTargetTheme(theme, lastLightTheme, lastDarkTheme);
      applyThemeWithTransition(next, origin, settings.reducedMotion);
      setTheme(next);
    },
    [theme, lastLightTheme, lastDarkTheme, settings.reducedMotion],
  );

  const handleShare = useCallback(async () => {
    const label = state.puzzle.isDaily
      ? `Daily (${state.puzzle.dailyDate})`
      : DIFFICULTY_META[state.puzzle.difficulty].label;
    const pureLabel = state.hintsUsed === 0 && state.mistakes === 0 ? ' · Pure Solve ✨' : '';
    const text = `${APP_NAME} — ${label}\nTime: ${formatTime(state.elapsedSeconds)} · Hints: ${state.hintsUsed}${pureLabel}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: APP_NAME, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        showToast('Result copied to clipboard');
      }
    } catch {
      showToast('Result ready to share');
    }
  }, [state.puzzle, state.elapsedSeconds, state.hintsUsed, state.mistakes, showToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) {
        if (e.key === 'Escape') {
          setNewGameOpen(false);
          setThemesOpen(false);
          setStatsOpen(false);
          setSettingsOpen(false);
        }
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigitPress(Number(e.key) as Digit);
        return;
      }
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          dispatch({ type: 'MOVE_SELECTION', dr: -1, dc: 0 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          dispatch({ type: 'MOVE_SELECTION', dr: 1, dc: 0 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          dispatch({ type: 'MOVE_SELECTION', dr: 0, dc: -1 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (e.shiftKey) {
            e.preventDefault();
            handleToggleDarkMode({
              x: window.innerWidth - 110,
              y: 36,
            });
          } else {
            e.preventDefault();
            dispatch({ type: 'MOVE_SELECTION', dr: 0, dc: 1 });
          }
          break;
        case 'Backspace':
        case 'Delete':
        case '0':
          e.preventDefault();
          soundEngine.playErase();
          dispatch({ type: 'ERASE' });
          break;
        case 'n':
        case 'N':
          dispatch({ type: 'TOGGLE_NOTES_MODE' });
          break;
        case 'h':
        case 'H':
          handleHint();
          break;
        case 't':
        case 'T':
          handleThoughtToggle();
          break;
        case 'z':
        case 'Z':
          if (e.shiftKey) dispatch({ type: 'REDO' });
          else dispatch({ type: 'UNDO' });
          break;
        case 'y':
        case 'Y':
          dispatch({ type: 'REDO' });
          break;
        case 'p':
        case 'P':
        case ' ':
          if (e.target === document.body) {
            e.preventDefault();
            dispatch({ type: 'TOGGLE_PAUSE' });
          }
          break;
        case 'Escape':
          if (state.activeHint) dispatch({ type: 'DISMISS_HINT' });
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    modalOpen,
    handleDigitPress,
    handleHint,
    handleThoughtToggle,
    handleToggleDarkMode,
    state.activeHint,
  ]);

  const todayDone = stats.dailyCompletedDates.includes(getTodayDateKey());
  const controlsDisabled = state.status !== 'playing';
  const bestForCurrent = stats.byDifficulty[state.puzzle.difficulty].bestTimeSeconds;

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <div className="app-shell">
        <AppHeader
          difficulty={state.puzzle.difficulty}
          isDaily={state.puzzle.isDaily}
          elapsedSeconds={state.elapsedSeconds}
          mistakes={state.mistakes}
          mistakeLimit={settings.mistakeLimit}
          status={state.status}
          isDarkMode={isDarkTheme(theme)}
          onOpenNewGame={() => setNewGameOpen(true)}
          onTogglePause={() => dispatch({ type: 'TOGGLE_PAUSE' })}
          onToggleDarkMode={handleToggleDarkMode}
          onOpenThemes={() => setThemesOpen(true)}
          onOpenStats={() => setStatsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="play-stage">
          <section className="board-column" aria-label="Puzzle board area">
            <ThoughtBar
              active={state.thoughtCheckpoint !== null}
              changeCount={state.thoughtCells.length}
              onCommit={() => {
                soundEngine.playBookmark();
                dispatch({ type: 'COMMIT_THOUGHT' });
                showToast('Thought committed');
              }}
              onRevert={() => {
                soundEngine.playErase();
                dispatch({ type: 'REVERT_THOUGHT' });
                showToast('Reverted to saved thought');
              }}
            />

            <SudokuBoard
              state={state}
              settings={settings}
              onSelectCell={handleSelectCell}
              onResume={() => dispatch({ type: 'SET_PAUSED', paused: false })}
            />

            <HintBanner
              hint={state.activeHint}
              onAdvance={() => dispatch({ type: 'ADVANCE_HINT' })}
              onApply={() => {
                soundEngine.playPlace(false);
                dispatch({ type: 'APPLY_HINT', settings });
              }}
              onDismiss={() => dispatch({ type: 'DISMISS_HINT' })}
            />
          </section>

          <aside className="rail-column" aria-label="Game controls and keypad">
            <ControlBar
              canUndo={state.history.length > 0}
              canRedo={state.future.length > 0}
              notesMode={state.notesMode}
              hasThought={state.thoughtCheckpoint !== null}
              thoughtCount={state.thoughtCells.length}
              hasHint={state.activeHint !== null}
              disabled={controlsDisabled}
              onUndo={() => {
                soundEngine.playTap();
                dispatch({ type: 'UNDO' });
              }}
              onRedo={() => {
                soundEngine.playTap();
                dispatch({ type: 'REDO' });
              }}
              onErase={() => {
                soundEngine.playErase();
                dispatch({ type: 'ERASE' });
              }}
              onToggleNotes={() => {
                soundEngine.playTap();
                dispatch({ type: 'TOGGLE_NOTES_MODE' });
              }}
              onHint={handleHint}
              onThought={handleThoughtToggle}
            />

            <NumberPad
              grid={state.grid}
              solution={state.puzzle.solution}
              activeDigitFilter={state.activeDigitFilter}
              digitFirstMode={settings.digitFirstMode}
              showRemainingCounts={settings.showRemainingCounts}
              mistakeMode={settings.mistakeMode}
              completedDigitsEvent={state.lastEvent?.completedDigits ?? []}
              disabled={controlsDisabled}
              onDigitPress={handleDigitPress}
            />

            <div className="rail-footer-row">
              {settings.showAutoNotesButton && (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={controlsDisabled}
                  onClick={() => {
                    soundEngine.playNote();
                    dispatch({ type: 'AUTO_FILL_NOTES' });
                    showToast('Candidate notes filled');
                  }}
                >
                  <Wand2 size={14} />
                  Auto Notes
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                onClick={() => setNewGameOpen(true)}
              >
                New Game
              </button>
            </div>

            <p className="keyboard-hint-strip">
              Arrows move · 1–9 fill · N notes · T thought · H hint · Z undo
            </p>
          </aside>
        </main>

        <VictoryModal
          status={state.status}
          difficulty={state.puzzle.difficulty}
          elapsedSeconds={state.elapsedSeconds}
          bestTimeSeconds={bestForCurrent}
          streak={stats.currentStreak}
          hintsUsed={state.hintsUsed}
          mistakes={state.mistakes}
          isDaily={state.puzzle.isDaily}
          suppressed={newGameOpen}
          reducedMotion={settings.reducedMotion}
          onShare={handleShare}
          onNewGame={() => setNewGameOpen(true)}
          onRestart={() => dispatch({ type: 'RESTART_GAME' })}
        />

        <NewGameModal
          open={newGameOpen}
          currentDifficulty={state.puzzle.difficulty}
          dailyCompletedToday={todayDone}
          currentStreak={stats.currentStreak}
          loading={loadingPuzzle}
          onStartDifficulty={handleStartDifficulty}
          onStartDaily={handleStartDaily}
          onRestartCurrent={() => {
            dispatch({ type: 'RESTART_GAME' });
            setNewGameOpen(false);
          }}
          onClose={() => setNewGameOpen(false)}
        />

        <ThemeDrawer
          open={themesOpen}
          currentTheme={theme}
          onSelectTheme={handleThemeSelect}
          onClose={() => setThemesOpen(false)}
        />

        <StatsModal
          open={statsOpen}
          stats={stats}
          onResetStats={() => {
            const clean = createEmptyStats();
            saveStats(clean);
            setStats(clean);
            showToast('Statistics reset');
          }}
          onClose={() => setStatsOpen(false)}
        />

        <SettingsModal
          open={settingsOpen}
          settings={settings}
          onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onAutoFillNotes={() => {
            dispatch({ type: 'AUTO_FILL_NOTES' });
            showToast('Candidate notes filled');
          }}
          onClose={() => setSettingsOpen(false)}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast-pill"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.18 }}
              role="status"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
