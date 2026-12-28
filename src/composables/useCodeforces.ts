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
/** 由 scripts/fetch-cf.mjs 在 CI 中每小时生成 */
interface CfData {
  generatedAt: number
  user: CfUserInfo
  history: CfRatingPoint[]
  submissions: CfSubmissionItem[]
  upcoming: CfUpcomingContest[]
}

const DATA_URL = `${import.meta.env.BASE_URL}data/cf.json`
/** 列表展示条数上限：标签计数与实际渲染条数保持一致 */
export const FEED_LIMIT = 10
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
const data = ref<CfData | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
let hasFetchedOnce = false

async function load() {
  if (loading.value) return
  loading.value = true
  error.value = null
  try {
    // no-cache：走浏览器 HTTP 缓存但每次向服务器校验，保证拿到最新同步结果
    const res = await fetch(DATA_URL, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = (await res.json()) as CfData
    if (!json?.user) throw new Error('数据格式异常')
    data.value = json
  } catch {
    error.value = 'Codeforces 数据读取失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

export function useCodeforces() {
  onMounted(() => {
    if (hasFetchedOnce) return
    hasFetchedOnce = true
    void load()
  })

  const user = computed(() => data.value?.user ?? null)
  const history = computed(() => data.value?.history ?? [])
  const submissions = computed(() => data.value?.submissions ?? [])

  return {
    handle: competitiveConfig.codeforcesHandle,
    user,
    history,
    loading,
    error,
    rankMeta: computed(() => getRankMeta(user.value?.rank)),
    maxRankMeta: computed(() => getRankMeta(user.value?.maxRank)),
    upcomingContests: computed(() =>
      (data.value?.upcoming ?? []).filter(c => c.startAt > Date.now()).slice(0, FEED_LIMIT)
    ),
    recentSubmissions: computed(() => submissions.value.slice(0, FEED_LIMIT)),
    recentAcCount: computed(() => submissions.value.filter(s => s.verdictShort === 'AC').length),
    retry: load,
  }
}
