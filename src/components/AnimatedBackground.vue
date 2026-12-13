<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { Theme } from '../composables/useTheme'

const props = defineProps<{
  theme: Theme
}>()

type Rgb = [number, number, number]

interface Palette {
  base: Rgb
  orbs: Rgb[]
}

const LIGHT_PALETTE: Palette = {
  // 暖奶油底色 + 樱花粉 / 薰衣草紫 / 薄荷青 / 蜜桃杏 / 晴空蓝紫
  base: [253, 248, 247],
  orbs: [
    [255, 198, 222], // 樱花粉
    [214, 196, 255], // 薰衣草紫
    [182, 238, 224], // 薄荷青
    [255, 219, 196], // 蜜桃奶油
    [198, 222, 255], // 晴空淡蓝
    [244, 196, 238], // 魔女浅莓粉
  ],
}

const DARK_PALETTE: Palette = {
  // 深暮紫夜底色 + 蔷薇星云 / 幽夜紫晶 / 深海薄荷 / 暮光靛蓝
  base: [19, 15, 30],
  orbs: [
    [92, 38, 84], // 蔷薇星云
    [68, 44, 118], // 魔女紫晶
    [28, 84, 88], // 幽夜薄荷
    [44, 52, 110], // 暮光靛蓝
    [104, 48, 98], // 莓果暗粉
    [52, 36, 92], // 幻夜深紫
  ],
}

interface OrbMotion {
  cx: number
  cy: number
  ax1: number
  ay1: number
  fx1: number
  fy1: number
  px1: number
  py1: number
  ax2: number
  ay2: number
  fx2: number
  fy2: number
  radius: number
  fr: number
  pr: number
  alpha: number
}

const ORBS: OrbMotion[] = [
  {
    cx: 0.2,
    cy: 0.24,
    ax1: 0.24,
    ay1: 0.2,
    fx1: 0.42,
    fy1: 0.35,
    px1: 0.2,
    py1: 1.1,
    ax2: 0.1,
    ay2: 0.12,
    fx2: 0.81,
    fy2: 0.67,
    radius: 0.58,
    fr: 0.48,
    pr: 0.4,
    alpha: 0.88,
  },
  {
    cx: 0.78,
    cy: 0.22,
    ax1: 0.22,
    ay1: 0.24,
    fx1: 0.36,
    fy1: 0.44,
    px1: 2.1,
    py1: 0.5,
    ax2: 0.12,
    ay2: 0.09,
    fx2: 0.73,
    fy2: 0.59,
    radius: 0.62,
    fr: 0.39,
    pr: 1.7,
    alpha: 0.85,
  },
  {
    cx: 0.52,
    cy: 0.76,
    ax1: 0.28,
    ay1: 0.2,
    fx1: 0.33,
    fy1: 0.41,
    px1: 3.8,
    py1: 2.4,
    ax2: 0.11,
    ay2: 0.13,
    fx2: 0.64,
    fy2: 0.78,
    radius: 0.6,
    fr: 0.43,
    pr: 2.9,
    alpha: 0.84,
  },
  {
    cx: 0.18,
    cy: 0.78,
    ax1: 0.22,
    ay1: 0.22,
    fx1: 0.39,
    fy1: 0.31,
    px1: 4.7,
    py1: 3.3,
    ax2: 0.09,
    ay2: 0.1,
    fx2: 0.71,
    fy2: 0.62,
    radius: 0.54,
    fr: 0.52,
    pr: 4.1,
    alpha: 0.78,
  },
  {
    cx: 0.84,
    cy: 0.72,
    ax1: 0.24,
    ay1: 0.22,
    fx1: 0.45,
    fy1: 0.37,
    px1: 1.3,
    py1: 4.6,
    ax2: 0.1,
    ay2: 0.11,
    fx2: 0.69,
    fy2: 0.84,
    radius: 0.56,
    fr: 0.41,
    pr: 5.2,
    alpha: 0.8,
  },
  {
    cx: 0.48,
    cy: 0.42,
    ax1: 0.3,
    ay1: 0.25,
    fx1: 0.29,
    fy1: 0.38,
    px1: 5.5,
    py1: 1.9,
    ax2: 0.13,
    ay2: 0.12,
    fx2: 0.58,
    fy2: 0.74,
    radius: 0.52,
    fr: 0.46,
    pr: 0.9,
    alpha: 0.76,
  },
]

