# 📋 Phase A / Sprint 1.0 Plan — Vellum Nine (`v1.0.0`)

**Target Version**: `v1.0.0` (Android `versionCode 1` if later wrapped with Capacitor)  
**Parent Phase**: Phase 1 (`Phase A`) — Confirmed  
**Sprint ID**: `Sprint 1.0` — Confirmed  
**Brand / Title**: **Vellum Nine** *(Japan-safe original name — avoids Nikoli's Japan `"Sudoku"` trademark; configurable in `src/config/brand.ts`)*  
**Date**: 2026-12-27  
**Status**: Approved & In Execution  
**Prerequisite Step 0**: Pre-Sprint Baseline Backup (`backups/VellumNine_Pre_Sprint1.0_Backup.zip`)

---

## 🔍 Previous Sprint Completion Check
- **Status**: **Greenfield / Clean Slate** — workspace started empty. No carried-over items.

---

## 🎯 Sprint 1.0 Scope Overview

| ID | Area | Feature / Fix | Primary Modules | Priority |
|:---|:---|:---|:---|:---:|
| **BKUP-1.0.0** | **Safety** | Pre-sprint baseline backup script & archive | `scripts/create_backup.ps1`, `backups/` | 🔴 P0 |
| **ARCH-1.0.1** | **Architecture & PWA** | Vite + React + TS (strict) + Framer Motion + Vitest + PWA manifest/SW + iPad/iPhone Safari safe-area polish + self-hosted OFL fonts (`@fontsource/fraunces`, `@fontsource/inter`) | `package.json`, `vite.config.ts`, `index.html`, `public/manifest.webmanifest` | 🔴 P0 |
| **ENG-1.0.2** | **Core Engine** | Bitmask utilities, MRV backtracking solver, exact uniqueness counter (`countSolutions` cap=2) | `src/engine/types.ts`, `bitmask.ts`, `solver.ts` | 🔴 P0 |
| **DIFF-1.0.3** | **Difficulty Engine** | Human technique detectors (Singles → X-Wing), logic grader, 180° symmetrical generator, seeded PRNG & Web Worker | `src/engine/techniques.ts`, `grader.ts`, `generator.ts`, `puzzleWorker.ts` | 🔴 P0 |
| **DATA-1.0.4** | **Sample Data** | Verified instant starter puzzle bank across all 5 difficulties + deterministic technique fixtures | `src/data/samplePuzzles.ts` | 🔴 P0 |
| **HINT-1.0.5** | **Hint Engine** | Progressive 3-stage pedagogical hint flow (Contradiction Check → Nudge → Explain → Apply + Fallback Reveal) | `src/engine/hints.ts`, `src/components/HintBanner.tsx` | 🔴 P0 |
| **STATE-1.0.6** | **State & Thought Mode** | Immutable reducer (Undo/Redo, Pencil Notes, Auto-notes, **Thought / Draft Checkpoint: Bookmark → Tentative Amber Digits → Commit / Revert**), versioned `localStorage`, stats | `src/state/gameReducer.ts`, `src/state/storage.ts`, `src/components/ThoughtBar.tsx` | 🔴 P0 |
| **THEME-1.0.7** | **Themes** | 6 WCAG AA palettes (Porcelain, Obsidian, Matcha Paper, Terracotta, Aurora Glass, Ink High-Contrast) + radial wipe transition w/ CSS fallback | `src/themes/themes.ts`, `themes.css`, `src/components/ThemeDrawer.tsx` | 🔴 P0 |
| **UI-1.0.8** | **UI & Responsive** | Desktop & iPad Landscape side-rail, Phone & iPad Portrait bottom keypad, keyboard & Digit-First ergonomics, modals | `src/components/*`, `src/styles/base.css` | 🔴 P0 |
| **ANIM-1.0.9** | **Animations** | 60 FPS GPU-composited motion (intro diagonal wave, digit pop + ink ripple, conflict shake, row/col/box & digit-complete sweep, hint pulse, victory wave + confetti, reduced motion) | `src/styles/animations.css`, `SudokuBoard.tsx`, `SudokuCell.tsx`, `VictoryModal.tsx` | 🔴 P0 |
| **POL-1.0.10** | **Polish** | Seeded Daily Puzzle mode, toggleable Web Audio API tactile cues (iOS unlock safe), spoiler-free Share card | `src/audio/soundEngine.ts`, `NewGameModal.tsx`, `VictoryModal.tsx` | P1 |
| **VER-1.0.11** | **Verify & Release** | Vitest suites, `tsc --noEmit`, `vite build`, visual browser QA, delivery report | `tests/*`, `docs/Phase 1/*` | 🔴 P0 |

---

## ✅ Actionable Sprint 1.0 Checklist

- [x] **Step 0 — Pre-Sprint Backup (`BKUP-1.0.0`)**: Create `scripts/create_backup.ps1` and baseline archive in `backups/`.
- [x] **Step 1 — Scaffold Project & PWA (`ARCH-1.0.1`)**: Configure Vite + React + TS + Framer Motion + self-hosted fonts + manifest/icon/service worker + iOS/iPadOS viewport polish.
- [x] **Step 2 — Core Engine (`ENG-1.0.2`, `DIFF-1.0.3`, `DATA-1.0.4`, `HINT-1.0.5`)**: Solver, uniqueness check, techniques, grader, generator, Web Worker, starter bank, progressive hints.
- [x] **Step 3 — Game State, Thought Mode & Audio (`STATE-1.0.6`, `POL-1.0.10`)**: Undo/Redo, Pencil Notes, **Thought Checkpoint (Save / Tentative Draft / Commit / Revert)**, persistence, stats, Daily Puzzle, Web Audio cues.
- [x] **Step 4 — Themes & Motion System (`THEME-1.0.7`, `ANIM-1.0.9`)**: 6 WCAG AA themes, radial wipe with Safari fallback, GPU animations, reduced motion support.
- [x] **Step 5 — UI Components (`UI-1.0.8`)**: Complete responsive desktop / iPad / phone experience + modals + keyboard shortcuts.
- [x] **Step 6 — Tests, Typecheck & Build (`VER-1.0.11`)**: Pass Vitest suites, `typecheck`, and `build`.
- [x] **Step 7 — Delivery Report (`VER-1.0.11`)**: Write `03-Phase-A-Sprint-1.0-Delivery-Report.md` *(automated browser QA deferred until remote browser debugging is enabled)*.
