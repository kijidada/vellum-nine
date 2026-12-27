# 📋 Phase A / Sprint 1.1 Plan — Dark Mode Toggle, Local Launcher & GitHub Pages (`v1.1.0`)

**Target Version**: `v1.1.0`  
**Parent Phase**: Phase 1 (`Phase A`)  
**Date**: 2026-12-27  
**Input Source**: Inline user request (dark mode toggle, local testing launcher script, GitHub Pages deployment, `"Code9"` name check)  
**Prerequisite Step 0**: Pre-Sprint Backup (`backups/VellumNine_Pre_Sprint1.1_Backup.zip`, 91,379 bytes)

---

## 🔍 Previous Sprint (`Sprint 1.0 / v1.0.0`) Completion Check
- All Sprint 1.0 features delivered (`tsc` 0 errors, 21/21 Vitest tests passing, clean `dist/` build).
- Open follow-up note: Automated browser QA deferred until remote debugging is enabled.

## 🏷️ Brand Name Check (`"Code9"`)
- Search revealed existing commercial games on Steam titled *Code 9* / *Code: 9* and a gaming studio named *CODE9 Digital Gaming Studio* (India).
- Search for **`"Vellum Nine"`** returned no conflicting game apps or registered trademarks in software/gaming classes.
- **Action**: Kept **`Vellum Nine`** (centralized in `src/config/brand.ts`) pending user's confirmation if they still prefer `Code9` for personal/non-commercial hosting.

---

## 🎯 Sprint Scope Overview

| ID | Area | Feature / Fix | Primary Modules | Priority |
|:---|:---|:---|:---|:---:|
| **BKUP-1.1.0** | **Safety** | Pre-sprint full project backup | `backups/` | 🔴 P0 |
| **DARK-1.1.1** | **UI / Themes** | 1-tap Sun/Moon Dark Mode toggle in header remembering last light & dark themes + `Shift+D` shortcut | `src/themes/themes.ts`, `src/state/storage.ts`, `src/components/AppHeader.tsx`, `src/App.tsx` | 🔴 P0 |
| **LAUN-1.1.2** | **Tooling** | PowerShell + `.bat` local test launcher with LAN IP display for phone/iPad testing | `scripts/launch_local.ps1`, `Launch-Vellum-Nine.bat` | 🔴 P0 |
| **GHP-1.1.3** | **Deployment** | GitHub Pages subpath-safe build (`base: './'`), relative PWA/SW paths, `.nojekyll`, Actions workflow & `README.md` | `vite.config.ts`, `index.html`, `public/*`, `.github/workflows/deploy.yml`, `README.md` | 🔴 P0 |
| **VER-1.1.4** | **Verify & Release** | Bump version to `1.1.0`, add dark mode unit tests, verify `typecheck`, `test`, `build`, relative `dist/` paths, and delivery report | `package.json`, `src/config/brand.ts`, `tests/themes.test.ts`, `docs/Phase 1/` | 🔴 P0 |

---

## ✅ Actionable Sprint 1.1 Checklist
- [x] **Step 0 — Pre-Sprint Backup (`BKUP-1.1.0`)**
- [x] **Step 1 — Header Dark Mode Toggle (`DARK-1.1.1`)**
- [x] **Step 2 — Local Test Launcher Scripts (`LAUN-1.1.2`)**
- [x] **Step 3 — GitHub Pages Build & CI (`GHP-1.1.3`)**
- [x] **Step 4 — Verification, Docs & Release (`VER-1.1.4`)**
