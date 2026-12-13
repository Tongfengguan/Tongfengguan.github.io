<script setup lang="ts">
import { ref } from 'vue'
import PixelSprites from './PixelSprites.vue'
import RatingChart from './RatingChart.vue'
import { competitiveConfig } from '../data/siteConfig'
import { getRatingColor, useCodeforces } from '../composables/useCodeforces'

const {
  handle,
  user,
  history,
  recentContests,
  recentSubmissions,
  recentAcCount,
  rankMeta,
  maxRankMeta,
  loading,
  error,
  refresh,
} = useCodeforces()

const feedMode = ref<'xcpc' | 'submissions' | 'contests'>('xcpc')

function formatDate(ms: number) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

function formatRelative(ms: number) {
  const sec = Math.max(0, Math.floor((Date.now() - ms) / 1000))
  if (sec < 60) return '刚刚'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} 分钟前`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} 小时前`
  const day = Math.floor(hr / 24)
  if (day < 30) return `${day} 天前`
  return formatDate(ms)
}
</script>

<template>
  <div class="cf-pane">
    <!-- 顶部账号工具栏 -->
    <div class="cf-toolbar">
      <div class="cf-who">
        <span class="pixel-font cf-tag">CF_HANDLE</span>
        <strong class="mono-num">{{ user?.handle ?? handle }}</strong>
        <span class="cf-rank-label" :style="{ color: rankMeta.color }">
          {{ rankMeta.label }}
        </span>
      </div>

      <div class="cf-btns">
        <button type="button" class="retro-btn" :disabled="loading" @click="refresh">
          {{ loading ? '同步中...' : '刷新' }}
        </button>
        <a
          class="retro-btn is-solid"
          :href="`https://codeforces.com/profile/${handle}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          CF 主页 ↗
        </a>
      </div>
    </div>

    <p v-if="error" class="cf-notice" role="status">{{ error }}</p>

    <!-- 一体式四格计分牌（无独立卡片堆砌） -->
    <div class="scoreboard">
      <div class="score-cell">
        <span>当前 Rating</span>
        <strong class="mono-num" :style="{ color: getRatingColor(user?.rating) }">
          {{ user?.rating ?? '—' }}
        </strong>
      </div>
      <div class="score-cell">
        <span>历史最高</span>
        <strong
          class="mono-num"
          :title="maxRankMeta.label"
          :style="{ color: getRatingColor(user?.maxRating) }"
        >
          {{ user?.maxRating ?? '—' }}
        </strong>
      </div>
      <div class="score-cell">
        <span>正式赛场次</span>
        <strong class="mono-num">{{ history.length }}</strong>
      </div>
      <div class="score-cell">
        <span>近25交AC</span>
        <strong class="mono-num is-mint">{{ recentAcCount }}</strong>
      </div>
    </div>

    <!-- Rating 折线图 -->
    <RatingChart :points="history" />

    <!-- 线下区域赛 / 近期提交 / 近期比赛切换列表 -->
    <div class="feed-block">
      <div class="feed-tabs">
        <button
          type="button"
          :class="{ 'is-active': feedMode === 'xcpc' }"
          @click="feedMode = 'xcpc'"
        >
          参赛经历 ({{ competitiveConfig.xcpcRecords.length }})
        </button>
        <button
          type="button"
          :class="{ 'is-active': feedMode === 'submissions' }"
          @click="feedMode = 'submissions'"
        >
          近期刷题动态 ({{ recentSubmissions.length }})
        </button>
        <button
          type="button"
          :class="{ 'is-active': feedMode === 'contests' }"
          @click="feedMode = 'contests'"
        >
          近期 CF 比赛 ({{ recentContests.length }})
        </button>
      </div>

      <ul v-if="feedMode === 'xcpc'" class="record-list">
        <li
          v-for="item in competitiveConfig.xcpcRecords"
          :key="item.id"
          class="record-row is-xcpc"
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

      <ul v-else-if="feedMode === 'submissions' && recentSubmissions.length" class="record-list">
        <li v-for="sub in recentSubmissions.slice(0, 5)" :key="sub.id">
          <a :href="sub.url" target="_blank" rel="noopener noreferrer" class="record-row">
            <span class="verdict mono-num" :class="`v-${sub.verdictShort.toLowerCase()}`">
              {{ sub.verdictShort === 'OTHER' ? sub.verdict.slice(0, 4) : sub.verdictShort }}
            </span>
            <span class="rec-title">
              <em class="mono-num">{{ sub.contestId ?? '' }}{{ sub.problemIndex }}</em>
              {{ sub.problemName }}
            </span>
            <span class="rec-meta mono-num">
              <template v-if="sub.problemRating">*{{ sub.problemRating }} · </template>
              {{ formatRelative(sub.createdAt) }}
            </span>
          </a>
        </li>
      </ul>

      <ul v-else-if="feedMode === 'contests' && recentContests.length" class="record-list">
        <li v-for="c in recentContests.slice(0, 5)" :key="c.contestId">
          <a
            :href="`https://codeforces.com/contest/${c.contestId}`"
            target="_blank"
            rel="noopener noreferrer"
            class="record-row"
          >
            <span class="verdict mono-num" :class="c.delta >= 0 ? 'v-ac' : 'v-wa'">
              {{ c.delta >= 0 ? `+${c.delta}` : c.delta }}
            </span>
            <span class="rec-title">{{ c.contestName }}</span>
            <span class="rec-meta mono-num">
              #{{ c.rank }} ·
              <strong :style="{ color: getRatingColor(c.newRating) }">{{ c.newRating }}</strong>
            </span>
          </a>
        </li>
      </ul>

      <p v-else class="record-empty">
        {{ loading ? '正在读取 Codeforces 记录...' : '暂无相关记录' }}
      </p>
    </div>

    <!-- 底部紧凑多 OJ 入口栏 -->
    <div class="oj-bar">
      <a
        v-for="oj in competitiveConfig.ojPlatforms"
        :key="oj.id"
        :href="oj.url"
        target="_blank"
        rel="noopener noreferrer"
        class="oj-link"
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

