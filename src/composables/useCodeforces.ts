import { computed, onMounted, ref } from 'vue'
import { competitiveConfig } from '../data/siteConfig'

export interface CfUserInfo {
  handle: string
  rating: number | null
  maxRating: number | null
  rank: string
  maxRank: string
}
export interface CfRatingPoint {
  contestId: number
  contestName: string
  rank: number
  oldRating: number
  newRating: number
  delta: number
  updatedAt: number
}
export interface CfSubmissionItem {
  id: number
  contestId?: number
  problemIndex: string
  problemName: string
  problemRating?: number
  verdict: string
  verdictShort: string
  createdAt: number
  url: string
}
export interface CfUpcomingContest {
  id: number
  name: string
  startAt: number
  durationMs: number
}
interface CfCache {
  user: CfUserInfo
  history: CfRatingPoint[]
  submissions: CfSubmissionItem[]
  upcoming: CfUpcomingContest[]
  savedAt: number
}
type RawContest = {
  id: number
  name: string
  phase: string
  durationSeconds: number
  startTimeSeconds?: number
}
type RawRating = Omit<CfRatingPoint, 'delta' | 'updatedAt'> & { ratingUpdateTimeSeconds: number }
type RawSubmission = {
  id: number
  contestId?: number
  creationTimeSeconds: number
  verdict?: string
  problem: { contestId?: number; index: string; name: string; rating?: number }
}

const CACHE_KEY = 'tfgkk:cf-dashboard:v3'
/** 列表展示条数上限：标签计数与实际渲染条数保持一致 */
export const FEED_LIMIT = 10
const CACHE_TTL = 15 * 60 * 1000
const VERDICTS: Record<string, string> = {
  OK: 'AC',
  WRONG_ANSWER: 'WA',
  TIME_LIMIT_EXCEEDED: 'TLE',
  MEMORY_LIMIT_EXCEEDED: 'MLE',
  RUNTIME_ERROR: 'RE',
  COMPILATION_ERROR: 'CE',
}
const RANKS: Record<string, [string, string]> = {
  unrated: ['Unrated · 未定级', '#8a8696'],
  newbie: ['Newbie · 灰名', '#8a8696'],
  pupil: ['Pupil · 绿名', '#3ea66b'],
  specialist: ['Specialist · 青名', '#2ea3a8'],
  expert: ['Expert · 蓝名', '#4c7be8'],
  'candidate master': ['Candidate Master · 紫名', '#a855c9'],
  master: ['Master · 橙名', '#e08d3c'],
  'international master': ['Int. Master · 深橙', '#db772b'],
  grandmaster: ['Grandmaster · 红名', '#e05263'],
  'international grandmaster': ['Int. Grandmaster · 深红', '#d9384a'],
  'legendary grandmaster': ['Legendary GM · 黑红', '#b82538'],
}
/** CF 段位分界线，与 TIER_COLORS 一一对应（低于首个分界为灰名） */
export const TIERS = [1200, 1400, 1600, 1900, 2100, 2400]
const TIER_COLORS = ['#8a8696', '#3ea66b', '#2ea3a8', '#4c7be8', '#a855c9', '#e08d3c', '#e05263']

export const getRatingColor = (rating?: number | null) =>
  rating == null ? '#9c8aa5' : TIER_COLORS[TIERS.filter(t => rating >= t).length]!
export const signed = (n: number) => (n >= 0 ? `+${n}` : n)
export function fmtDate(ms: number) {
  const d = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function getRankMeta(rank?: string | null) {
  if (!rank) return { label: '暂无段位', color: '#9c8aa5' }
  const [label, color] = RANKS[rank.trim().toLowerCase()] ?? [rank, '#b876a2']
  return { label, color }
}

// 模块级单例：多个面板共享同一份数据，只自动拉取一次
const user = ref<CfUserInfo | null>(null)
const history = ref<CfRatingPoint[]>([])
const submissions = ref<CfSubmissionItem[]>([])
const upcoming = ref<CfUpcomingContest[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let hasFetchedOnce = false

function readCache(): CfCache | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as CfCache | null
    return c && typeof c === 'object' && c.user && Array.isArray(c.history)
      ? { ...c, submissions: c.submissions ?? [], upcoming: c.upcoming ?? [] }
      : null
  } catch {
    return null
  }
}

