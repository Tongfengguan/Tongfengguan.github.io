<script setup lang="ts">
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

function formatShortDate(ms: number) {
  const date = new Date(ms)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

function formatRelativeTime(ms: number) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000))
  if (diffSec < 60) return '刚刚'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} 分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} 小时前`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 30) return `${diffDay} 天前`
  return formatShortDate(ms)
}
</script>

<template>
  <section class="competitive-tab" aria-labelledby="cf-heading">
    <!-- 顶部 Codeforces 核心战绩横幅 -->
    <article class="glass-panel summary-panel">
      <div class="summary-top">
        <div class="handle-group">
          <span class="chapter-eyebrow">✦ Chapter 02 · 算法竞赛战绩</span>
          <div class="handle-line">
            <h1 id="cf-heading" class="mono-num">{{ user?.handle ?? handle }}</h1>
            <span
              class="rank-chip"
              :style="{
                color: rankMeta.color,
                borderColor: `${rankMeta.color}44`,
                backgroundColor: `${rankMeta.color}16`,
              }"
            >
              {{ rankMeta.label }}
            </span>
          </div>
        </div>

        <div class="summary-actions">
          <button type="button" class="action-btn" :disabled="loading" @click="refresh">
            {{ loading ? '同步中...' : '↻ 刷新战绩' }}
          </button>
          <a
            class="action-btn is-primary"
            :href="`https://codeforces.com/profile/${handle}`"
            target="_blank"
            rel="noopener noreferrer"
          >
            CF 主页 ↗
          </a>
        </div>
      </div>

      <p v-if="error" class="sync-notice" role="status">{{ error }}</p>

      <div class="metrics-grid">
        <div class="metric-card">
          <span class="metric-label">当前 Rating</span>
          <strong class="metric-value mono-num" :style="{ color: getRatingColor(user?.rating) }">
            {{ user?.rating ?? '—' }}
          </strong>
          <small>{{ rankMeta.label }}</small>
        </div>

        <div class="metric-card">
          <span class="metric-label">历史最高</span>
          <strong class="metric-value mono-num" :style="{ color: getRatingColor(user?.maxRating) }">
            {{ user?.maxRating ?? '—' }}
          </strong>
          <small>{{ maxRankMeta.label }}</small>
        </div>

        <div class="metric-card">
          <span class="metric-label">正式赛场次</span>
          <strong class="metric-value mono-num">{{ history.length }}</strong>
          <small>Codeforces 计分赛</small>
        </div>

        <div class="metric-card">
          <span class="metric-label">近期通过</span>
          <strong class="metric-value mono-num is-mint">{{ recentAcCount }}</strong>
          <small>最近 25 次提交内 AC</small>
        </div>
      </div>
    </article>

    <!-- Rating 历史折线图 -->
    <article class="glass-panel chart-panel">
      <RatingChart :points="history" />
    </article>

    <!-- 近期比赛记录 & 近期刷题提交 -->
    <div class="activity-grid">
      <article class="glass-panel feed-panel" aria-labelledby="recent-contests-title">
        <div class="panel-head">
          <h2 id="recent-contests-title"><span>❖</span> 近期比赛涨跌</h2>
          <span class="panel-count mono-num">最近 {{ recentContests.length }} 场</span>
        </div>

        <ul v-if="recentContests.length" class="contest-list">
          <li v-for="contest in recentContests" :key="contest.contestId" class="contest-row">
            <a
              :href="`https://codeforces.com/contest/${contest.contestId}`"
              target="_blank"
              rel="noopener noreferrer"
              class="contest-link"
            >
              <div class="contest-main">
                <strong>{{ contest.contestName }}</strong>
                <span class="mono-num">
                  {{ formatShortDate(contest.updatedAt) }} · 排名 #{{ contest.rank }}
                </span>
              </div>

              <div class="contest-score mono-num">
                <span class="delta-badge" :class="contest.delta >= 0 ? 'is-up' : 'is-down'">
                  {{ contest.delta >= 0 ? `+${contest.delta}` : contest.delta }}
                </span>
                <strong :style="{ color: getRatingColor(contest.newRating) }">
                  {{ contest.newRating }}
                </strong>
              </div>
            </a>
          </li>
        </ul>
        <p v-else class="empty-hint">
          {{ loading ? '正在读取比赛记录...' : '暂无近期比赛记录' }}
        </p>
      </article>

      <article class="glass-panel feed-panel" aria-labelledby="recent-subs-title">
        <div class="panel-head">
          <h2 id="recent-subs-title"><span>✧</span> 近期刷题动态</h2>
          <span class="panel-count mono-num">最新提交</span>
        </div>

        <ul v-if="recentSubmissions.length" class="submission-list">
          <li v-for="sub in recentSubmissions" :key="sub.id" class="submission-row">
            <a :href="sub.url" target="_blank" rel="noopener noreferrer" class="submission-link">
              <span
                class="verdict-pill mono-num"
                :class="`verdict-${sub.verdictShort.toLowerCase()}`"
              >
                {{ sub.verdictShort === 'OTHER' ? sub.verdict.slice(0, 4) : sub.verdictShort }}
              </span>

              <div class="submission-main">
                <strong>
                  <span class="prob-code mono-num">
                    {{ sub.contestId ?? '' }}{{ sub.problemIndex }}
                  </span>
                  {{ sub.problemName }}
                </strong>
                <span class="submission-sub">
                  <template v-if="sub.problemRating">*{{ sub.problemRating }} · </template>
                  {{ sub.language }} · {{ formatRelativeTime(sub.createdAt) }}
                </span>
              </div>

              <span class="row-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
        <p v-else class="empty-hint">
          {{ loading ? '正在读取提交记录...' : '暂无近期提交动态' }}
        </p>
      </article>
    </div>

    <!-- 各大 OJ 平台传送门名片 -->
    <article class="glass-panel oj-panel" aria-labelledby="oj-matrix-title">
      <div class="panel-head">
        <h2 id="oj-matrix-title"><span>✦</span> 算法竞赛平台名片</h2>
        <span class="panel-count">OJ Portals</span>
      </div>

      <div class="oj-grid">
        <a
          v-for="oj in competitiveConfig.ojPlatforms"
          :key="oj.id"
          :href="oj.url"
          target="_blank"
          rel="noopener noreferrer"
          class="oj-card"
        >
          <div class="oj-top">
            <span
              class="oj-badge mono-num"
              :style="{
                backgroundColor: `${oj.accent}1f`,
                color: oj.accent,
                borderColor: `${oj.accent}42`,
              }"
            >
              {{ oj.badge }}
            </span>
            <span class="oj-arrow" aria-hidden="true">↗</span>
          </div>
          <strong>{{ oj.name }}</strong>
          <span class="oj-handle mono-num">{{ oj.handle }}</span>
          <p>{{ oj.description }}</p>
        </a>
      </div>
    </article>
  </section>
