// 拉取 Codeforces 数据并写入 public/data/cf.json，供前端静态读取。
// 由 GitHub Actions 定时运行；也可本地执行：node scripts/fetch-cf.mjs
// CF API 限频约 1 次 / 2 秒，因此串行请求并在失败时退避重试。
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const HANDLE = 'tfgkk'
const OUT = 'public/data/cf.json'
const GAP_MS = 2100
const UPCOMING_LIMIT = 10
const SUBMISSION_COUNT = 25

const VERDICTS = {
  OK: 'AC',
  WRONG_ANSWER: 'WA',
  TIME_LIMIT_EXCEEDED: 'TLE',
  MEMORY_LIMIT_EXCEEDED: 'MLE',
  RUNTIME_ERROR: 'RE',
  COMPILATION_ERROR: 'CE',
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function api(query, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(`https://codeforces.com/api/${query}`, {
        signal: AbortSignal.timeout(20000),
      })
      const json = await res.json()
      if (json.status !== 'OK') throw new Error(json.comment ?? `HTTP ${res.status}`)
      return json.result
    } catch (e) {
      if (i >= tries) throw e
      console.warn(`[retry ${i}] ${query}: ${e.message}`)
      await sleep(GAP_MS * 2 * i)
    } finally {
      await sleep(GAP_MS)
    }
  }
}

async function section(name, query, map, prev) {
  try {
    return map(await api(query))
  } catch (e) {
    console.warn(`[skip] ${name}: ${e.message}，沿用旧数据`)
    return prev
  }
}

const prev = await readFile(OUT, 'utf8')
  .then(JSON.parse)
  .catch(() => null)
const h = encodeURIComponent(HANDLE)

const user = await section(
  'user',
  `user.info?handles=${h}`,
  ([u]) => ({
    handle: u.handle ?? HANDLE,
    rating: u.rating ?? null,
    maxRating: u.maxRating ?? null,
    rank: u.rank ?? 'unrated',
    maxRank: u.maxRank ?? 'unrated',
  }),
  prev?.user
)
if (!user) {
  console.error('无法获取用户信息且无旧数据')
  process.exit(1)
}

const history = await section(
  'history',
  `user.rating?handle=${h}`,
  list =>
    list.map(r => ({
      contestId: r.contestId,
      contestName: r.contestName,
      rank: r.rank,
      oldRating: r.oldRating,
      newRating: r.newRating,
      delta: r.newRating - r.oldRating,
      updatedAt: r.ratingUpdateTimeSeconds * 1000,
    })),
  prev?.history ?? []
)

const submissions = await section(
  'submissions',
  `user.status?handle=${h}&from=1&count=${SUBMISSION_COUNT}`,
  list =>
    list.map(({ id, problem: p, verdict, creationTimeSeconds, contestId: cid }) => {
      const contestId = p.contestId ?? cid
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
    }),
  prev?.submissions ?? []
)

const upcoming = await section(
  'upcoming',
  'contest.list?gym=false',
  list =>
    list
      .filter(c => c.phase === 'BEFORE' && c.startTimeSeconds)
      .map(c => ({
        id: c.id,
        name: c.name,
        startAt: c.startTimeSeconds * 1000,
        durationMs: c.durationSeconds * 1000,
      }))
      .sort((a, b) => a.startAt - b.startAt)
      .slice(0, UPCOMING_LIMIT),
  prev?.upcoming ?? []
)

const data = { user, history, submissions, upcoming }
// 数据无变化时不改写文件，避免定时任务产生空提交
if (prev) {
  const old = { ...prev }
  delete old.generatedAt
  if (JSON.stringify(old) === JSON.stringify(data)) {
    console.log('CF 数据无变化')
    process.exit(0)
  }
}
await mkdir(dirname(OUT), { recursive: true })
await writeFile(OUT, JSON.stringify({ generatedAt: Date.now(), ...data }) + '\n')
console.log(
  `已写入 ${OUT}: rating=${user.rating}, ${history.length} 场, ${submissions.length} 交, ${upcoming.length} 场未来比赛`
)
