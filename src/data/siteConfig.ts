export interface SocialLink {
  title: string
  subtitle: string
  url: string
  icon: 'github' | 'codeforces' | 'mail' | 'link'
}

export interface ProfileAttribute {
  label: string
  value: string
}

export interface OjPlatform {
  id: string
  name: string
  badge: string
  handle: string
  description: string
  url: string
  accent: string
}

export interface SearchEngine {
  id: string
  name: string
  badge: string
  placeholder: string
  searchUrl: string
}

export interface BookmarkItem {
  title: string
  detail: string
  url: string
  badge: string
}

export interface BookmarkGroup {
  title: string
  subtitle: string
  items: BookmarkItem[]
}

/**
 * 个人主页核心配置（修改个人信息、OJ 账号、导航书签只需编辑此文件）
 */
export const siteProfile = {
  name: 'TFGKK',
  handle: '@tfgkk',
  chapterTitle: 'Chapter 01 · 个人档案',
  statusText: '悠闲潜水中',
  avatar: 'avatar.png',
  bio: '这个人很懒什么都没有留下喵',
  tags: ['算法竞赛 / XCPC', '全栈开发', 'ACGN'],
  attributes: [
    { label: '身份定位', value: 'ACMer · 全栈开发者' },
    { label: '常用语言', value: 'C++ / Python / TypeScript / Java' },
    { label: '关注方向', value: '算法与数据结构 · Web 应用 · AI 助手' },
    { label: '当前状态', value: '随缘刷题与安静摸鱼中 ✦' },
  ] satisfies ProfileAttribute[],
  socials: [
    {
      title: 'GitHub',
      subtitle: '@tongfengguan',
      url: 'https://github.com/tongfengguan',
      icon: 'github',
    },
    {
      title: 'Codeforces',
      subtitle: 'tfgkk',
      url: 'https://codeforces.com/profile/tfgkk',
      icon: 'codeforces',
    },
    {
      title: '电子邮箱',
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
      badge: 'CF',
      handle: 'tfgkk',
      description: '主力线上赛平台与实时 Rating 追踪',
      url: 'https://codeforces.com/profile/tfgkk',
      accent: '#d4749e',
    },
    {
      id: 'atcoder',
      name: 'AtCoder',
      badge: 'AC',
      handle: '传送门',
      description: '日式思维好题与 ABC / ARC 常驻赛场',
      url: 'https://atcoder.jp/',
      accent: '#8c7ae6',
    },
    {
      id: 'nowcoder',
      name: '牛客竞赛',
      badge: 'NC',
      handle: '传送门',
      description: '国内高校多校联训与周赛练习平台',
      url: 'https://ac.nowcoder.com/',
      accent: '#4da898',
    },
    {
      id: 'luogu',
      name: '洛谷 Luogu',
      badge: 'LG',
      handle: '传送门',
      description: '中文算法题库、题单训练与专题巩固',
      url: 'https://www.luogu.com.cn/',
      accent: '#5c9ce6',
    },
  ] satisfies OjPlatform[],
}

export const searchEngines: SearchEngine[] = [
  {
    id: 'google',
    name: 'Google',
    badge: 'G',
    placeholder: '在 Google 中检索问题或资料...',
    searchUrl: 'https://www.google.com/search?q=',
  },
  {
    id: 'bing',
    name: '必应',
    badge: 'B',
    placeholder: '在必应中搜索网页内容...',
    searchUrl: 'https://www.bing.com/search?q=',
  },
  {
    id: 'bilibili',
    name: '哔哩哔哩',
    badge: 'TV',
    placeholder: '在 B 站搜索番剧、音乐或教程视频...',
    searchUrl: 'https://search.bilibili.com/all?keyword=',
  },
  {
    id: 'github',
    name: 'GitHub',
    badge: 'GH',
    placeholder: '搜索开源项目、代码仓库与开发者...',
    searchUrl: 'https://github.com/search?q=',
  },
  {
    id: 'oiwiki',
    name: 'OI Wiki',
    badge: 'OI',
    placeholder: '检索算法模板、数据结构与竞赛知识点...',
    searchUrl: 'https://oi-wiki.org/?q=',
  },
]

export const bookmarkGroups: BookmarkGroup[] = [
  {
    title: 'AI 咏唱工坊',
    subtitle: '日常对话、代码辅助与灵感检索',
    items: [
      { title: 'Claude', detail: 'Anthropic 智能助手', url: 'https://claude.ai/', badge: 'CL' },
      {
        title: 'Gemini',
        detail: 'Google 多模态助手',
        url: 'https://gemini.google.com/',
        badge: 'GM',
      },
      { title: 'ChatGPT', detail: 'OpenAI 对话终端', url: 'https://chatgpt.com/', badge: 'GP' },
      {
        title: 'DeepSeek',
        detail: '深度求索推理对话',
        url: 'https://chat.deepseek.com/',
        badge: 'DS',
      },
    ],
  },
  {
    title: '算法试炼场',
    subtitle: '线上比赛、题库补题与知识百科',
    items: [
      {
        title: 'Codeforces',
        detail: '全球算法竞赛社区',
        url: 'https://codeforces.com/',
        badge: 'CF',
      },
      { title: 'AtCoder', detail: '日本算法竞赛平台', url: 'https://atcoder.jp/', badge: 'AC' },
      {
        title: '牛客竞赛',
        detail: 'ACM 训练与赛事中心',
        url: 'https://ac.nowcoder.com/',
        badge: 'NC',
      },
      {
        title: '洛谷 Luogu',
        detail: '中文算法竞赛社区',
        url: 'https://www.luogu.com.cn/',
        badge: 'LG',
      },
      {
        title: 'OI Wiki',
        detail: '编程竞赛知识整合百科',
        url: 'https://oi-wiki.org/',
        badge: 'OI',
      },
      { title: 'QOJ', detail: 'XCPC 赛题归档与补题库', url: 'https://qoj.ac/', badge: 'QJ' },
    ],
  },
  {
    title: '开发藏书阁',
    subtitle: '代码托管与常用技术参考手册',
    items: [
      {
        title: 'GitHub',
        detail: '代码托管与开源社区',
        url: 'https://github.com/tongfengguan',
        badge: 'GH',
      },
      {
        title: 'CppReference',
        detail: 'C++ 标准库权威参考',
        url: 'https://zh.cppreference.com/',
        badge: 'C+',
      },
      {
        title: 'Vue.js 文档',
        detail: '渐进式前端框架手册',
        url: 'https://cn.vuejs.org/',
        badge: 'VU',
      },
      {
        title: 'MDN Web Docs',
        detail: 'Web 标准与 API 词典',
        url: 'https://developer.mozilla.org/zh-CN/',
        badge: 'MD',
      },
    ],
  },
  {
    title: '茶会摸鱼角',
    subtitle: '追番、音乐、插画与二次元日常',
    items: [
      {
        title: '哔哩哔哩',
        detail: '番剧动画与弹幕视频',
        url: 'https://www.bilibili.com/',
        badge: 'BL',
      },
      {
        title: 'Bangumi',
        detail: '番组计划与动画记录',
        url: 'https://bgm.tv/',
        badge: 'BG',
      },
      {
        title: '萌娘百科',
        detail: '万物皆可萌的百科全书',
        url: 'https://zh.moegirl.org.cn/',
        badge: 'MG',
      },
      { title: 'Pixiv', detail: '二次元插画创作社区', url: 'https://www.pixiv.net/', badge: 'PX' },
    ],
  },
]
