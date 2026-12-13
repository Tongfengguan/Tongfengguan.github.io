<template>
  <router-view />
</template>

<style>
:root {
  color-scheme: light;
  --bg-fallback: #fdf8f7;
  --glass: rgba(255, 255, 255, 0.64);
  --glass-strong: rgba(255, 255, 255, 0.82);
  --glass-soft: rgba(255, 255, 255, 0.44);
  --glass-hover: rgba(255, 255, 255, 0.9);
  --border: rgba(188, 152, 204, 0.26);
  --border-strong: rgba(196, 134, 182, 0.48);
  --inner-glow: inset 0 1px 0 rgba(255, 255, 255, 0.88);
  --shadow-card:
    0 18px 46px -18px rgba(120, 82, 140, 0.14), 0 4px 14px -4px rgba(120, 82, 140, 0.06);
  --shadow-float: 0 10px 28px -10px rgba(145, 96, 162, 0.18);

  --ink: #34273b;
  --ink-soft: #54435e;
  --muted: #84728f;
  --subtle: #a797b2;

  --rose: #d16d9a;
  --rose-soft: rgba(209, 109, 154, 0.13);
  --lavender: #8c6fd1;
  --lavender-soft: rgba(140, 111, 209, 0.13);
  --mint: #3ea390;
  --mint-soft: rgba(62, 163, 144, 0.14);
  --danger: #d95b72;

  --badge-bg: linear-gradient(135deg, rgba(255, 223, 238, 0.85), rgba(229, 217, 255, 0.85));
  --dialogue-bg: linear-gradient(145deg, rgba(255, 252, 254, 0.88), rgba(250, 242, 255, 0.76));
  --nameplate-bg: linear-gradient(135deg, #d879a6, #9b7ede);
  --nameplate-ink: #ffffff;

  --font-sans:
    'Noto Sans SC', 'PingFang SC', 'HarmonyOS Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  --radius-xl: 26px;
  --radius-lg: 20px;
  --radius-md: 14px;
  --radius-pill: 999px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}

[data-theme='dark'] {
  color-scheme: dark;
  --bg-fallback: #15111f;
  --glass: rgba(30, 24, 45, 0.62);
  --glass-strong: rgba(38, 31, 56, 0.78);
  --glass-soft: rgba(30, 24, 45, 0.42);
  --glass-hover: rgba(48, 39, 70, 0.86);
  --border: rgba(214, 186, 248, 0.16);
  --border-strong: rgba(232, 168, 212, 0.38);
  --inner-glow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --shadow-card: 0 22px 52px -20px rgba(6, 4, 14, 0.56), 0 6px 18px -6px rgba(6, 4, 14, 0.36);
  --shadow-float: 0 12px 30px -10px rgba(5, 3, 12, 0.55);

  --ink: #f4edf9;
  --ink-soft: #d5c7e3;
  --muted: #a393b5;
  --subtle: #78698a;

  --rose: #ec97be;
  --rose-soft: rgba(236, 151, 190, 0.15);
  --lavender: #bba4ff;
  --lavender-soft: rgba(187, 164, 255, 0.15);
  --mint: #6fd4bf;
  --mint-soft: rgba(111, 212, 191, 0.15);
  --danger: #f28498;

  --badge-bg: linear-gradient(135deg, rgba(102, 56, 94, 0.62), rgba(74, 56, 118, 0.62));
  --dialogue-bg: linear-gradient(145deg, rgba(38, 30, 56, 0.84), rgba(29, 24, 46, 0.76));
  --nameplate-bg: linear-gradient(135deg, #cf719e, #8a6ed1);
  --nameplate-ink: #fffafd;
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
  line-height: 1.65;
  background: var(--bg-fallback);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  min-width: 320px;
  min-height: 100svh;
  background: transparent;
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
  outline: 2px solid var(--rose);
  outline-offset: 3px;
}

::selection {
  background: var(--rose);
  color: #ffffff;
}

.mono-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.glass-panel {
  background: var(--glass);
  backdrop-filter: blur(22px) saturate(140%);
  -webkit-backdrop-filter: blur(22px) saturate(140%);
  border: 1px solid var(--border);
  box-shadow: var(--inner-glow), var(--shadow-card);
  border-radius: var(--radius-xl);
}

@keyframes panel-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
