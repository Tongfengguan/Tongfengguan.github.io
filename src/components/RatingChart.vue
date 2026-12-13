<script setup lang="ts">
import { computed, ref } from 'vue'
import { getRatingColor, type CfRatingPoint } from '../composables/useCodeforces'

const props = defineProps<{
  points: CfRatingPoint[]
}>()

const WIDTH = 680
const HEIGHT = 162
const PAD_LEFT = 42
const PAD_RIGHT = 14
const PAD_TOP = 14
const PAD_BOTTOM = 24

const hoveredIndex = ref<number | null>(null)

const activePoint = computed<CfRatingPoint | null>(() => {
  if (!props.points.length) return null
  if (hoveredIndex.value !== null && props.points[hoveredIndex.value]) {
    return props.points[hoveredIndex.value]!
  }
  return props.points[props.points.length - 1]!
})

const bounds = computed(() => {
  if (!props.points.length) {
    return { min: 1000, max: 1800, ticks: [1200, 1400, 1600] }
  }
  const ratings = props.points.map(p => p.newRating)
  const rawMin = Math.min(...ratings)
  const rawMax = Math.max(...ratings)
  const pad = Math.max(70, Math.round((rawMax - rawMin) * 0.16))
  const min = Math.floor((rawMin - pad) / 100) * 100
  const max = Math.ceil((rawMax + pad) / 100) * 100
  const step = max - min <= 600 ? 100 : max - min <= 1200 ? 200 : 300
  const ticks: number[] = []
  for (let v = min; v <= max; v += step) ticks.push(v)
  return { min, max, ticks }
})

const plotted = computed(() => {
  const list = props.points
  const n = list.length
  if (!n) return []

  const innerW = WIDTH - PAD_LEFT - PAD_RIGHT
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM
  const { min, max } = bounds.value
  const span = Math.max(1, max - min)

  let peakIdx = 0
  for (let i = 1; i < n; i++) {
    if (list[i]!.newRating >= list[peakIdx]!.newRating) peakIdx = i
  }

  return list.map((point, index) => {
    const x = n === 1 ? PAD_LEFT + innerW / 2 : PAD_LEFT + (index / (n - 1)) * innerW
    const y = PAD_TOP + innerH - ((point.newRating - min) / span) * innerH
    return {
      index,
      x,
      y,
      isPeak: index === peakIdx,
      point,
    }
  })
})

const linePath = computed(() => {
  const pts = plotted.value
  if (!pts.length) return ''
  if (pts.length === 1) {
    const p = pts[0]!
    return `M ${PAD_LEFT} ${p.y} L ${WIDTH - PAD_RIGHT} ${p.y}`
  }
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
})

const areaPath = computed(() => {
  const pts = plotted.value
  const bottomY = HEIGHT - PAD_BOTTOM
  if (!pts.length) return ''
  if (pts.length === 1) {
    const p = pts[0]!
    return `M ${PAD_LEFT} ${p.y} L ${WIDTH - PAD_RIGHT} ${p.y} L ${WIDTH - PAD_RIGHT} ${bottomY} L ${PAD_LEFT} ${bottomY} Z`
  }
  return `${linePath.value} L ${pts[pts.length - 1]!.x.toFixed(1)} ${bottomY} L ${pts[0]!.x.toFixed(1)} ${bottomY} Z`
})

function yForRating(val: number) {
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM
  const { min, max } = bounds.value
  return PAD_TOP + innerH - ((val - min) / Math.max(1, max - min)) * innerH
}

function formatDate(ms: number) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}
</script>

