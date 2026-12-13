<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import PixelSprites from './components/PixelSprites.vue'
import ProfileTab from './components/ProfileTab.vue'
import { siteProfile } from './data/siteConfig'
import { useTheme } from './composables/useTheme'

const loaders = [
  () => import('./components/CompetitiveTab.vue'),
  () => import('./components/LinksTab.vue'),
] as const
const CompetitiveTab = defineAsyncComponent(loaders[0])
const LinksTab = defineAsyncComponent(loaders[1])

type TabKey = 'about' | 'competitive' | 'links'
const TABS: { key: TabKey; label: string }[] = [
  { key: 'about', label: '关于我' },
  { key: 'competitive', label: '竞赛战绩' },
  { key: 'links', label: '导航收藏' },
]

const base = import.meta.env.BASE_URL
const activeTab = ref<TabKey>('about')
const activePoseId = ref('sheet')
const tabButtons = useTemplateRef<HTMLButtonElement[]>('tabButtons')
const { theme, toggle: toggleTheme } = useTheme()
const pose = computed(
  () => siteProfile.poses.find(p => p.id === activePoseId.value) ?? siteProfile.poses[0]!
)

// 立绘随 Tab / 日夜主题联动：战绩→夜码，导航→茶歇，关于→按主题
const autoPose = () =>
  ({ competitive: 'night', links: 'relax', about: theme.value === 'dark' ? 'night' : 'sheet' })[
    activeTab.value
  ]

function switchTab(next: TabKey) {
  activeTab.value = next
  activePoseId.value = autoPose()
  window.history.replaceState(null, '', `#${next}`)
}

function syncFromHash() {
  const raw = window.location.hash.replace(/^#/, '')
  if (TABS.some(t => t.key === raw)) activeTab.value = raw as TabKey
  activePoseId.value = autoPose()
}

function onTabKey(e: KeyboardEvent, i: number) {
  const n = TABS.length
  const j = (
    { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 } as Record<
      string,
      number
    >
  )[e.key]
  if (j === undefined) return
  e.preventDefault()
  const key = TABS[j]!.key
  switchTab(key)
  tabButtons.value?.find(el => el.id === `tab-${key}`)?.focus()
}

watch(theme, () => {
  if (activeTab.value === 'about') activePoseId.value = autoPose()
})

let cancelIdle = () => {}
onMounted(() => {
  syncFromHash()
  window.addEventListener('hashchange', syncFromHash)
  // 空闲时预取其余立绘与懒加载面板（省流量模式下跳过）
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
    return
  const run = () => {
    for (const p of siteProfile.poses) {
      if (p.id !== pose.value.id)
        Object.assign(new Image(), { decoding: 'async', src: base + p.image })
    }
    loaders.forEach(load => void load())
  }
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 2000 })
    cancelIdle = () => window.cancelIdleCallback(id)
  } else {
    const t = setTimeout(run, 900)
    cancelIdle = () => clearTimeout(t)
  }
})
onUnmounted(() => {
  window.removeEventListener('hashchange', syncFromHash)
  cancelIdle()
})
</script>

