<template>
  <router-view />
</template>

<style>
:root {
  color-scheme: light;
  /* 水色界隈 / 天使界隈纯正冰水蓝 + 纯奶白 + 一点点樱桃棒棒糖粉点缀 */
  --bg-base: #ebf5fd;
  --gingham-stripe: rgba(186, 222, 250, 0.34);
  --grid-dot: rgba(122, 177, 224, 0.42);
  --sky-halo: rgba(255, 255, 255, 0.72);
  --ice-halo: rgba(191, 228, 255, 0.45);

  --win-bg: #ffffff;
  --win-sub: #f4f9fe;
  --win-hover: #eaf4fd;
  --win-border: #6da7d9;
  --win-border-light: #bfdcf5;
  --win-shadow: #c2dff7;

  --titlebar-bg: linear-gradient(90deg, #cbe5fb 0%, #dff0fe 55%, #eef7ff 100%);
  --titlebar-stripe: repeating-linear-gradient(
    0deg,
    rgba(109, 167, 217, 0.16) 0px,
    rgba(109, 167, 217, 0.16) 1px,
    transparent 1px,
    transparent 3px
  );
  --titlebar-ink: #274a6b;

  --ink: #213d59;
  --ink-soft: #436585;
  --muted: #6e8fad;
  --line: #d4e8f9;

  --blue: #4d90c8;
  --blue-deep: #3474ab;
  --blue-soft: #e3f2fd;

  /* 取自插画少女嘴边的樱桃棒棒糖 & 显示器像素樱桃点缀色（克制使用） */
  --cherry: #e86b96;
  --cherry-soft: #ffeaf1;
  --cherry-border: #f5b3ca;

  --mint: #2fa387;
  --mint-soft: #e3f7f1;

  --font-sans:
    'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    sans-serif;
  --font-pixel: 'DotGothic16', 'JetBrains Mono', 'Noto Sans SC', monospace;
  --font-mono: 'JetBrains Mono', Consolas, monospace;
}

[data-theme='dark'] {
  color-scheme: dark;
  /* 深夜双显示器房间模式：清澈深海蓝灰，不黑闷不泛紫 */
  --bg-base: #0f1924;
  --gingham-stripe: rgba(34, 62, 92, 0.34);
  --grid-dot: rgba(78, 128, 178, 0.28);
  --sky-halo: rgba(32, 62, 96, 0.35);
  --ice-halo: rgba(24, 50, 78, 0.35);

  --win-bg: #152231;
  --win-sub: #1a2a3c;
  --win-hover: #20344a;
  --win-border: #47749e;
  --win-border-light: #2b4763;
  --win-shadow: #091019;

  --titlebar-bg: linear-gradient(90deg, #1f3750 0%, #24405c 60%, #1c3248 100%);
  --titlebar-stripe: repeating-linear-gradient(
    0deg,
    rgba(130, 188, 240, 0.08) 0px,
    rgba(130, 188, 240, 0.08) 1px,
    transparent 1px,
    transparent 3px
  );
  --titlebar-ink: #d9ecfc;

  --ink: #e5f1fc;
  --ink-soft: #b3cde4;
  --muted: #7b9ab8;
  --line: #253c54;

  --blue: #76b6ec;
  --blue-deep: #9ad0fc;
  --blue-soft: #1e354d;

  --cherry: #f486ac;
  --cherry-soft: rgba(244, 134, 172, 0.16);
  --cherry-border: rgba(244, 134, 172, 0.42);

  --mint: #5cd4b6;
  --mint-soft: rgba(92, 212, 182, 0.15);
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
  letter-spacing: 0.02em;
}

.mono-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* 水色系复古桌面窗口：利落实线边框 + 硬边像素投影，彻底告别油腻毛玻璃 */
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
