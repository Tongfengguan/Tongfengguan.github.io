<script setup lang="ts">
import { computed, ref } from 'vue'
import PixelSprites from './PixelSprites.vue'
import RatingChart from './RatingChart.vue'
import { competitiveConfig } from '../data/siteConfig'
import { fmtDate, getRatingColor, useCodeforces } from '../composables/useCodeforces'

const {
  handle,
  user,
  history,
  upcomingContests,
  recentSubmissions,
  recentAcCount,
  rankMeta,
  maxRankMeta,
  loading,
  error,
  retry,
} = useCodeforces()
const { xcpcRecords, ojPlatforms } = competitiveConfig
const feedMode = ref('xcpc')

// 一体式四格计分牌
const scores = computed(() => [
  {
    label: '当前 Rating',
    value: user.value?.rating ?? '—',
    color: getRatingColor(user.value?.rating),
  },
  {
    label: '历史最高',
    value: user.value?.maxRating ?? '—',
    color: getRatingColor(user.value?.maxRating),
    title: maxRankMeta.value.label,
  },
  { label: '正式赛场次', value: history.value.length },
  { label: '近25交AC', value: recentAcCount.value, mint: true },
])
const feeds = computed(
  () =>
    [
      ['xcpc', `参赛经历 (${xcpcRecords.length})`],
      ['submissions', `近期刷题动态 (${recentSubmissions.value.length})`],
      ['contests', `即将开始的 CF 比赛 (${upcomingContests.value.length})`],
    ] as const
)

function formatRelative(ms: number) {
  const min = Math.floor(Math.max(0, Date.now() - ms) / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} 小时前`
  const day = Math.floor(hr / 24)
  return day < 30 ? `${day} 天前` : fmtDate(ms)
}

const pad = (n: number) => String(n).padStart(2, '0')
function formatCountdown(ms: number) {
  const min = Math.max(0, Math.floor((ms - Date.now()) / 60000))
  if (min < 60) return `${min}m`
  const hr = Math.floor(min / 60)
  return hr < 24 ? `${hr}h` : `${Math.floor(hr / 24)}天`
}
function formatStart(ms: number) {
  const d = new Date(ms)
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function formatDuration(ms: number) {
  const min = Math.round(ms / 60000)
  return min % 60 ? `${Math.floor(min / 60)}h${pad(min % 60)}` : `${min / 60}h`
}
</script>

<template>
  <div class="cf-pane">
    <div class="cf-toolbar">
      <div class="cf-who">
        <span class="pixel-font cf-tag">CF_HANDLE</span>
        <strong class="mono-num">{{ user?.handle ?? handle }}</strong>
        <span class="cf-rank-label" :style="{ color: rankMeta.color }">{{ rankMeta.label }}</span>
      </div>
      <div class="cf-btns">
        <button v-if="error" type="button" class="retro-btn" :disabled="loading" @click="retry">
          {{ loading ? '读取中...' : '重试' }}
        </button>
        <a
          class="retro-btn is-solid"
          :href="`https://codeforces.com/profile/${handle}`"
          target="_blank"
          rel="noopener noreferrer"
          >CF 主页 ↗</a
        >
      </div>
    </div>

    <p v-if="error" class="cf-notice" role="status">{{ error }}</p>

    <div class="scoreboard">
      <div v-for="s in scores" :key="s.label" class="score-cell">
        <span>{{ s.label }}</span>
        <strong
          class="mono-num"
          :class="{ 'is-mint': s.mint }"
          :title="s.title"
          :style="{ color: s.color }"
          >{{ s.value }}</strong
        >
      </div>
    </div>

    <RatingChart :points="history" />

    <!-- 线下区域赛 / 近期提交 / 近期比赛切换列表 -->
    <div class="feed-block">
      <div class="feed-tabs">
        <button
          v-for="[key, label] in feeds"
          :key="key"
          type="button"
          :class="{ 'is-active': feedMode === key }"
          @click="feedMode = key"
        >
          {{ label }}
        </button>
      </div>

      <ul v-if="feedMode === 'xcpc'" class="record-list">
        <li
          v-for="item in xcpcRecords"
          :key="item.date"
          class="record-row"
          :title="`${item.contest} · ${item.allRankText}`"
        >
          <span class="verdict pixel-font" :class="item.isMedal ? 'v-bronze' : 'v-star'">
            <PixelSprites v-if="item.isMedal" name="medal" :size="12" />
            <span>{{ item.badge }}</span>
          </span>
          <span class="rec-title">
            <em>{{ item.shortTitle }}</em>
            <span class="team-pill">「{{ item.team }}」</span>
          </span>
          <span class="rec-meta mono-num">Rk. {{ item.rankText }} · {{ item.date }}</span>
        </li>
      </ul>

      <ul
        v-else-if="feedMode === 'submissions' && recentSubmissions.length"
        class="record-list is-scroll"
      >
        <li v-for="sub in recentSubmissions" :key="sub.id">
          <a :href="sub.url" target="_blank" rel="noopener noreferrer" class="record-row">
            <span class="verdict mono-num" :class="`v-${sub.verdictShort.toLowerCase()}`">
              {{ sub.verdictShort === 'OTHER' ? sub.verdict.slice(0, 4) : sub.verdictShort }}
            </span>
            <span class="rec-title"
              ><em class="mono-num">{{ sub.contestId ?? '' }}{{ sub.problemIndex }}</em>
              {{ sub.problemName }}</span
            >
            <span class="rec-meta mono-num">
              <template v-if="sub.problemRating">*{{ sub.problemRating }} · </template
              >{{ formatRelative(sub.createdAt) }}
            </span>
          </a>
        </li>
      </ul>

      <ul
        v-else-if="feedMode === 'contests' && upcomingContests.length"
        class="record-list is-scroll"
      >
        <li v-for="c in upcomingContests" :key="c.id">
          <a
            :href="`https://codeforces.com/contests/${c.id}`"
            target="_blank"
            rel="noopener noreferrer"
            class="record-row"
            :title="`${c.name} · ${fmtDate(c.startAt)} ${formatStart(c.startAt)}`"
          >
            <span class="verdict mono-num v-ac">{{ formatCountdown(c.startAt) }}</span>
            <span class="rec-title">{{ c.name }}</span>
            <span class="rec-meta mono-num"
              >{{ formatStart(c.startAt) }} · {{ formatDuration(c.durationMs) }}</span
            >
          </a>
        </li>
      </ul>

      <p v-else class="record-empty">
        {{
          loading
            ? '正在读取 Codeforces 记录...'
            : feedMode === 'contests'
              ? '暂无已公布的未来比赛'
              : '暂无相关记录'
        }}
      </p>
    </div>

    <!-- 底部多 OJ 入口栏 -->
    <div class="oj-bar">
      <a
        v-for="oj in ojPlatforms"
        :key="oj.url"
        :href="oj.url"
        target="_blank"
        rel="noopener noreferrer"
        class="oj-link card"
      >
        <div class="oj-link-top">
          <strong>{{ oj.name }}</strong>
          <span aria-hidden="true">↗</span>
        </div>
        <span>{{ oj.description }}</span>
      </a>
    </div>
  </div>
</template>