<template>
  <div class="desktop-stage">
    <div class="mizuiro-backdrop" aria-hidden="true">
      <div class="gingham-plane" />
      <div class="pixel-dots-plane" />
      <div class="vignette-glow" />
    </div>
    <div class="workspace-grid">
      <!-- 左侧拟人形象多姿态画框 + 角色迷你名片 -->
      <aside class="poster-column" aria-label="拟人形象立绘与个人名片">
        <div class="retro-window poster-window">
          <div class="retro-titlebar">
            <div class="title-left">
              <PixelSprites name="ghost" :size="17" />
              <span class="pixel-font title-text">{{ pose.windowTitle }}</span>
            </div>
            <div class="title-right">
              <div class="pose-switcher" role="group" aria-label="切换拟人形象姿态">
                <button
                  v-for="p in siteProfile.poses"
                  :key="p.id"
                  type="button"
                  class="pose-chip pixel-font"
                  :class="{ 'is-active': pose.id === p.id }"
                  :aria-pressed="pose.id === p.id"
                  @click="activePoseId = p.id"
                >
                  {{ p.label }}
                </button>
              </div>
              <div class="win-controls" aria-hidden="true">
                <span class="win-dot"><i class="glyph-min" /></span>
                <span class="win-dot"><i class="glyph-max" /></span>
                <span class="win-dot is-cherry">♥</span>
              </div>
            </div>
          </div>
          <figure class="poster-frame">
            <img
              :key="pose.id"
              :src="base + pose.image"
              :alt="`${siteProfile.name} 拟人形象 · ${pose.label}`"
              :width="pose.width"
              :height="pose.height"
              fetchpriority="high"
              decoding="async"
              class="pose-illust"
            />
          </figure>
          <div class="poster-statusbar">
            <div class="mood-meter">
              <PixelSprites name="wisp" :size="15" />
              <span class="pixel-font meter-label">MP</span>
              <span class="pixel-segments" aria-hidden="true">
                <i
                  v-for="n in 10"
                  :key="n"
                  class="seg"
                  :class="{ 'is-on': n <= pose.moodSegments }"
                />
              </span>
            </div>
            <span class="pixel-font status-tag">{{ pose.statusText }}</span>
          </div>
        </div>

        <div class="retro-window mini-id-window">
          <div class="mini-id-body">
            <img
              class="mini-avatar"
              :src="base + siteProfile.personaAvatar"
              :alt="`${siteProfile.name} 拟人头像`"
              width="48"
              height="48"
              decoding="async"
            />
            <div class="mini-meta">
              <div class="mini-name-line">
                <strong>{{ siteProfile.name }}</strong>
                <span class="mono-num">{{ siteProfile.handle }}</span>
              </div>
              <p>{{ siteProfile.tags.join(' / ') }}</p>
            </div>
            <div class="mini-icons">
              <a
                v-for="s in siteProfile.socials"
                :key="s.title"
                :href="s.url"
                :title="s.title"
                :aria-label="s.title"
                class="icon-sq"
                :target="s.url.startsWith('http') ? '_blank' : undefined"
                :rel="s.url.startsWith('http') ? 'noopener noreferrer' : undefined"
              >
                <svg v-if="s.icon === 'github'" viewBox="0 0 24 24">
                  <path
                    d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
                  />
                </svg>
                <svg v-else-if="s.icon === 'codeforces'" viewBox="0 0 24 24">
                  <rect x="3" y="10" width="4.5" height="10" rx="0.8" />
                  <rect x="9.75" y="4" width="4.5" height="16" rx="0.8" />
                  <rect x="16.5" y="13" width="4.5" height="7" rx="0.8" />
                </svg>
                <svg v-else viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="14" rx="1.5" />
                  <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧复古桌面主工作区窗口 -->
      <section class="main-column">
        <div class="retro-window main-window">
          <header class="retro-titlebar">
            <div class="title-left">
              <PixelSprites name="ribbon" :size="16" />
              <span class="pixel-font title-text">TFGKK_SPACE.EXE</span>
            </div>
            <div class="title-right">
              <button
                type="button"
                class="theme-switch pixel-font"
                :aria-label="theme === 'light' ? '切换到夜间模式' : '切换到日间模式'"
                @click="toggleTheme"
              >
                <svg
                  v-if="theme === 'light'"
                  class="theme-glyph"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path fill="currentColor" d="M10.8 2.2a5.8 5.8 0 1 0 3 10.5 5 5 0 0 1-3-10.5Z" />
                </svg>
                <svg v-else class="theme-glyph" viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="3" fill="currentColor" />
                  <path
                    stroke="currentColor"
                    stroke-width="1.4"
                    stroke-linecap="round"
                    d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3"
                  />
                </svg>
                <span>{{ theme === 'light' ? '夜间' : '日间' }}</span>
              </button>
              <div class="win-controls" aria-hidden="true">
                <span v-for="g in ['min', 'max', 'close']" :key="g" class="win-dot"
                  ><i :class="`glyph-${g}`"
                /></span>
              </div>
            </div>
          </header>

          <nav class="folder-tabs" role="tablist" aria-label="页面板块切换">
            <button
              v-for="(tab, i) in TABS"
              :id="`tab-${tab.key}`"
              :key="tab.key"
              ref="tabButtons"
              type="button"
              role="tab"
              class="folder-tab"
              :aria-selected="activeTab === tab.key"
              :aria-controls="`panel-${tab.key}`"
              :tabindex="activeTab === tab.key ? 0 : -1"
              @click="switchTab(tab.key)"
              @keydown="onTabKey($event, i)"
            >
              <span class="tab-code pixel-font">0{{ i + 1 }}</span>
              <span>{{ tab.label }}</span>
            </button>
          </nav>

          <main
            :id="`panel-${activeTab}`"
            class="window-canvas"
            role="tabpanel"
            :aria-labelledby="`tab-${activeTab}`"
          >
            <KeepAlive>
              <ProfileTab v-if="activeTab === 'about'" @navigate="switchTab" />
              <CompetitiveTab v-else-if="activeTab === 'competitive'" />
              <LinksTab v-else />
            </KeepAlive>
          </main>

          <footer class="window-statusbar pixel-font">
            <span>© {{ new Date().getFullYear() }} {{ siteProfile.name }}</span>
            <span>POSE: {{ pose.id.toUpperCase() }}</span>
          </footer>
        </div>
      </section>
    </div>
  </div>
</template>
