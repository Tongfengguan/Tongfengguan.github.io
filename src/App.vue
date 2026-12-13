<script setup lang="ts">
import HomePage from './pages/index.vue'
</script>

<template>
  <HomePage />
</template>

<style>
:root {
  color-scheme: light;
  /* 提取自白幽灵少女三视图：暖米白画纸底 + 银灰紫斗篷暗部 + 炭黑蝴蝶结线条 + 蜜桃腮红点缀 */
  --bg-base: #f4f3ef;
  --gingham-stripe: rgba(208, 212, 227, 0.34);
  --grid-dot: rgba(140, 146, 170, 0.4);
  --sky-halo: rgba(255, 255, 255, 0.78);
  --ice-halo: rgba(220, 224, 238, 0.48);

  --win-bg: #fdfcfa;
  --win-sub: #f3f4f8;
  --win-hover: #eaecf4;
  --win-border: #52566a;
  --win-border-light: #c8cddc;
  --win-shadow: #d3d6e3;

  --titlebar-bg: linear-gradient(90deg, #dfe3ef 0%, #eceef6 58%, #f8f8fb 100%);
  --titlebar-stripe: repeating-linear-gradient(
    0deg,
    rgba(92, 98, 128, 0.1) 0px,
    rgba(92, 98, 128, 0.1) 1px,
    transparent 1px,
    transparent 3px
  );
  --titlebar-ink: #2c2f3c;

  --ink: #2a2c37;
  --ink-soft: #53576b;
  --muted: #7d8298;
  --line: #dfe2ec;

  /* 少女瞳色系：困困灰紫蓝 */
  --blue: #5f6687;
  --blue-deep: #434863;
  --blue-soft: #e8ebf4;

  /* 少女脸颊蜜桃腮红点缀色 */
  --cherry: #e3827b;
  --cherry-soft: #fdf0ee;
  --cherry-border: #f2c0bc;

  --mint: #379b85;
  --mint-soft: #e5f5f0;

  /* 暖杏古铜奖牌点缀色 */
  --bronze: #b56c3b;
  --bronze-soft: #fcf3eb;
  --bronze-border: #e7c4a8;

  --font-sans:
    'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    sans-serif;
  --font-pixel:
    'JetBrains Mono', 'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
  --font-mono:
    'JetBrains Mono', 'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', Consolas,
    'Microsoft YaHei', monospace;
}

[data-theme='dark'] {
  color-scheme: dark;
  /* 幽灵夜游模式：静谧炭黑靛蓝夜空 + 银白月光线条 + 暖桃腮红微光 */
  --bg-base: #141620;
  --gingham-stripe: rgba(45, 50, 72, 0.36);
  --grid-dot: rgba(98, 107, 145, 0.28);
  --sky-halo: rgba(46, 52, 78, 0.36);
  --ice-halo: rgba(34, 38, 60, 0.36);

  --win-bg: #1b1e2b;
  --win-sub: #222636;
  --win-hover: #292e42;
  --win-border: #5f6787;
  --win-border-light: #353b52;
  --win-shadow: #0b0d14;

  --titlebar-bg: linear-gradient(90deg, #282d42 0%, #2f354d 60%, #23283b 100%);
  --titlebar-stripe: repeating-linear-gradient(
    0deg,
    rgba(180, 190, 225, 0.07) 0px,
    rgba(180, 190, 225, 0.07) 1px,
    transparent 1px,
    transparent 3px
  );
  --titlebar-ink: #e8ebf5;

  --ink: #eff1f8;
  --ink-soft: #c0c6dc;
  --muted: #8a91ad;
  --line: #2e3347;

  --blue: #99a3cc;
  --blue-deep: #bcc4e6;
  --blue-soft: #2a3047;

  --cherry: #f0958e;
  --cherry-soft: rgba(240, 149, 142, 0.16);
  --cherry-border: rgba(240, 149, 142, 0.42);

  --mint: #5ed1b6;
  --mint-soft: rgba(94, 209, 182, 0.15);

  --bronze: #e7a676;
  --bronze-soft: rgba(231, 166, 118, 0.15);
  --bronze-border: rgba(231, 166, 118, 0.42);
}

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-family: var(--font-sans);
  line-height: 1.6;
  background: var(--bg-base);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

body {
  min-width: 320px;
  min-height: 100svh;
  color: var(--ink);
  overflow-x: hidden;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input {
  font: inherit;
  color: inherit;
}

button {
  cursor: pointer;
  background: none;
  border: 0;
}

a:focus-visible,
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
}

::selection {
  background: var(--cherry);
  color: #ffffff;
}

.pixel-font {
  font-family: var(--font-pixel);
  font-weight: 600;
  letter-spacing: 0.03em;
}

.mono-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.retro-window {
  background: var(--win-bg);
  border: 2px solid var(--win-border);
  border-radius: 6px;
  box-shadow: 5px 5px 0 var(--win-shadow);
  overflow: hidden;
}

.retro-titlebar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  min-height: 32px;
  padding: 0 0.65rem;
  background: var(--titlebar-bg);
  border-bottom: 2px solid var(--win-border);
  color: var(--titlebar-ink);
  user-select: none;
}

.retro-titlebar::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--titlebar-stripe);
  pointer-events: none;
}

.retro-titlebar > * {
  position: relative;
  z-index: 1;
}

.win-controls {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.win-dot {
  width: 14px;
  height: 14px;
  border: 1.5px solid var(--win-border);
  background: var(--win-bg);
  border-radius: 2px;
  display: inline-grid;
  place-items: center;
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1;
  color: var(--titlebar-ink);
}

.win-dot.is-cherry {
  background: var(--cherry-soft);
  border-color: var(--cherry);
  color: var(--cherry);
}

.glyph-min {
  width: 6px;
  height: 1.5px;
  background: currentColor;
  transform: translateY(2px);
}

.glyph-max {
  width: 6px;
  height: 6px;
  border: 1.4px solid currentColor;
}

.glyph-close {
  position: relative;
  width: 7px;
  height: 7px;
}

.glyph-close::before,
.glyph-close::after {
  content: '';
  position: absolute;
  top: 2.8px;
  left: 0;
  width: 7px;
  height: 1.4px;
  background: currentColor;
}

.glyph-close::before {
  transform: rotate(45deg);
}

.glyph-close::after {
  transform: rotate(-45deg);
}

@keyframes pane-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
