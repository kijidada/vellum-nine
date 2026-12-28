# 🚀 Phase A / Sprint 1.2 Delivery Report (`v1.2.0`)

**Release Version**: `v1.2.0`  
**Completion Date**: 2026-12-28  
**Plan Reference**: [06-Phase-A-Sprint-1.2-Bugfixes-Mobile-AutoNotes-Plan.md](06-Phase-A-Sprint-1.2-Bugfixes-Mobile-AutoNotes-Plan.md)  
**Pre-Sprint Backup**: `backups/VellumNine_Pre_Sprint1.2_Backup.zip` (100,057 bytes)

---

## 📦 Delivered Scope

| ID | Deliverable | Summary of Implementation |
|:---|:---|:---|
| **BKUP-1.2.0** | **Pre-Sprint Backup** | Verified backup archive created before Sprint 1.2 edits (`100,057 bytes`). |
| **FIX-1.2.1** | **New Game Modal & Worker Resilience** | Suppressed `VictoryModal` while `newGameOpen` is true and moved `NewGameModal` after `VictoryModal` in DOM order (`src/App.tsx`, `src/components/VictoryModal.tsx`). Synced selected tier on open (`src/components/NewGameModal.tsx`). Added `4.5 s` timeout, `onerror` / `onmessageerror` rejection, and instant starter fallback in `src/engine/puzzleClient.ts`. Added `catch` & `finally` modal close guarantees in `handleStartDifficulty` and `handleStartDaily`. |
| **FIX-1.2.2** | **Streak Integrity & Stats Reset** | Persisted `outcomeRecorded` in `GameState` (`src/state/gameReducer.ts`) and `recordedOutcomeKeys` in `PlayerStats` (`src/state/storage.ts`). Added one-time `schemaVersion: 2` migration clearing inflated pre-1.2 streak/win counters, plus a 2-tap **Reset Statistics & Streak** button in `src/components/StatsModal.tsx`. |
| **UI-1.2.3** | **Mobile Header & Control Spacing** | Switched `.app-header` to a clean 2-row responsive mobile layout (`< 640px`) in `src/components/AppHeader.tsx` and `src/styles/base.css` so title, difficulty pill, timer, and 5 icon buttons never collide. Tightened `.control-bar`, `.numpad`, and `.setting-row` rules at `<= 420px`. |
| **SET-1.2.4** | **Auto Notes Button Toggle** | Added `showAutoNotesButton` (default `true`) to `GameSettings`, added **Show Auto Notes Button** switch in `src/components/SettingsModal.tsx`, and conditionally rendered the main-screen **Auto Notes** button in `src/App.tsx`. |
| **VER-1.2.5** | **Verification & Release** | Bumped version to `1.2.0` (`package.json`, `src/config/brand.ts`), bumped service worker cache to `vellum-nine-v1.2.0` (`public/sw.js`), added `tests/storage.test.ts` and `outcomeRecorded` reducer test, passed all checks, and deployed to GitHub Pages. |

---

## 🧪 Verification Results
- `npm.cmd run typecheck` — **0 errors**
- `npm.cmd run test` — **7 / 7 test files, 29 / 29 tests passed** (`7.62s`)
- `npm.cmd run build` — **Built in 5.72s**