</template>

<style scoped>
.competitive-tab {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
  animation: panel-enter 320ms var(--ease-out) both;
}

.summary-panel,
.chart-panel,
.feed-panel,
.oj-panel {
  padding: 1.55rem 1.7rem;
}

.summary-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.chapter-eyebrow {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--rose);
  letter-spacing: 0.04em;
}

.handle-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.25rem;
}

.handle-line h1 {
  font-size: clamp(1.7rem, 3vw, 2.2rem);
  font-weight: 700;
}

.rank-chip {
  padding: 0.24rem 0.75rem;
  border-radius: var(--radius-pill);
  border: 1px solid;
  font-size: 0.78rem;
  font-weight: 600;
}

.summary-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 0.45rem 0.95rem;
  border-radius: var(--radius-pill);
  background: var(--glass-strong);
  border: 1px solid var(--border);
  font-size: 0.8rem;
  font-weight: 500;
  transition:
    transform 160ms var(--ease-out),
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);
}

.action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.action-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.action-btn.is-primary {
  background: var(--nameplate-bg);
  color: var(--nameplate-ink);
  border-color: transparent;
}

.sync-notice {
  margin-top: 0.9rem;
  padding: 0.55rem 0.85rem;
  border-radius: var(--radius-md);
  background: var(--rose-soft);
  color: var(--rose);
  font-size: 0.8rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1.35rem;
}

