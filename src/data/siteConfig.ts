const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
const link = (title: string, url: string) => ({
  title,
  detail: host(url),
  subtitle: host(url),
  url,
})

/** 站点统一数据配置（修改个人资料、拟人立绘、OJ 链接、搜索与书签只需编辑此文件） */
export const siteProfile = {
  name: 'TFGKK',
  handle: '@tfgkk',
  ghostAvatar: 'avatar.webp',
  personaAvatar: 'persona-avatar.webp',
  bio: '这个人很懒什么都没有留下喵',
  tags: ['XCPC / 算法竞赛', '全栈开发', 'ACGN'],
  poses: [
    [
      'sheet',
      '设定',
      'POSE_01_SHEET.WEBP',
      'pose-idle.webp',
      1600,
      900,
      'SHEET · 白幽灵少女三视图',
      8,
    ],
    [
      'relax',
      '茶歇',
      'POSE_02_RELAX.WEBP',
      'pose-coding.webp',
      1440,
      1080,
      'RELAX · 吃糖摸鱼休息中',
      9,
    ],
    [
      'night',
      '夜码',
      'POSE_03_NIGHT.WEBP',
      'pose-night.webp',
      1600,
      900,
      'NIGHT · 星夜敲码补题中',
      7,
    ],
  ].map(([id, label, windowTitle, image, width, height, statusText, moodSegments]) => ({
    id: id as string,
    label: label as string,
    windowTitle: windowTitle as string,
    image: image as string,
    width: width as number,
    height: height as number,
    statusText: statusText as string,
    moodSegments: moodSegments as number,
  })),
  specs: [
    { label: '定位', value: 'ACMer / Web 开发者' },
    { label: '语言', value: 'C++ · Python · TypeScript · Java' },
    { label: '常驻', value: 'Codeforces / GitHub' },
    { label: '状态', value: '随缘补题与安静摸鱼' },
  ],
  socials: [
    {
      title: 'GitHub',
      subtitle: 'github.com/tongfengguan',
      url: 'https://github.com/tongfengguan',
      icon: 'github',
    },
    {
      title: 'Codeforces',
      subtitle: 'codeforces.com / tfgkk',
      url: 'https://codeforces.com/profile/tfgkk',
      icon: 'codeforces',
    },
    {
      title: 'Email',
      subtitle: '1316187067@qq.com',
      url: 'mailto:1316187067@qq.com',
      icon: 'mail',
    },
  ],
}

// 比赛全称 | 简称 | 队名 | 奖项 | 日期 | 城市 | 排名 | 完整排名说明(省略则默认"总榜名次 "+排名)
const xcpcRecords = `
第 12 届 CCPC 中国大学生程序设计竞赛厦门站 | 第 12 届 CCPC 厦门站 | 构造题毁了我的GM梦 | 铜牌 | 2026-11-22 | 厦门 | 176 / 300 | 正式排名 176 / 300 · 总榜名次 191 / 326
第 51 届 ICPC 国际大学生程序设计竞赛亚洲区域赛南京站 | 第 51 届 ICPC 南京站 | 构造题毁了我的GM梦 | 铜牌 | 2026-11-08 | 南京 | 116 / 332 | 正式排名 116 / 332 · 总榜名次 150 / 374
2026 CCPC 全国邀请赛（福州） | 2026 CCPC 福州邀请赛 | 请支持通风管看看喵qwq | 打铁 | 2026-05-30 | 福州 | 305
2026 CCPC 全国邀请赛（南昌） | 2026 CCPC 南昌邀请赛 | 收手吧，玩Galgame是没有未来的 | 打铁 | 2026-05-24 | 南昌 | 302
2026 ICPC 全国邀请赛（南昌） | 2026 ICPC 南昌邀请赛 | 收手吧，玩Galgame是没有未来的 | 打铁 | 2026-05-17 | 南昌 | 266
第 11 届 CCPC 中国大学生程序设计竞赛郑州站 | 第 11 届 CCPC 郑州站 | 灰名蒟蒻最后一舞 | 打铁 | 2025-11-23 | 郑州 | 251 / 260 | 正式排名 251 / 260 · 总榜名次 306
第 11 届 CCPC 中国大学生程序设计竞赛济南站 | 第 11 届 CCPC 济南站 | Yuanzhe后援会 | 打铁 | 2025-11-16 | 济南 | 291 / 320 | 打星参赛 · 总榜名次 291 / 320
第 50 届 ICPC 国际大学生程序设计竞赛亚洲区域赛武汉站 | 第 50 届 ICPC 武汉站 | 灰名勇闯区域赛被创 | 打铁 | 2025-11-02 | 武汉 | 513 / 520 | 打星参赛 · 总榜名次 519
2025 CCPC 全国邀请赛（福建） | 2025 CCPC 福建邀请赛 | 我都交了，就让我AC吧 | 打铁 | 2025-06-21 | 福建 | 261
`
  .trim()
  .split('\n')
  .map(row => {
    const [contest, shortTitle, team, badge, date, city, rankText, allRankText] = row.split(' | ')
    return {
      contest: contest!,
      shortTitle: shortTitle!,
      team: team!,
      badge: badge as '铜牌' | '打铁',
      isMedal: badge === '铜牌',
      date: date!,
      city: city!,
      rankText: rankText!,
      allRankText: allRankText ?? `总榜名次 ${rankText}`,
    }
  })

