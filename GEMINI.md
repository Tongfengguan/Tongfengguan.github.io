# GEMINI.md - Project Mandates & Context

## Project Overview
This is the personal homepage for **TFGKK** (`@tfgkk`), an XCPC/ACM enthusiast and full-stack developer. Custom-designed around TFGKK's **White Ghost-Hooded Girl anthropomorphic persona (白幽灵少女拟人形象)** and original sleepy ghost mascot (`avatar.webp`), featuring a multi-pose character viewer (`pose-idle.webp`, `pose-coding.webp`, `pose-night.webp`) synced with a retro Japanese desktop window workspace, live Codeforces analytics, and a minimalist web directory.

## Core Technical Stack
- **Framework:** Vue 3 (`<script setup>` + Composition API)
- **Language:** TypeScript
- **Build Tool:** Vite (outputs to `docs/` for GitHub Pages)
- **Visual Palette:** Extracted from the persona turnaround sheet — Warm Ivory Sketchbook Paper (`#f4f3ef`), Silver-Periwinkle Cloak Shadow (`#dfe3ef`), Charcoal Ribbon Linework (`#52566a`), Sleepy Iris Slate (`#5f6687`), and Peach Cheek Blush Micro-Accent (`#e3827b`), plus a Moonlit Ghost Night dark theme (`#141620`).
- **Typography:** JetBrains Mono + Noto Sans SC (crisp unified vector small-tags/titles, Chinese copy, and metrics/domains)

## Directory Structure
- `src/data/siteConfig.ts`: Single source of truth for persona poses, profile specs, bio, socials, OJ portals, search engines, and bookmarks
- `src/composables/`:
  - `useTheme.ts`: Light (Ivory Day) / Dark (Moonlit Night) theme controller
  - `useCodeforces.ts`: Codeforces API client (`user.info`, `user.rating`, `user.status`) with localStorage caching and fallback
- `src/components/`:
  - `AnimatedBackground.vue`: GPU-accelerated diagonal scrolling gingham plaid & pixel dot grid
  - `PixelSprites.vue`: Custom `shape-rendering="crispEdges"` pixel-art white ghost, black neck ribbon, and peach wisp SVGs matching the persona
  - `ProfileTab.vue`: Sleepy ghost dialogue bio box, horizontal ruled profile spec table, CF tier progress bar, and contact links
  - `CompetitiveTab.vue`: 4-cell ruled scoreboard, SVG rating graph (`RatingChart.vue`), recent submissions/contests feed, and OJ links
  - `LinksTab.vue`: Flat multi-engine search bar (`/` shortcut) and clean 2x2 web directory
- `public/`: Persona assets (`pose-idle.webp`, `pose-coding.webp`, `pose-night.webp`, `persona-avatar.webp`, `avatar.webp`, `favicon.svg`, `favicon.ico`)
- `docs/`: Production build output for GitHub Pages
