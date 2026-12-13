export interface SocialLink {
  title: string
  subtitle: string
  url: string
  icon: 'github' | 'codeforces' | 'mail'
}

export interface ProfileSpec {
  label: string
  value: string
}

export interface PersonaPose {
  id: 'sheet' | 'relax' | 'night'
  label: string
  windowTitle: string
  image: string
  width: number
  height: number
  statusText: string
  moodSegments: number
}

export interface OjPlatform {
  id: string
  name: string
  handle: string
  description: string
  url: string
}

export interface SearchEngine {
  id: string
  name: string
  placeholder: string
  searchUrl: string
}

export interface BookmarkItem {
  title: string
  detail: string
  url: string
}

export interface BookmarkGroup {
  title: string
  items: BookmarkItem[]
}

/**
 * 站点统一数据配置（修改个人资料、拟人立绘、OJ 链接、搜索与书签只需编辑此文件）
 */
export const siteProfile = {
  name: 'TFGKK',
  handle: '@tfgkk',
  ghostAvatar: 'avatar.webp',
  personaAvatar: 'persona-avatar.webp',
  bio: '这个人很懒什么都没有留下喵',
  tags: ['XCPC / 算法竞赛', '全栈开发', 'ACGN'],
  poses: [
    {
      id: 'sheet',
      label: '设定',
      windowTitle: 'POSE_01_SHEET.WEBP',
      image: 'pose-idle.webp',
      width: 1600,
      height: 900,
      statusText: 'SHEET · 白幽灵少女三视图',
      moodSegments: 8,
    },
    {
      id: 'relax',
      label: '茶歇',
      windowTitle: 'POSE_02_RELAX.WEBP',
      image: 'pose-coding.webp',
      width: 1440,
      height: 1080,
      statusText: 'RELAX · 吃糖摸鱼休息中',
      moodSegments: 9,
    },
    {
      id: 'night',
      label: '夜码',
      windowTitle: 'POSE_03_NIGHT.WEBP',
      image: 'pose-night.webp',
      width: 1600,
      height: 900,
      statusText: 'NIGHT · 星夜敲码补题中',
      moodSegments: 7,
    },
  ] satisfies PersonaPose[],
  specs: [
    { label: '定位', value: 'ACMer / Web 开发者' },
    { label: '语言', value: 'C++ · Python · TypeScript · Java' },
    { label: '常驻', value: 'Codeforces / GitHub' },
    { label: '状态', value: '随缘补题与安静摸鱼' },
  ] satisfies ProfileSpec[],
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
  ] satisfies SocialLink[],
}

export const competitiveConfig = {
  codeforcesHandle: 'tfgkk',
  ojPlatforms: [
    {
      id: 'codeforces',
      name: 'Codeforces',
      handle: 'tfgkk',
      description: '线上赛与 Rating 记录',
      url: 'https://codeforces.com/profile/tfgkk',
    },
    {
      id: 'atcoder',
      name: 'AtCoder',
      handle: 'atcoder.jp',
      description: 'ABC / ARC 思维题练习',
      url: 'https://atcoder.jp/',
    },
    {
      id: 'nowcoder',
      name: '牛客竞赛',
      handle: 'ac.nowcoder.com',
      description: '多校训练与周赛题库',
      url: 'https://ac.nowcoder.com/',
    },
    {
      id: 'luogu',
      name: '洛谷 Luogu',
      handle: 'luogu.com.cn',
      description: '中文算法题单与专题',
      url: 'https://www.luogu.com.cn/',
    },
  ] satisfies OjPlatform[],
}

export const searchEngines: SearchEngine[] = [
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

export const bookmarkGroups: BookmarkGroup[] = [
  {
    title: '常用 AI',
    items: [
      { title: 'Claude', detail: 'claude.ai', url: 'https://claude.ai/' },
      { title: 'Gemini', detail: 'gemini.google.com', url: 'https://gemini.google.com/' },
      { title: 'ChatGPT', detail: 'chatgpt.com', url: 'https://chatgpt.com/' },
      { title: 'DeepSeek', detail: 'chat.deepseek.com', url: 'https://chat.deepseek.com/' },
    ],
  },
  {
    title: '算法与 OJ',
    items: [
      { title: 'Codeforces', detail: 'codeforces.com', url: 'https://codeforces.com/' },
      { title: 'AtCoder', detail: 'atcoder.jp', url: 'https://atcoder.jp/' },
      { title: '牛客竞赛', detail: 'ac.nowcoder.com', url: 'https://ac.nowcoder.com/' },
      { title: '洛谷', detail: 'luogu.com.cn', url: 'https://www.luogu.com.cn/' },
      { title: 'OI Wiki', detail: 'oi-wiki.org', url: 'https://oi-wiki.org/' },
      { title: 'QOJ', detail: 'qoj.ac', url: 'https://qoj.ac/' },
    ],
  },
  {
    title: '开发参考',
    items: [
      { title: 'GitHub', detail: 'github.com', url: 'https://github.com/tongfengguan' },
      { title: 'CppReference', detail: 'zh.cppreference.com', url: 'https://zh.cppreference.com/' },
      { title: 'Vue 文档', detail: 'cn.vuejs.org', url: 'https://cn.vuejs.org/' },
      {
        title: 'MDN',
        detail: 'developer.mozilla.org',
        url: 'https://developer.mozilla.org/zh-CN/',
      },
    ],
  },
  {
    title: '日常摸鱼',
    items: [
      { title: '哔哩哔哩', detail: 'bilibili.com', url: 'https://www.bilibili.com/' },
      { title: 'Bangumi', detail: 'bgm.tv', url: 'https://bgm.tv/' },
      { title: '萌娘百科', detail: 'zh.moegirl.org.cn', url: 'https://zh.moegirl.org.cn/' },
      { title: 'Pixiv', detail: 'pixiv.net', url: 'https://www.pixiv.net/' },
    ],
  },
]
