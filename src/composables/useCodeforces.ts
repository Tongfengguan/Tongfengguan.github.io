import { computed, onMounted, ref } from 'vue'
import { competitiveConfig } from '../data/siteConfig'

export interface CfUserInfo {
  handle: string
  rating: number | null
  maxRating: number | null
  rank: string
  maxRank: string
  contribution: number
  friendOfCount: number
  titlePhoto?: string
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
  tags: string[]
  verdict: string
  verdictShort: 'AC' | 'WA' | 'TLE' | 'MLE' | 'RE' | 'CE' | 'OTHER'
  language: string
  createdAt: number
  url: string
}

interface CfCachedPayload {
  user: CfUserInfo
  history: CfRatingPoint[]
  submissions: CfSubmissionItem[]
  savedAt: number
}

interface CfApiUserRaw {
  handle?: string
  rating?: number
  maxRating?: number
  rank?: string
  maxRank?: string
  contribution?: number
  friendOfCount?: number
  titlePhoto?: string
}

interface CfApiRatingRaw {
  contestId: number
  contestName: string
  rank: number
  ratingUpdateTimeSeconds: number
  oldRating: number
  newRating: number
}

interface CfApiSubmissionRaw {
  id: number
  contestId?: number
  creationTimeSeconds: number
  programmingLanguage: string
  verdict?: string
  problem: {
    contestId?: number
    index: string
    name: string
    rating?: number
    tags?: string[]
  }
}

const CACHE_KEY = 'tfgkk:cf-dashboard:v2'
const CACHE_TTL = 15 * 60 * 1000