<template>
  <div class="rating-chart">
    <div class="chart-readout">
      <span class="pixel-font chart-tag">RATING_GRAPH</span>
      <div v-if="activePoint" class="readout-meta">
        <span class="mono-num readout-date">{{ formatDate(activePoint.updatedAt) }}</span>
        <span class="readout-title" :title="activePoint.contestName">{{
          activePoint.contestName
        }}</span>
        <span class="mono-num readout-rank">#{{ activePoint.rank }}</span>
        <strong class="mono-num" :style="{ color: getRatingColor(activePoint.newRating) }">
          {{ activePoint.newRating }}
        </strong>
        <span class="mono-num readout-delta" :class="activePoint.delta >= 0 ? 'is-up' : 'is-down'">
          {{ activePoint.delta >= 0 ? `+${activePoint.delta}` : activePoint.delta }}
        </span>
      </div>
    </div>

    <div v-if="plotted.length" class="chart-stage" @mouseleave="hoveredIndex = null">
      <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" aria-label="Codeforces Rating 变化折线图">
        <defs>
          <linearGradient id="mizuiro-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--blue)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--blue)" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <g class="grid">
          <g v-for="tick in bounds.ticks" :key="tick">
            <line
              :x1="PAD_LEFT"
              :x2="WIDTH - PAD_RIGHT"
              :y1="yForRating(tick)"
              :y2="yForRating(tick)"
            />
            <text :x="PAD_LEFT - 8" :y="yForRating(tick) + 3.5" text-anchor="end">
              {{ tick }}
            </text>
          </g>
        </g>

        <g v-if="plotted.length > 1" class="dates">
          <text :x="PAD_LEFT" :y="HEIGHT - 6" text-anchor="start">
            {{ formatDate(plotted[0]!.point.updatedAt) }}
          </text>
          <text :x="WIDTH - PAD_RIGHT" :y="HEIGHT - 6" text-anchor="end">
            {{ formatDate(plotted[plotted.length - 1]!.point.updatedAt) }}
          </text>
        </g>

        <path :d="areaPath" fill="url(#mizuiro-fill)" />
        <path
          :d="linePath"
          fill="none"
          stroke="var(--blue)"
          stroke-width="2"
          stroke-linejoin="round"
        />

        <line
          v-if="activePoint"
          class="guide"
          :x1="plotted[hoveredIndex ?? plotted.length - 1]!.x"
          :x2="plotted[hoveredIndex ?? plotted.length - 1]!.x"
          :y1="PAD_TOP"
          :y2="HEIGHT - PAD_BOTTOM"
        />

        <g v-for="item in plotted" :key="item.point.contestId">
          <rect
            :x="item.x - ((hoveredIndex ?? plotted.length - 1) === item.index ? 3.5 : 2.5)"
            :y="item.y - ((hoveredIndex ?? plotted.length - 1) === item.index ? 3.5 : 2.5)"
            :width="(hoveredIndex ?? plotted.length - 1) === item.index ? 7 : 5"
            :height="(hoveredIndex ?? plotted.length - 1) === item.index ? 7 : 5"
            :fill="
              item.isPeak || (hoveredIndex ?? plotted.length - 1) === item.index
                ? 'var(--cherry)'
                : 'var(--win-bg)'
            "
            :stroke="
              item.isPeak || (hoveredIndex ?? plotted.length - 1) === item.index
                ? 'var(--cherry)'
                : 'var(--blue)'
            "
            stroke-width="1.6"
          />
          <circle
            class="hit"
            :cx="item.x"
            :cy="item.y"
            r="14"
            tabindex="0"
            :aria-label="`${item.point.contestName}: ${item.point.newRating}`"
            @mouseenter="hoveredIndex = item.index"
            @focus="hoveredIndex = item.index"
          />
        </g>
      </svg>
    </div>

    <div v-else class="chart-blank">暂无已记录的正式赛 Rating 曲线</div>
  </div>
</template>

<style scoped>
.rating-chart {
  border: 1.5px solid var(--win-border-light);
  border-radius: 4px;
  background: var(--win-sub);
  padding: 0.7rem 0.85rem 0.55rem;
}

.chart-readout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}

.chart-tag {
  font-size: 0.72rem;
  color: var(--blue-deep);
}

.readout-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.48rem;
  font-size: 0.76rem;
}

.readout-date,
.readout-rank {
  color: var(--muted);
  font-size: 0.72rem;
}

.readout-title {
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}

.readout-delta {
  padding: 0 5px;
  border-radius: 2px;
  font-size: 0.71rem;
  font-weight: 600;
}

.readout-delta.is-up {
  background: var(--mint-soft);
  color: var(--mint);
}

.readout-delta.is-down {
  background: var(--cherry-soft);
  color: var(--cherry);
}

.chart-stage svg {
  width: 100%;
  height: auto;
  display: block;
}

.grid line {
  stroke: var(--line);
  stroke-dasharray: 3 3;
}

.grid text,
.dates text {
  fill: var(--ink-soft);
  opacity: 0.82;
  font-family: var(--font-mono);
  font-size: 10.5px;
}

.guide {
  stroke: var(--win-border);
  stroke-dasharray: 2 2;
}

.hit {
  fill: transparent;
  cursor: pointer;
}

.hit:focus {
  outline: none;
}

.chart-blank {
  min-height: 120px;
  display: grid;
  place-items: center;
  font-size: 0.82rem;
  color: var(--muted);
}
</style>