<style scoped>
.cf-pane {
  display: flex;
  flex-direction: column;
  gap: 0.78rem;
  animation: pane-in 200ms ease both;
}

.cf-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.cf-who {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.55rem;
}

.cf-tag {
  padding: 1px 6px;
  border-radius: 2px;
  background: var(--blue-soft);
  color: var(--blue-deep);
  font-size: 0.7rem;
}

.cf-who strong {
  font-size: 1.15rem;
}

.cf-rank-label {
  font-size: 0.8rem;
  font-weight: 600;
}

.cf-btns {
  display: flex;
  gap: 0.45rem;
}

.retro-btn {
  padding: 0.28rem 0.72rem;
  border: 1.5px solid var(--win-border);
  border-radius: 3px;
  background: var(--win-sub);
  font-size: 0.78rem;
  transition: background-color 140ms ease;
}

.retro-btn:hover:not(:disabled) {
  background: var(--blue-soft);
}

.retro-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.retro-btn.is-solid {
  background: var(--blue);
  border-color: var(--blue);
  color: #ffffff;
}

.retro-btn.is-solid:hover {
  background: var(--blue-deep);
}

.cf-notice {
  padding: 0.4rem 0.7rem;
  border: 1px solid var(--cherry-border);
  border-radius: 3px;
  background: var(--cherry-soft);
  color: var(--cherry);
  font-size: 0.78rem;
}

.scoreboard {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1.5px solid var(--win-border);
  border-radius: 4px;
  background: var(--win-sub);
}

.score-cell {
  padding: 0.6rem 0.75rem;
  border-right: 1px solid var(--line);
}

.score-cell:last-child {
  border-right: 0;
}

.score-cell span {
  display: block;
  font-size: 0.72rem;
  color: var(--muted);
}

.score-cell strong {
  display: block;
  margin-top: 0.12rem;
  font-size: 1.28rem;
  font-weight: 700;
}

.score-cell strong.is-mint {
  color: var(--mint);
}

.feed-tabs {
  display: flex;
  gap: 1rem;
  border-bottom: 1.5px solid var(--win-border);
  margin-bottom: 0.35rem;
}

.feed-tabs button {
  padding: 0.35rem 0.1rem 0.45rem;
  border-bottom: 2px solid transparent;
  margin-bottom: -1.5px;
  font-size: 0.82rem;
  color: var(--muted);
}

.feed-tabs button:hover {
  color: var(--ink);
}

.feed-tabs button.is-active {
  color: var(--ink);
  font-weight: 600;
  border-bottom-color: var(--cherry);
}

.record-list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.record-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.48rem 0.35rem;
  border-bottom: 1px dashed var(--line);
  font-size: 0.83rem;
  transition: background-color 120ms ease;
}

.record-row:hover {
  background: var(--win-hover);
}

.verdict {
  min-width: 44px;
  padding: 1px 5px;
  border-radius: 2px;
  text-align: center;
  font-size: 0.71rem;
  font-weight: 600;
  background: var(--blue-soft);
  color: var(--blue-deep);
}

.v-ac {
  background: var(--mint-soft);
  color: var(--mint);
}

.v-wa,
.v-re,
.v-ce {
  background: var(--cherry-soft);
  color: var(--cherry);
}

.v-bronze {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 58px;
  border: 1px solid var(--bronze-border);
  background: var(--bronze-soft);
  color: var(--bronze);
}

.v-star {
  min-width: 58px;
  background: var(--win-sub);
  border: 1px solid var(--win-border-light);
  color: var(--ink-soft);
}

.team-pill {
  color: var(--ink-soft);
  font-size: 0.79rem;
}

.rec-title {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rec-title em {
  font-style: normal;
  color: var(--blue-deep);
  margin-right: 0.35rem;
}

.rec-meta {
  flex-shrink: 0;
  font-size: 0.74rem;
  color: var(--muted);
}

.record-empty {
  padding: 1.5rem 0;
  text-align: center;
  font-size: 0.82rem;
  color: var(--muted);
}

.oj-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
  padding-top: 0.2rem;
}

.oj-link {
  padding: 0.55rem 0.7rem;
  border: 1.5px solid var(--win-border-light);
  border-radius: 4px;
  background: var(--win-sub);
  transition:
    border-color 140ms ease,
    background-color 140ms ease;
}

.oj-link:hover {
  border-color: var(--win-border);
  background: var(--win-hover);
}

.oj-link-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.83rem;
}

.oj-link-top span {
  color: var(--muted);
  font-size: 0.76rem;
}

.oj-link:hover .oj-link-top span {
  color: var(--cherry);
}

.oj-link > span {
  display: block;
  margin-top: 0.14rem;
  font-size: 0.71rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 680px) {
  .scoreboard,
  .oj-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .score-cell:nth-child(2) {
    border-right: 0;
  }

  .score-cell:nth-child(1),
  .score-cell:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
}
</style>
