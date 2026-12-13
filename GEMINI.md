# GEMINI.md - Project Mandates & Context

## Project Overview
This is the personal homepage for **TFGKK** (`@tfgkk`), an XCPC/ACM enthusiast and full-stack developer. Designed in a **Mizuiro / Tenshi Kaiwai (水色界隈 × 像素复古桌面风)** poster split-screen layout built around the room illustration (`public/hero.jpg`), paired with a scrolling water-blue gingham pixel backdrop, crisp retro desktop windows, live Codeforces analytics, and a minimalist web directory.

## Core Technical Stack
- **Framework:** Vue 3 (`<script setup>` + Composition API)
- **Language:** TypeScript
- **Build Tool:** Vite (outputs to `docs/` for GitHub Pages)
- **UI Design:** Japanese Mizuiro / Tenshi Kaiwai Retro OS Window UI (crisp 2px borders, hard offset pixel shadows, folder tabs, custom pixel bunny/cherry SVG sprites)
- **Typography:** DotGothic16 (pixel titles/tags) + Noto Sans SC (Chinese copy) + JetBrains Mono (metrics/domains)
- **Language Preference:** Clean, understated Chinese copy (avoid AI-flavored chuuni naming or SaaS gradient cards)

## Directory Structure
- `src/data/siteConfig.ts`: Single source of truth for profile specs, bio, socials, OJ portals, search engines, and bookmarks
- `src/composables/`:
  - `useTheme.ts`: Light (Ice-Blue Mizuiro) / Dark (Nocturnal Dual-Monitor) theme controller
  - `useCodeforces.ts`: Codeforces API client (`user.info`, `user.rating`, `user.status`) with localStorage caching and fallback
- `src/components/`:
  - `AnimatedBackground.vue`: GPU-accelerated diagonal scrolling gingham plaid & pixel dot grid
  - `PixelSprites.vue`: Crisp `shape-rendering="crispEdges"` pixel-art bunny, cherry, and heart SVGs matching `hero.jpg`
  - `ProfileTab.vue`: Dialogue bio box, horizontal ruled profile spec table, CF tier progress bar, and contact links
  - `CompetitiveTab.vue`: 4-cell ruled scoreboard, SVG rating graph (`RatingChart.vue`), recent submissions/contests feed, and OJ links
  - `LinksTab.vue`: Flat multi-engine search bar (`/` shortcut) and clean 2x2 web directory
- `public/`: Static assets (`hero.jpg`, `avatar.png`, `favicon.ico`)
- `docs/`: Production build output for GitHub Pages
