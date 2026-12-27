# Vellum Nine

A calm, tactile, PWA-ready 9×9 logic puzzle game for desktop, phone, and iPad — built with React, TypeScript, Vite, and Framer Motion.

> **Naming Note**: The title is set in [`src/config/brand.ts`](src/config/brand.ts). We kept **Vellum Nine** because `"Code9"` / `"Code 9"` already appears in existing gaming titles and studios (e.g., Steam games and *CODE9 Digital Gaming Studio*). You can rename it anytime in that single config file.

## Features
- **5 Logic-Graded Difficulties**: Easy, Medium, Hard, Expert, Master (unique-solution verified via Web Worker + instant starter bank) + seeded **Daily Puzzle**.
- **Progressive Pedagogical Hints**: Contradiction Check → Stage 1 Nudge → Stage 2 Explain (with strikethrough eliminations) → Apply.
- **Notes & Thought Checkpoint**: 3×3 Pencil Notes (`N`) + **Thought Checkpoint (`T`)** to bookmark the board, try tentative amber draft numbers without mistake penalties, then **Keep** or **Revert** in one tap.
- **6 Accessible Themes + Dark Mode Toggle**: Porcelain, Obsidian, Matcha Paper, Terracotta, Aurora Glass, and Ink High-Contrast, with a 1-tap header Sun/Moon toggle (`Shift+D`) remembering your last light and dark picks.
- **60 FPS Motion & Web Audio**: Intro wave, digit stamp + ink ripple, conflict shake, unit completion sweep, victory confetti, reduced-motion support, and optional synthesized sound cues.
- **Offline PWA**: Self-hosted `Fraunces` & `Inter` fonts (SIL OFL), manifest, and relative service worker ready for any subpath.

## Local Testing Launcher
Double-click **`Launch-Vellum-Nine.bat`** (production preview, matches GitHub Pages) or run:

```powershell
# Production preview (desktop + LAN URL for phone & iPad on same Wi-Fi)
powershell -ExecutionPolicy Bypass -File scripts\launch_local.ps1

# Live hot-reload dev server
powershell -ExecutionPolicy Bypass -File scripts\launch_local.ps1 -Mode dev

# Force fresh production rebuild before serving
powershell -ExecutionPolicy Bypass -File scripts\launch_local.ps1 -Rebuild
```

## Deploy via GitHub Pages
This repository ships with a subpath-safe Vite config (`base: './'`), relative PWA assets, `public/.nojekyll`, and [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

1. Create a GitHub repository (e.g. `vellum-nine`).
2. Push this project to the `main` branch (via Git CLI or GitHub Desktop / web upload).
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The workflow runs `typecheck`, `test`, `build`, and publishes `dist/` to `https://<your-username>.github.io/<repo-name>/`.

## Scripts
```powershell
npm.cmd run dev        # Vite dev server
npm.cmd run typecheck  # TypeScript strict check
npm.cmd run test       # Vitest unit tests
npm.cmd run build      # Production build to dist/
```