export const competitiveConfig = {
  codeforcesHandle: 'tfgkk',
  xcpcRecords,
  ojPlatforms: [
    {
      name: 'Codeforces',
      description: '线上赛与 Rating 记录',
      url: 'https://codeforces.com/profile/tfgkk',
    },
    { name: 'AtCoder', description: 'ABC / ARC 思维题练习', url: 'https://atcoder.jp/' },
    { name: '牛客竞赛', description: '多校训练与周赛题库', url: 'https://ac.nowcoder.com/' },
    { name: '洛谷 Luogu', description: '中文算法题单与专题', url: 'https://www.luogu.com.cn/' },
  ],
}

export const searchEngines = [
  {
    id: 'google',
    name: 'Google',
    placeholder: '使用 Google 搜索...',
    searchUrl: 'https://www.google.com/search?q=',
  },
  {
    id: 'bing',
    name: '必应',
    placeholder: '使用必应搜索...',
    searchUrl: 'https://www.bing.com/search?q=',
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    placeholder: '在 B 站搜索视频与番剧...',
    searchUrl: 'https://search.bilibili.com/all?keyword=',
  },
  {
    id: 'github',
    name: 'GitHub',
    placeholder: '在 GitHub 搜索仓库与代码...',
    searchUrl: 'https://github.com/search?q=',
  },
  {
    id: 'oiwiki',
    name: 'OI Wiki',
    placeholder: '在 OI Wiki 检索算法条目...',
    searchUrl: 'https://oi-wiki.org/?q=',
  },
]

export const bookmarkGroups = [
  {
    title: '常用 AI',
    items: [
      link('Claude', 'https://claude.ai/'),
      link('Gemini', 'https://gemini.google.com/'),
      link('ChatGPT', 'https://chatgpt.com/'),
      link('DeepSeek', 'https://chat.deepseek.com/'),
    ],
  },
  {
    title: '算法与 OJ',
    items: [
      link('Codeforces', 'https://codeforces.com/'),
      link('AtCoder', 'https://atcoder.jp/'),
      link('牛客竞赛', 'https://ac.nowcoder.com/'),
      link('洛谷', 'https://www.luogu.com.cn/'),
      link('OI Wiki', 'https://oi-wiki.org/'),
      link('QOJ', 'https://qoj.ac/'),
    ],
  },
  {
    title: '开发参考',
    items: [
      link('GitHub', 'https://github.com/tongfengguan'),
      link('CppReference', 'https://zh.cppreference.com/'),
      link('Vue 文档', 'https://cn.vuejs.org/'),
      link('MDN', 'https://developer.mozilla.org/zh-CN/'),
    ],
  },
  {
    title: '日常摸鱼',
    items: [
      link('哔哩哔哩', 'https://www.bilibili.com/'),
      link('知乎', 'https://www.zhihu.com/'),
      link('Bangumi', 'https://bgm.tv/'),
      link('萌娘百科', 'https://zh.moegirl.org.cn/'),
      link('Pixiv', 'https://www.pixiv.net/'),
    ],
  },
]

export const friendLinks = [
  link('AWESOME XCPC - 算法竞赛资源导航', 'https://www.xcpc.link/'),
  link('ACMer.info', 'https://acmer.info/'),
  link('RankLand', 'https://rl.algoux.cn/'),
  link('俊杰Charles', 'https://junjiecharles.github.io/blog/index.html'),
]