.metric-card {
  padding: 0.95rem 1.05rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
}

.metric-label {
  display: block;
  font-size: 0.75rem;
  color: var(--muted);
}

.metric-value {
  display: block;
  font-size: 1.65rem;
  font-weight: 700;
  line-height: 1.25;
  margin-top: 0.2rem;
}

.metric-value.is-mint {
  color: var(--mint);
}

.metric-card small {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.73rem;
  color: var(--muted);
}

.activity-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.35rem;
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.panel-head h2 {
  font-size: 1.05rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.panel-head h2 span {
  color: var(--rose);
}

.panel-count {
  font-size: 0.74rem;
  color: var(--muted);
}

.contest-list,
.submission-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  max-height: 390px;
  overflow-y: auto;
  padding-right: 2px;
}

.contest-link,
.submission-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.72rem 0.9rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  transition:
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);
}

.contest-link:hover,
.submission-link:hover {
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.contest-main {
  min-width: 0;
  flex: 1;
}

.contest-main strong {
  display: block;
  font-size: 0.86rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contest-main span {
  display: block;
  margin-top: 0.18rem;
  font-size: 0.73rem;
  color: var(--muted);
}

.contest-score {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-shrink: 0;
  font-size: 0.88rem;
}

.delta-badge {
  padding: 0.12rem 0.48rem;
  border-radius: var(--radius-pill);
  font-size: 0.73rem;
  font-weight: 600;
}

.delta-badge.is-up {
  background: var(--mint-soft);
  color: var(--mint);
}

.delta-badge.is-down {
  background: var(--rose-soft);
  color: var(--danger);
}

.verdict-pill {
  flex-shrink: 0;
  min-width: 44px;
  padding: 0.18rem 0.45rem;
  border-radius: 8px;
  text-align: center;
  font-size: 0.72rem;
  font-weight: 600;
  background: var(--lavender-soft);
  color: var(--lavender);
}

.verdict-ac {
  background: var(--mint-soft);
  color: var(--mint);
}

.verdict-wa,
.verdict-re,
.verdict-ce {
  background: var(--rose-soft);
  color: var(--danger);
}

.verdict-tle,
.verdict-mle {
  background: var(--lavender-soft);
  color: var(--lavender);
}

.submission-main {
  flex: 1;
  min-width: 0;
}

.submission-main strong {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.prob-code {
  color: var(--rose);
  margin-right: 0.3rem;
}

.submission-sub {
  display: block;
  margin-top: 0.16rem;
  font-size: 0.72rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-arrow {
  color: var(--muted);
  font-size: 0.82rem;
  flex-shrink: 0;
}

.empty-hint {
  min-height: 150px;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 0.85rem;
}

.oj-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
}

.oj-card {
  padding: 1rem 1.05rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  transition:
    transform 180ms var(--ease-out),
    border-color 180ms var(--ease-out),
    background-color 180ms var(--ease-out);
}

.oj-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.oj-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.oj-badge {
  padding: 0.18rem 0.55rem;
  border-radius: 9px;
  border: 1px solid;
  font-size: 0.75rem;
  font-weight: 600;
}

.oj-arrow {
  color: var(--muted);
  font-size: 0.88rem;
}

.oj-card strong {
  font-size: 0.95rem;
  font-weight: 600;
}

.oj-handle {
  font-size: 0.74rem;
  color: var(--rose);
}

.oj-card p {
  font-size: 0.77rem;
  color: var(--muted);
  line-height: 1.55;
  margin-top: 0.15rem;
}

@media (max-width: 920px) {
  .metrics-grid,
  .oj-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .activity-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .summary-panel,
  .chart-panel,
  .feed-panel,
  .oj-panel {
    padding: 1.25rem 1.2rem;
  }

  .oj-grid {
    grid-template-columns: 1fr;
  }
}
</style>
