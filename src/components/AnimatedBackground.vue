<template>
  <div class="mizuiro-backdrop" aria-hidden="true">
    <div class="gingham-plane" />
    <div class="pixel-dots-plane" />
    <div class="vignette-glow" />
  </div>
</template>

<style scoped>
.mizuiro-backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: var(--bg-base);
}

/* 水色野餐格纹（日系游戏菜单式匀速斜向滚动，干净通透无灰雾） */
.gingham-plane {
  position: absolute;
  inset: -64px;
  background-image:
    linear-gradient(90deg, var(--gingham-stripe) 50%, transparent 50%),
    linear-gradient(0deg, var(--gingham-stripe) 50%, transparent 50%);
  background-size: 64px 64px;
  animation: gingham-scroll 14s linear infinite;
  will-change: transform;
}

/* 细微像素十字坐标点阵 */
.pixel-dots-plane {
  position: absolute;
  inset: -32px;
  background-image: radial-gradient(var(--grid-dot) 1.15px, transparent 1.15px);
  background-size: 32px 32px;
  animation: dots-scroll 14s linear infinite;
  will-change: transform;
}

/* 柔和清透天光，保证画面中心干净透气 */
.vignette-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 22%, var(--sky-halo), transparent 56%),
    radial-gradient(circle at 85% 80%, var(--ice-halo), transparent 54%);
}

@keyframes gingham-scroll {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(64px, 64px, 0);
  }
}

@keyframes dots-scroll {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(32px, 32px, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gingham-plane,
  .pixel-dots-plane {
    animation: none;
  }
}
</style>