const user = ref<CfUserInfo | null>(null)
const history = ref<CfRatingPoint[]>([])
const submissions = ref<CfSubmissionItem[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const lastUpdated = ref<number | null>(null)
let hasFetchedOnce = false

const RANK_META: Record<string, { label: string; color: string }> = {
  unrated: { label: 'Unrated · 未定级', color: '#8a8696' },
  newbie: { label: 'Newbie · 灰名', color: '#8a8696' },
  pupil: { label: 'Pupil · 绿名', color: '#3ea66b' },
  specialist: { label: 'Specialist · 青名', color: '#2ea3a8' },
  expert: { label: 'Expert · 蓝名', color: '#4c7be8' },
  'candidate master': { label: 'Candidate Master · 紫名', color: '#a855c9' },
  master: { label: 'Master · 橙名', color: '#e08d3c' },
  'international master': { label: 'Int. Master · 深橙', color: '#db772b' },
  grandmaster: { label: 'Grandmaster · 红名', color: '#e05263' },
  'international grandmaster': { label: 'Int. Grandmaster · 深红', color: '#d9384a' },
  'legendary grandmaster': { label: 'Legendary GM · 黑红', color: '#b82538' },
}

export function getRankMeta(rank?: string | null) {
  if (!rank) return { label: '暂无段位', color: '#9c8aa5' }
  const normalized = rank.trim().toLowerCase()
  return (
    RANK_META[normalized] ?? {
      label: rank,
      color: '#b876a2',
    }
  )
}

export function getRatingColor(rating?: number | null) {
  if (rating == null) return '#9c8aa5'
  if (rating < 1200) return '#8a8696'
  if (rating < 1400) return '#3ea66b'
  if (rating < 1600) return '#2ea3a8'
  if (rating < 1900) return '#4c7be8'
  if (rating < 2100) return '#a855c9'
  if (rating < 2400) return '#e08d3c'
  return '#e05263'
}

function mapVerdict(verdict?: string): CfSubmissionItem['verdictShort'] {
  switch (verdict) {
    case 'OK':
      return 'AC'
    case 'WRONG_ANSWER':
      return 'WA'
    case 'TIME_LIMIT_EXCEEDED':
      return 'TLE'
    case 'MEMORY_LIMIT_EXCEEDED':
      return 'MLE'
    case 'RUNTIME_ERROR':
      return 'RE'
    case 'COMPILATION_ERROR':
      return 'CE'
    default:
      return 'OTHER'
  }
}

function readCache(): CfCachedPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CfCachedPayload
    if (!parsed || typeof parsed !== 'object' || !parsed.user || !Array.isArray(parsed.history)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeCache(payload: CfCachedPayload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // 忽略本地存储写入失败
  }
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = (await res.json()) as { status: string; result?: T; comment?: string }
  if (json.status !== 'OK' || json.result === undefined) {
    throw new Error(json.comment ?? 'CF API 返回异常')
  }
  return json.result
}

export function useCodeforces() {
  const handle = competitiveConfig.codeforcesHandle

  async function load(force = false) {
    if (loading.value) return

    const cached = readCache()
    if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL) {
      user.value = cached.user
      history.value = cached.history
      submissions.value = cached.submissions
      lastUpdated.value = cached.savedAt
      error.value = null
      return
    }

    if (cached && !user.value) {
      user.value = cached.user
      history.value = cached.history
      submissions.value = cached.submissions
      lastUpdated.value = cached.savedAt
    }

    loading.value = true
    error.value = null

    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 8000)

    try {
      const encoded = encodeURIComponent(handle)
      const [userRes, ratingRes, statusRes] = await Promise.allSettled([
        fetchJson<CfApiUserRaw[]>(
          `https://codeforces.com/api/user.info?handles=${encoded}`,
          controller.signal
        ),
        fetchJson<CfApiRatingRaw[]>(
          `https://codeforces.com/api/user.rating?handle=${encoded}`,
          controller.signal
        ),
        fetchJson<CfApiSubmissionRaw[]>(
          `https://codeforces.com/api/user.status?handle=${encoded}&from=1&count=25`,
          controller.signal
        ),
      ])

      if (userRes.status !== 'fulfilled' || !userRes.value[0]) {
        throw new Error('暂时无法连接至 Codeforces 服务器')
      }

      const rawUser = userRes.value[0]
      const nextUser: CfUserInfo = {
        handle: rawUser.handle ?? handle,
        rating: typeof rawUser.rating === 'number' ? rawUser.rating : null,
        maxRating: typeof rawUser.maxRating === 'number' ? rawUser.maxRating : null,
        rank: rawUser.rank ?? 'unrated',
        maxRank: rawUser.maxRank ?? 'unrated',
        contribution: rawUser.contribution ?? 0,
        friendOfCount: rawUser.friendOfCount ?? 0,
        titlePhoto: rawUser.titlePhoto,
      }

      const nextHistory: CfRatingPoint[] =
        ratingRes.status === 'fulfilled'
          ? ratingRes.value.map(item => ({
              contestId: item.contestId,
              contestName: item.contestName,
              rank: item.rank,
              oldRating: item.oldRating,
              newRating: item.newRating,
              delta: item.newRating - item.oldRating,
              updatedAt: item.ratingUpdateTimeSeconds * 1000,
            }))
          : (cached?.history ?? [])

      const nextSubmissions: CfSubmissionItem[] =
        statusRes.status === 'fulfilled'
          ? statusRes.value.map(sub => {
              const cId = sub.problem.contestId ?? sub.contestId
              const url = cId
                ? `https://codeforces.com/contest/${cId}/problem/${sub.problem.index}`
                : `https://codeforces.com/problemset`
              return {
                id: sub.id,
                contestId: cId,
                problemIndex: sub.problem.index,
                problemName: sub.problem.name,
                problemRating: sub.problem.rating,
                tags: sub.problem.tags?.slice(0, 3) ?? [],
                verdict: sub.verdict ?? 'UNKNOWN',
                verdictShort: mapVerdict(sub.verdict),
                language: sub.programmingLanguage,
                createdAt: sub.creationTimeSeconds * 1000,
                url,
              }
            })
          : (cached?.submissions ?? [])

      const now = Date.now()
      user.value = nextUser
      history.value = nextHistory
      submissions.value = nextSubmissions
      lastUpdated.value = now
      writeCache({
        user: nextUser,
        history: nextHistory,
        submissions: nextSubmissions,
        savedAt: now,
      })
    } catch {
      if (cached) {
        user.value = cached.user
        history.value = cached.history
        submissions.value = cached.submissions
        lastUpdated.value = cached.savedAt
        error.value = '实时同步受阻，当前展示最近一次缓存战绩'
      } else {
        error.value = 'Codeforces 接口暂时不可用，请稍后点击重试'
      }
    } finally {
      window.clearTimeout(timer)
      loading.value = false
    }
  }

  onMounted(() => {
    if (!hasFetchedOnce) {
      hasFetchedOnce = true
      void load(false)
    }
  })

  const rankMeta = computed(() => getRankMeta(user.value?.rank))
  const maxRankMeta = computed(() => getRankMeta(user.value?.maxRank))
  const recentContests = computed(() => [...history.value].reverse().slice(0, 6))
  const recentSubmissions = computed(() => submissions.value.slice(0, 12))
  const recentAcCount = computed(
    () => submissions.value.filter(item => item.verdictShort === 'AC').length
  )

  return {
    handle,
    user,
    history,
    submissions,
    recentContests,
    recentSubmissions,
    recentAcCount,
    rankMeta,
    maxRankMeta,
    loading,
    error,
    lastUpdated,
    refresh: () => load(true),
  }
}