const canvasRef = ref<HTMLCanvasElement | null>(null)
let rafId = 0
let lastFrameTime = 0
let elapsed = 0
let themeMix = props.theme === 'dark' ? 1 : 0
let targetMix = themeMix
let reducedMotion = false

watch(
  () => props.theme,
  next => {
    targetMix = next === 'dark' ? 1 : 0
    if (reducedMotion) {
      themeMix = targetMix
      drawFrame(elapsed)
    }
  }
)

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function mixRgb(light: Rgb, dark: Rgb, t: number): Rgb {
  return [
    Math.round(lerp(light[0], dark[0], t)),
    Math.round(lerp(light[1], dark[1], t)),
    Math.round(lerp(light[2], dark[2], t)),
  ]
}

function drawFrame(t: number) {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const w = canvas.width
  const h = canvas.height
  const diag = Math.hypot(w, h)

  const base = mixRgb(LIGHT_PALETTE.base, DARK_PALETTE.base, themeMix)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = `rgb(${base[0]}, ${base[1]}, ${base[2]})`
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < ORBS.length; i++) {
    const orb = ORBS[i]!
    const lightColor = LIGHT_PALETTE.orbs[i]!
    const darkColor = DARK_PALETTE.orbs[i]!
    const [r, g, b] = mixRgb(lightColor, darkColor, themeMix)

    const nx =
      orb.cx +
      orb.ax1 * Math.sin(t * orb.fx1 + orb.px1) +
      orb.ax2 * Math.cos(t * orb.fx2 + orb.px1 * 0.7)
    const ny =
      orb.cy +
      orb.ay1 * Math.cos(t * orb.fy1 + orb.py1) +
      orb.ay2 * Math.sin(t * orb.fy2 + orb.py1 * 0.8)

    const x = nx * w
    const y = ny * h
    const rad = orb.radius * diag * (1 + 0.14 * Math.sin(t * orb.fr + orb.pr))

    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad)
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${orb.alpha})`)
    grad.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, ${orb.alpha * 0.46})`)
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }
}

function loop(now: number) {
  if (!lastFrameTime) lastFrameTime = now
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05)
  lastFrameTime = now

  elapsed += dt
  if (Math.abs(targetMix - themeMix) > 0.002) {
    themeMix += (targetMix - themeMix) * Math.min(1, dt * 6.5)
  } else {
    themeMix = targetMix
  }

  drawFrame(elapsed)
  rafId = window.requestAnimationFrame(loop)
}

function handleVisibility() {
  if (reducedMotion) return
  if (document.hidden) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  } else if (!rafId) {
    lastFrameTime = 0
    rafId = window.requestAnimationFrame(loop)
  }
}

onMounted(() => {
  themeMix = props.theme === 'dark' ? 1 : 0
  targetMix = themeMix
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  drawFrame(2.4)
  if (!reducedMotion) {
    rafId = window.requestAnimationFrame(loop)
    document.addEventListener('visibilitychange', handleVisibility)
  }
})

onUnmounted(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  document.removeEventListener('visibilitychange', handleVisibility)
})
</script>

<template>
  <div class="fluid-backdrop" aria-hidden="true">
    <canvas ref="canvasRef" width="180" height="112" class="fluid-canvas" />
    <div class="fluid-grain" />
  </div>
</template>

<style scoped>
.fluid-backdrop {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.fluid-canvas {
  width: 100%;
  height: 100%;
  display: block;
  transform: scale(1.06);
  filter: saturate(112%);
}

.fluid-grain {
  position: absolute;
  inset: 0;
  opacity: 0.032;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 160px 160px;
}
</style>
