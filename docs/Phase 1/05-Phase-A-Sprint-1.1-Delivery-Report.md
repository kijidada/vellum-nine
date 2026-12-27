# 🚀 Phase A / Sprint 1.1 Delivery Report (`v1.1.0`)

**Release Version**: `v1.1.0`  
**Completion Date**: 2026-12-27  
**Plan Reference**: [04-Phase-A-Sprint-1.1-DarkMode-Launcher-GHPages-Plan.md](04-Phase-A-Sprint-1.1-DarkMode-Launcher-GHPages-Plan.md)  
**Pre-Sprint Backup**: `backups/VellumNine_Pre_Sprint1.1_Backup.zip` (91,379 bytes)  
**Brand Status**: Kept **`Vellum Nine`** (zero conflicting game/software trademark found). `"Code9"` / `"Code 9"` already exists in commercial Steam games and *CODE9 Digital Gaming Studio* (India).

---

## 📦 Delivered Scope

| ID | Deliverable | Summary of Implementation |
|:---|:---|:---|
| **BKUP-1.1.0** | **Pre-Sprint Backup** | Verified backup archive created before Sprint 1.1 edits (`91,379 bytes`). |
| **DARK-1.1.1** | **Header Dark Mode Toggle** | Added 1-tap Sun/Moon toggle button in `src/components/AppHeader.tsx` (`Shift+D` shortcut) backed by `isDarkTheme` / `getToggleTargetTheme` in `src/themes/themes.ts` and persisted `lastLightTheme` / `lastDarkTheme` in `src/state/storage.ts`. Uses circular radial-wipe transition. |
| **LAUN-1.1.2** | **Local Test Launcher** | Added `scripts/launch_local.ps1` (supports `-Mode preview|dev`, `-Port`, `-Rebuild`, `-NoBrowser`, auto-installs dependencies if missing, prints LAN IPv4 URL for phone/iPad testing on same Wi-Fi, opens default browser) plus double-clickable root `Launch-Vellum-Nine.bat`. |
| **GHP-1.1.3** | **GitHub Pages Deployment** | Set `base: './'` in `vite.config.ts`, updated `index.html`, `public/manifest.webmanifest`, `public/sw.js`, and `src/main.tsx` to relative `./` paths, added `public/.nojekyll`, `.github/workflows/deploy.yml` (runs `typecheck`, `test`, `build`, deploys `dist/`), and `README.md`. |
| **VER-1.1.4** | **Verification & Release** | Bumped version to `1.1.0` (`package.json`, `src/config/brand.ts`), added `tests/themes.test.ts`, passed all checks, and synced docs/roadmap. |

---

## 🧪 Verification Results

### 1. Typecheck & Unit Tests
- `npm.cmd run typecheck` — **0 errors**
- `npm.cmd run test` — **6 / 6 test files, 24 / 24 tests passed** (`4.85s`)

### 2. Production Build & GitHub Pages Path Audit
- `npm.cmd run build` — **Built in 2.05s**
- Verified `dist/index.html` emits `./assets/index-*.js`, `./assets/index-*.css`, `./favicon.svg`, `./manifest.webmanifest`
- Verified `dist/manifest.webmanifest` uses `"start_url": "./"`, `"scope": "./"`, `"src": "./favicon.svg"`
- Verified `dist/.nojekyll` exists (`True`)
- Note: Automated browser QA deferred until remote debugging is enabled.
