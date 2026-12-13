<script setup lang="ts">
import { computed, ref } from 'vue'
import { fmtDate, getRatingColor, signed, type CfRatingPoint } from '../composables/useCodeforces'

const props = defineProps<{ points: CfRatingPoint[] }>()

// 画布尺寸与内边距
const W = 680,
  H = 162,
  L = 42,
  R = 14,
  T = 14,
  B = 24
const innerW = W - L - R,
  innerH = H - T - B
const hovered = ref<number | null>(null)

// 当前高亮点：悬停点，否则最近一场
const activeIndex = computed(() => {
  const h = hovered.value
  return h !== null && props.points[h] ? h : props.points.length - 1
})
const active = computed(() => props.points[activeIndex.value])

const bounds = computed(() => {
  if (!props.points.length) return { min: 1000, max: 1800, ticks: [1200, 1400, 1600] }
  const ratings = props.points.map(p => p.newRating)
  const rawMin = Math.min(...ratings),
    rawMax = Math.max(...ratings)
  const pad = Math.max(70, Math.round((rawMax - rawMin) * 0.16))
  const min = Math.floor((rawMin - pad) / 100) * 100,
    max = Math.ceil((rawMax + pad) / 100) * 100
  const step = max - min <= 600 ? 100 : max - min <= 1200 ? 200 : 300
  const ticks: number[] = []
  for (let v = min; v <= max; v += step) ticks.push(v)
  return { min, max, ticks }
})

const yOf = (val: number) =>
  T +
  innerH -
  ((val - bounds.value.min) / Math.max(1, bounds.value.max - bounds.value.min)) * innerH

const plotted = computed(() => {
  const list = props.points,
    n = list.length
  let peak = 0
  list.forEach((p, i) => {
    if (p.newRating >= list[peak]!.newRating) peak = i
  })
  return list.map((p, i) => ({
    x: n === 1 ? L + innerW / 2 : L + (i / (n - 1)) * innerW,
    y: yOf(p.newRating),
    isPeak: i === peak,
    p,
  }))
})

const paths = computed(() => {
  const pts = plotted.value
  if (!pts.length) return { line: '', area: '' }
  const single = pts.length === 1
  const line = single
    ? `M ${L} ${pts[0]!.y} L ${W - R} ${pts[0]!.y}`
    : pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const [x0, x1] = single ? [L, W - R] : [pts[0]!.x.toFixed(1), pts[pts.length - 1]!.x.toFixed(1)]
  return { line, area: `${line} L ${x1} ${H - B} L ${x0} ${H - B} Z` }
})
</script>

<template>
  <div class="rating-chart">
    <div class="chart-readout">
      <span class="pixel-font chart-tag">RATING_GRAPH</span>
      <div v-if="active" class="readout-meta">
        <span class="mono-num readout-date">{{ fmtDate(active.updatedAt) }}</span>
        <span class="readout-title" :title="active.contestName">{{ active.contestName }}</span>
        <span class="mono-num readout-rank">#{{ active.rank }}</span>
        <strong class="mono-num" :style="{ color: getRatingColor(active.newRating) }">{{
          active.newRating
        }}</strong>
        <span class="mono-num readout-delta" :class="active.delta >= 0 ? 'v-ac' : 'v-wa'">{{
          signed(active.delta)
        }}</span>
      </div>
    </div>

    <div v-if="plotted.length" class="chart-stage" @mouseleave="hovered = null">
      <svg :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="Codeforces Rating 变化折线图">
        <defs>
          <linearGradient id="mizuiro-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--blue)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--blue)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <g class="grid">
          <g v-for="tick in bounds.ticks" :key="tick">
            <line :x1="L" :x2="W - R" :y1="yOf(tick)" :y2="yOf(tick)" />
            <text :x="L - 8" :y="yOf(tick) + 3.5" text-anchor="end">{{ tick }}</text>
          </g>
        </g>
        <g v-if="plotted.length > 1" class="dates">
          <text :x="L" :y="H - 6" text-anchor="start">{{ fmtDate(plotted[0]!.p.updatedAt) }}</text>
          <text :x="W - R" :y="H - 6" text-anchor="end">
            {{ fmtDate(plotted[plotted.length - 1]!.p.updatedAt) }}
          </text>
        </g>
        <path :d="paths.area" fill="url(#mizuiro-fill)" />
        <path
          :d="paths.line"
          fill="none"
          stroke="var(--blue)"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <line
          class="guide"
          :x1="plotted[activeIndex]!.x"
          :x2="plotted[activeIndex]!.x"
          :y1="T"
          :y2="H - B"
        />
        <g v-for="(item, i) in plotted" :key="item.p.contestId">
          <rect
            :x="item.x - (activeIndex === i ? 3.5 : 2.5)"
            :y="item.y - (activeIndex === i ? 3.5 : 2.5)"
            :width="activeIndex === i ? 7 : 5"
            :height="activeIndex === i ? 7 : 5"
            stroke-width="1.6"
            :fill="item.isPeak || activeIndex === i ? 'var(--cherry)' : 'var(--win-bg)'"
            :stroke="item.isPeak || activeIndex === i ? 'var(--cherry)' : 'var(--blue)'"
          />
          <circle
            class="hit"
            :cx="item.x"
            :cy="item.y"
            r="14"
            tabindex="0"
            :aria-label="`${item.p.contestName}: ${item.p.newRating}`"
            @mouseenter="hovered = i"
            @focus="hovered = i"
          />
        </g>
      </svg>
    </div>
    <div v-else class="chart-blank">暂无已记录的正式赛 Rating 曲线</div>
  </div>
</template>
