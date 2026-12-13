<script setup lang="ts">
import { computed, ref } from 'vue'
import { getRatingColor, type CfRatingPoint } from '../composables/useCodeforces'

const props = defineProps<{
  points: CfRatingPoint[]
}>()

const WIDTH = 760
const HEIGHT = 250
const PAD_LEFT = 48
const PAD_RIGHT = 22
const PAD_TOP = 24
const PAD_BOTTOM = 34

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
  const pad = Math.max(80, Math.round((rawMax - rawMin) * 0.18))
  const min = Math.floor((rawMin - pad) / 100) * 100
  const max = Math.ceil((rawMax + pad) / 100) * 100

  const step = max - min <= 600 ? 100 : max - min <= 1200 ? 200 : 300
  const ticks: number[] = []
  for (let v = min; v <= max; v += step) {
    ticks.push(v)
  }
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
    if (list[i]!.newRating >= list[peakIdx]!.newRating) {
      peakIdx = i
    }
  }

  return list.map((point, index) => {
    const x = n === 1 ? PAD_LEFT + innerW / 2 : PAD_LEFT + (index / (n - 1)) * innerW
    const y = PAD_TOP + innerH - ((point.newRating - min) / span) * innerH
    return {
      index,
      x,
      y,
      isPeak: index === peakIdx,
      color: getRatingColor(point.newRating),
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
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')
})

const areaPath = computed(() => {
  const pts = plotted.value
  const bottomY = HEIGHT - PAD_BOTTOM
  if (!pts.length) return ''
  if (pts.length === 1) {
    const p = pts[0]!
    return `M ${PAD_LEFT} ${p.y} L ${WIDTH - PAD_RIGHT} ${p.y} L ${WIDTH - PAD_RIGHT} ${bottomY} L ${PAD_LEFT} ${bottomY} Z`
  }
  const first = pts[0]!
  const last = pts[pts.length - 1]!
  return `${linePath.value} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`
})

function yForRating(val: number) {
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM
  const { min, max } = bounds.value
  return PAD_TOP + innerH - ((val - min) / Math.max(1, max - min)) * innerH
}

function formatDate(ms: number) {
  const d = new Date(ms)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
</script>

<template>
  <div class="chart-box">
    <div class="chart-header">
      <div class="chart-title-cluster">
        <span class="chart-eyebrow">✦ Rating 轨迹图</span>
        <h3>正式比赛 Rating 曲线</h3>
      </div>

      <div v-if="activePoint" class="active-contest-pill">
        <span class="contest-date mono-num">{{ formatDate(activePoint.updatedAt) }}</span>
        <span class="contest-name" :title="activePoint.contestName">{{
          activePoint.contestName
        }}</span>
        <span class="contest-rank mono-num">#{{ activePoint.rank }}</span>
        <strong
          class="contest-rating mono-num"
          :style="{ color: getRatingColor(activePoint.newRating) }"
        >
          {{ activePoint.newRating }}
        </strong>
        <span class="contest-delta mono-num" :class="activePoint.delta >= 0 ? 'is-up' : 'is-down'">
          {{ activePoint.delta >= 0 ? `+${activePoint.delta}` : activePoint.delta }}
        </span>
      </div>
    </div>

    <div v-if="plotted.length" class="svg-wrap" @mouseleave="hoveredIndex = null">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        role="img"
        aria-label="Codeforces Rating 历史变化折线图"
      >
        <defs>
          <linearGradient id="witch-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="var(--lavender)" />
            <stop offset="55%" stop-color="var(--rose)" />
            <stop offset="100%" stop-color="var(--mint)" />
          </linearGradient>
          <linearGradient id="witch-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--rose)" stop-opacity="0.28" />
            <stop offset="100%" stop-color="var(--lavender)" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- 水平参考刻度 -->
        <g class="grid-lines">
          <g v-for="tick in bounds.ticks" :key="tick">
            <line
              :x1="PAD_LEFT"
              :x2="WIDTH - PAD_RIGHT"
              :y1="yForRating(tick)"
              :y2="yForRating(tick)"
            />
            <text :x="PAD_LEFT - 10" :y="yForRating(tick) + 4" text-anchor="end">
              {{ tick }}
            </text>
          </g>
        </g>

        <!-- 起止时间标签 -->
        <g v-if="plotted.length > 1" class="axis-dates">
          <text :x="PAD_LEFT" :y="HEIGHT - 8" text-anchor="start">
            {{ formatDate(plotted[0]!.point.updatedAt) }}
          </text>
          <text :x="WIDTH - PAD_RIGHT" :y="HEIGHT - 8" text-anchor="end">
            {{ formatDate(plotted[plotted.length - 1]!.point.updatedAt) }}
          </text>
        </g>

        <!-- 渐变面积与折线 -->
        <path :d="areaPath" fill="url(#witch-area-grad)" />
        <path
          :d="linePath"
          fill="none"
          stroke="url(#witch-line-grad)"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- 当前选中点辅助竖线 -->
        <line
          v-if="activePoint && plotted.length"
          class="cursor-guide"
          :x1="plotted[hoveredIndex ?? plotted.length - 1]!.x"
          :x2="plotted[hoveredIndex ?? plotted.length - 1]!.x"
          :y1="PAD_TOP"
          :y2="HEIGHT - PAD_BOTTOM"
        />

        <!-- 数据节点与热区 -->
        <g v-for="item in plotted" :key="item.point.contestId">
          <circle
            class="point-dot"
            :class="{
              'is-active': (hoveredIndex ?? plotted.length - 1) === item.index,
              'is-peak': item.isPeak,
            }"
            :cx="item.x"
            :cy="item.y"
            :r="(hoveredIndex ?? plotted.length - 1) === item.index ? 5.5 : item.isPeak ? 4.4 : 3.2"
            :fill="item.color"
          />
          <circle
            class="point-hit"
            :cx="item.x"
            :cy="item.y"
            r="15"
            tabindex="0"
            :aria-label="`${item.point.contestName}: Rating ${item.point.newRating}`"
            @mouseenter="hoveredIndex = item.index"
            @focus="hoveredIndex = item.index"
          />
        </g>
      </svg>
    </div>

    <div v-else class="chart-empty">
      <p>暂无已记录的正式比赛曲线数据喵</p>
    </div>
  </div>
</template>

<style scoped>
.chart-box {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.chart-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
}

.chart-eyebrow {
  display: block;
  font-size: 0.75rem;
  color: var(--rose);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.chart-title-cluster h3 {
  font-size: 1.08rem;
  font-weight: 600;
  margin-top: 0.15rem;
}

.active-contest-pill {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.9rem;
  border-radius: var(--radius-md);
  background: var(--glass-strong);
  border: 1px solid var(--border);
  font-size: 0.8rem;
  max-width: 100%;
}

.contest-date {
  color: var(--muted);
  font-size: 0.74rem;
}

.contest-name {
  font-weight: 500;
  max-width: 240px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contest-rank {
  color: var(--muted);
  font-size: 0.75rem;
}

.contest-rating {
  font-size: 0.92rem;
  font-weight: 600;
}

.contest-delta {
  padding: 0.1rem 0.45rem;
  border-radius: var(--radius-pill);
  font-size: 0.73rem;
  font-weight: 600;
}

.contest-delta.is-up {
  background: var(--mint-soft);
  color: var(--mint);
}

.contest-delta.is-down {
  background: var(--rose-soft);
  color: var(--danger);
}

.svg-wrap {
  width: 100%;
  overflow: hidden;
}

.svg-wrap svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.grid-lines line {
  stroke: var(--border);
  stroke-dasharray: 4 4;
}

.grid-lines text,
.axis-dates text {
  fill: var(--muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

.cursor-guide {
  stroke: var(--border-strong);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}

.point-dot {
  stroke: var(--glass-strong);
  stroke-width: 2;
  transition: r 160ms var(--ease-out);
}

.point-hit {
  fill: transparent;
  cursor: pointer;
}

.point-hit:focus {
  outline: none;
}

.chart-empty {
  min-height: 170px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px dashed var(--border);
  color: var(--muted);
  font-size: 0.88rem;
}

@media (max-width: 640px) {
  .contest-name {
    max-width: 150px;
  }
}
</style>
