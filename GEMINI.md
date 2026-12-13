# GEMINI.md - Project Mandates & Context

## Project Overview
This is the personal homepage ("个人小窝") for **TFGKK** (`@tfgkk`), an XCPC/ACM enthusiast and developer. Built as a multi-tab Vue 3 + TypeScript SPA featuring a **Galgame / Witch's Diary (魔女日记轻甜风)** aesthetic, a living fluid mesh gradient background, dual day/night themes, live Codeforces analytics, and an aggregated search & bookmark sanctuary.

## Core Technical Stack
- **Framework:** Vue 3 (`<script setup>` + Composition API)
- **Language:** TypeScript
- **Build Tool:** Vite (outputs to `docs/` for GitHub Pages)
- **UI Design:** Galgame / Witch's Diary Soft Pastel Glassmorphism + Living Fluid Mesh Canvas Background
- **Typography:** Noto Sans SC (Chinese UI) + JetBrains Mono (Ratings, timestamps, badges)
- **Language Preference:** Pure Chinese primary copy

## Directory Structure
- `src/data/siteConfig.ts`: Single source of truth for personal profile, bio, socials, OJ links, search engines, and bookmarks
- `src/composables/`:
  - `useTheme.ts`: Light ("日间茶会") / Dark ("夜间星轨") theme controller
  - `useCodeforces.ts`: Codeforces API client (`user.info`, `user.rating`, `user.status`) with localStorage caching and fallback
- `src/components/`:
  - `AnimatedBackground.vue`: 60fps procedural fluid mesh gradient background with smooth theme color interpolation
  - `ProfileTab.vue`: Default showcase tab with sleepy ghost avatar, Galgame dialogue bio box, character attributes, and socials
  - `CompetitiveTab.vue`: Codeforces stats, interactive SVG rating history chart (`RatingChart.vue`), recent contests/submissions, and OJ portals
  - `LinksTab.vue`: Multi-engine search bar (`/List` keyboard shortcut `/`) and categorized bookmarks
- `public/`: Static assets (`avatar.png`, `favicon.ico`)
- `docs/`: Production build output for GitHub Pages

## Design Mandates
1. **Restrained Galgame / Witch's Diary Aesthetic:** Soft frosted glass panels over a smoothly flowing pastel/twilight fluid mesh gradient background. Keep motion calm and restrained (no noisy mouse particles).
2. **Dual Theme Harmony:** Support seamless transitions between Light (cream/sakura/lavender/mint) and Dark (twilight plum/rose nebula/deep mint) themes.
3. **Clean Configuration:** Keep user-editable profile data, OJ links, and bookmarks centralized in `src/data/siteConfig.ts`.
4. **Type Safety:** Pass `npm run lint` and `npm run build` (`vue-tsc` + `vite build`) cleanly.