function applyData(c: CfCache) {
  user.value = c.user
  history.value = c.history
  submissions.value = c.submissions
  upcoming.value = c.upcoming
}

export function useCodeforces() {
  const handle = competitiveConfig.codeforcesHandle

  async function load(force: boolean) {
    if (loading.value) return
    const cached = readCache()
    if (cached && !force && Date.now() - cached.savedAt < CACHE_TTL) {
      applyData(cached)
      error.value = null
      return
    }
    if (cached && !user.value) applyData(cached)
    loading.value = true
    error.value = null

    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 8000)
    const api = async <T>(query: string): Promise<T> => {
      const res = await fetch(`https://codeforces.com/api/${query}`, { signal: controller.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as { status: string; result?: T }
      if (json.status !== 'OK' || json.result === undefined) throw new Error('CF API 返回异常')
      return json.result
    }

    try {
      const h = encodeURIComponent(handle)
      const [userRes, ratingRes, statusRes, contestRes] = await Promise.allSettled([
        api<Partial<CfUserInfo>[]>(`user.info?handles=${h}`),
        api<RawRating[]>(`user.rating?handle=${h}`),
        api<RawSubmission[]>(`user.status?handle=${h}&from=1&count=25`),
        api<RawContest[]>('contest.list?gym=false'),
      ])
      const raw = userRes.status === 'fulfilled' ? userRes.value[0] : undefined
      if (!raw) throw new Error('暂时无法连接至 Codeforces 服务器')

      const next: CfCache = {
        user: {
          handle: raw.handle ?? handle,
          rating: raw.rating ?? null,
          maxRating: raw.maxRating ?? null,
          rank: raw.rank ?? 'unrated',
          maxRank: raw.maxRank ?? 'unrated',
        },
        history:
          ratingRes.status === 'fulfilled'
            ? ratingRes.value.map(({ ratingUpdateTimeSeconds, ...r }) => ({
                ...r,
                delta: r.newRating - r.oldRating,
                updatedAt: ratingUpdateTimeSeconds * 1000,
              }))
            : (cached?.history ?? []),
        submissions:
          statusRes.status === 'fulfilled'
            ? statusRes.value.map(({ id, problem: p, verdict, creationTimeSeconds, ...sub }) => {
                const contestId = p.contestId ?? sub.contestId
                return {
                  id,
                  contestId,
                  problemIndex: p.index,
                  problemName: p.name,
                  problemRating: p.rating,
                  verdict: verdict ?? 'UNKNOWN',
                  verdictShort: VERDICTS[verdict ?? ''] ?? 'OTHER',
                  createdAt: creationTimeSeconds * 1000,
                  url: contestId
                    ? `https://codeforces.com/contest/${contestId}/problem/${p.index}`
                    : 'https://codeforces.com/problemset',
                }
              })
            : (cached?.submissions ?? []),
        upcoming:
          contestRes.status === 'fulfilled'
            ? contestRes.value
                .filter(c => c.phase === 'BEFORE' && c.startTimeSeconds)
                .map(c => ({
                  id: c.id,
                  name: c.name,
                  startAt: c.startTimeSeconds! * 1000,
                  durationMs: c.durationSeconds * 1000,
                }))
                .sort((a, b) => a.startAt - b.startAt)
            : (cached?.upcoming ?? []),
        savedAt: Date.now(),
      }
      applyData(next)
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(next))
      } catch {
        // 忽略本地存储写入失败
      }
    } catch {
      if (cached) applyData(cached)
      error.value = cached
        ? '实时同步受阻，当前展示最近一次缓存战绩'
        : 'Codeforces 接口暂时不可用，请稍后点击重试'
    } finally {
      window.clearTimeout(timer)
      loading.value = false
    }
  }

  onMounted(() => {
    if (hasFetchedOnce) return
    hasFetchedOnce = true
    void load(false)
  })

  return {
    handle,
    user,
    history,
    loading,
    error,
    rankMeta: computed(() => getRankMeta(user.value?.rank)),
    maxRankMeta: computed(() => getRankMeta(user.value?.maxRank)),
    upcomingContests: computed(() =>
      upcoming.value.filter(c => c.startAt > Date.now()).slice(0, FEED_LIMIT)
    ),
    recentSubmissions: computed(() => submissions.value.slice(0, FEED_LIMIT)),
    recentAcCount: computed(() => submissions.value.filter(s => s.verdictShort === 'AC').length),
    refresh: () => load(true),
  }
}
