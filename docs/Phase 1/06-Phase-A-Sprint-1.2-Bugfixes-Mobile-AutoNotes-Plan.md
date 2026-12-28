# 📋 Phase A / Sprint 1.2 Plan — Bug Fixes, Mobile Layout & Auto Notes Toggle (`v1.2.0`)

**Target Version**: `v1.2.0`  
**Parent Phase**: Phase 1 (`Phase A`) — Confirmed  
**Sprint ID**: `Sprint 1.2` — Confirmed  
**Date**: 2026-12-28  
**Prerequisite Step 0**: Pre-Sprint Backup (`backups/VellumNine_Pre_Sprint1.2_Backup.zip`)

---

## 🎯 Sprint Scope Overview

| ID | Area | Feature / Fix | Primary Modules | Priority |
|:---|:---|:---|:---|:---:|
| **BKUP-1.2.0** | **Safety** | Pre-sprint full project backup | `backups/` | 🔴 P0 |
| **FIX-1.2.1** | **New Game** | Fix modal stacking (`NewGameModal` hidden behind `VictoryModal`), worker timeout + `onerror` rejection + instant fallback, `handleStartDaily` catch guard, sync selected tier on modal open | `src/App.tsx`, `src/components/VictoryModal.tsx`, `src/components/NewGameModal.tsx`, `src/engine/puzzleClient.ts` | 🔴 P0 |
| **FIX-1.2.2** | **Streak Integrity** | Persist `outcomeRecorded` on `GameState` + `recordedPuzzleIds` & `schemaVersion: 2` stats reset migration + 2-tap **Reset Stats** button in `StatsModal` | `src/state/gameReducer.ts`, `src/state/storage.ts`, `src/components/StatsModal.tsx`, `src/App.tsx` | 🔴 P0 |
| **UI-1.2.3** | **Mobile Layout** | Clean 2-row mobile header (`< 640px`), tightened `.control-bar` & `.numpad` spacing (`<= 420px`), wrapping `.setting-row` segmented controls | `src/components/AppHeader.tsx`, `src/styles/base.css` | 🔴 P0 |
| **SET-1.2.4** | **Settings** | Add `showAutoNotesButton` toggle (default `true`) in Settings to show/hide main-screen **Auto Notes** button | `src/state/gameReducer.ts`, `src/components/SettingsModal.tsx`, `src/App.tsx` | P1 |
| **VER-1.2.5** | **Verify & Deploy** | Unit tests, bump version to `1.2.0`, pass `typecheck` + `test` + `build`, update docs, push to `kijidada/vellum-nine` (`main`), verify GitHub Pages deploy | `package.json`, `src/config/brand.ts`, `tests/`, `docs/Phase 1/` | 🔴 P0 |
