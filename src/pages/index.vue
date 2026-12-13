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
import AnimatedBackground from '../components/AnimatedBackground.vue'
import PixelSprites from '../components/PixelSprites.vue'
import ProfileTab from '../components/ProfileTab.vue'
import { siteProfile, type PersonaPose } from '../data/siteConfig'
import { useTheme } from '../composables/useTheme'

const loadCompetitiveTab = () => import('../components/CompetitiveTab.vue')
const loadLinksTab = () => import('../components/LinksTab.vue')
const CompetitiveTab = defineAsyncComponent(loadCompetitiveTab)
const LinksTab = defineAsyncComponent(loadLinksTab)

type TabKey = 'about' | 'competitive' | 'links'
type PoseId = PersonaPose['id']

interface TabItem {
  key: TabKey
  code: string
  label: string
}

const TABS: TabItem[] = [
  { key: 'about', code: '01', label: '关于我' },
  { key: 'competitive', code: '02', label: '竞赛战绩' },
  { key: 'links', code: '03', label: '导航收藏' },
]

const activeTab = ref<TabKey>('about')
const activePoseId = ref<PoseId>('sheet')
const tabButtons = useTemplateRef<HTMLButtonElement[]>('tabButtons')
const baseUrl = import.meta.env.BASE_URL
const personaAvatarSrc = baseUrl + siteProfile.personaAvatar
const { theme, toggle: toggleTheme } = useTheme()

const currentPose = computed<PersonaPose>(
  () => siteProfile.poses.find(p => p.id === activePoseId.value) ?? siteProfile.poses[0]!
)

function poseForState(tab: TabKey, currentTheme: 'light' | 'dark'): PoseId {
  if (tab === 'competitive') return 'night'
  if (tab === 'links') return 'relax'
  return currentTheme === 'dark' ? 'night' : 'sheet'
}

function isTabKey(val: string): val is TabKey {
  return val === 'about' || val === 'competitive' || val === 'links'
}

function switchTab(next: TabKey, updateHash = true) {
  activeTab.value = next
  activePoseId.value = poseForState(next, theme.value)
  if (updateHash) {
    window.history.replaceState(null, '', `#${next}`)
  }
}

watch(theme, nextTheme => {
  if (activeTab.value === 'about') {
    activePoseId.value = nextTheme === 'dark' ? 'night' : 'sheet'
  }
})

function syncFromHash() {
  const raw = window.location.hash.replace(/^#/, '')
  if (isTabKey(raw)) {
    activeTab.value = raw
  }
  activePoseId.value = poseForState(activeTab.value, theme.value)
}

function handleTabKeydown(event: KeyboardEvent, index: number) {
  let nextIndex = index
  if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
  else if (event.key === 'ArrowLeft') nextIndex = (index + TABS.length - 1) % TABS.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = TABS.length - 1
  else return

  event.preventDefault()
  const target = TABS[nextIndex]!
  switchTab(target.key)
  tabButtons.value?.find(el => el.id === `tab-${target.key}`)?.focus()
}

let idleTimer: ReturnType<typeof setTimeout> | null = null
let idleCallbackId: number | null = null

function scheduleIdlePreload() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return

  const run = () => {
    for (const pose of siteProfile.poses) {
      if (pose.id === currentPose.value.id) continue
      const img = new Image()
      img.decoding = 'async'
      img.src = baseUrl + pose.image
    }
    void loadCompetitiveTab()
    void loadLinksTab()
  }

  if (typeof window.requestIdleCallback === 'function') {
    idleCallbackId = window.requestIdleCallback(run, { timeout: 2000 })
  } else {
    idleTimer = setTimeout(run, 900)
  }
}

onMounted(() => {
  syncFromHash()
  window.addEventListener('hashchange', syncFromHash)
  scheduleIdlePreload()
})

onUnmounted(() => {
  window.removeEventListener('hashchange', syncFromHash)
  if (idleCallbackId !== null && typeof window.cancelIdleCallback === 'function') {
    window.cancelIdleCallback(idleCallbackId)
  }
  if (idleTimer !== null) {
    clearTimeout(idleTimer)
  }
})
</script>

<template>
  <div class="desktop-stage">
    <AnimatedBackground />

    <div class="workspace-grid">
      <!-- 左侧拟人形象多姿态画框 + 角色迷你名片 -->
      <aside class="poster-column" aria-label="拟人形象立绘与个人名片">
        <div class="retro-window poster-window">
          <div class="retro-titlebar">
            <div class="title-left">
              <PixelSprites name="ghost" :size="17" />
              <span class="pixel-font title-text">{{ currentPose.windowTitle }}</span>
            </div>

            <div class="title-right">
              <!-- 手动切换拟人姿态按钮组（同时也会随右侧 Tab / 日夜主题自动联动） -->
              <div class="pose-switcher" role="group" aria-label="切换拟人形象姿态">
                <button
                  v-for="pose in siteProfile.poses"
                  :key="pose.id"
                  type="button"
                  class="pose-chip pixel-font"
                  :class="{ 'is-active': currentPose.id === pose.id }"
                  :aria-pressed="currentPose.id === pose.id"
                  @click="activePoseId = pose.id"
                >
                  {{ pose.label }}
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
              :key="currentPose.id"
              :src="baseUrl + currentPose.image"
              :alt="`${siteProfile.name} 拟人形象 · ${currentPose.label}`"
              :width="currentPose.width"
              :height="currentPose.height"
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
                  :class="{ 'is-on': n <= currentPose.moodSegments }"
                />
              </span>
            </div>
            <span class="pixel-font status-tag">{{ currentPose.statusText }}</span>
          </div>
        </div>

        <!-- 紧凑个人身份条（使用拟人特写头像） -->
        <div class="retro-window mini-id-window">
          <div class="mini-id-body">
            <img
              class="mini-avatar"
              :src="personaAvatarSrc"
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
                v-for="social in siteProfile.socials"
                :key="social.title"
                :href="social.url"
                :target="social.url.startsWith('http') ? '_blank' : undefined"
                :rel="social.url.startsWith('http') ? 'noopener noreferrer' : undefined"
                :title="social.title"
                :aria-label="social.title"
                class="icon-sq"
              >
                <svg v-if="social.icon === 'github'" viewBox="0 0 24 24">
                  <path
                    d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
                  />
                </svg>
                <svg v-else-if="social.icon === 'codeforces'" viewBox="0 0 24 24">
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
                <span class="win-dot"><i class="glyph-min" /></span>
                <span class="win-dot"><i class="glyph-max" /></span>
                <span class="win-dot"><i class="glyph-close" /></span>
              </div>
            </div>
          </header>

          <!-- 复古文件夹式标签栏 -->
          <nav class="folder-tabs" role="tablist" aria-label="页面板块切换">
            <button
              v-for="(tab, index) in TABS"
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
              @keydown="handleTabKeydown($event, index)"
            >
              <span class="tab-code pixel-font">{{ tab.code }}</span>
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
            <span>POSE: {{ currentPose.id.toUpperCase() }}</span>
          </footer>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.desktop-stage {
  width: min(1240px, calc(100% - 2.4rem));
  min-height: 100svh;
  margin: 0 auto;
  padding: clamp(1.2rem, 3vh, 2.2rem) 0;
  display: flex;
  align-items: center;
}

.workspace-grid {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(410px, 488px) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: start;
}

.poster-column {
  position: sticky;
  top: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.title-left,
.title-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.title-text {
  font-size: 0.76rem;
  line-height: 1;
}

.pose-switcher {
  display: inline-flex;
  gap: 3px;
  margin-right: 2px;
}

.pose-chip {
  padding: 1px 6px;
  border: 1.5px solid var(--win-border-light);
  border-radius: 2px;
  background: var(--win-bg);
  color: var(--ink-soft);
  font-size: 0.68rem;
  line-height: 1.35;
  transition:
    border-color 140ms ease,
    background-color 140ms ease,
    color 140ms ease;
}

.pose-chip:hover {
  border-color: var(--win-border);
  color: var(--ink);
}

.pose-chip.is-active {
  background: var(--blue);
  border-color: var(--blue);
  color: #ffffff;
}

.poster-frame {
  padding: 7px;
  background: var(--win-bg);
}

.pose-illust {
  display: block;
  width: 100%;
  height: auto;
  border: 1.5px solid var(--win-border-light);
  border-radius: 3px;
  animation: pose-fade 220ms ease both;
}

@keyframes pose-fade {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}

.poster-statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.7rem;
  background: var(--win-sub);
  border-top: 1.5px solid var(--win-border-light);
  font-size: 0.74rem;
}

.mood-meter {
  display: flex;
  align-items: center;
  gap: 0.38rem;
}

.meter-label {
  color: var(--cherry);
  font-size: 0.74rem;
}

.pixel-segments {
  display: inline-flex;
  gap: 2px;
  padding: 2px 3px;
  border: 1.5px solid var(--win-border);
  background: var(--win-bg);
}

.seg {
  width: 5px;
  height: 9px;
  background: var(--win-border-light);
}

.seg.is-on {
  background: var(--cherry);
}

.status-tag {
  color: var(--ink-soft);
  font-size: 0.73rem;
}

.mini-id-body {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.82rem 0.92rem;
}

.mini-avatar {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border: 1.5px solid var(--win-border);
  border-radius: 4px;
  background: #ffffff;
  object-fit: cover;
}

.mini-meta {
  flex: 1;
  min-width: 0;
}

.mini-name-line {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
}

.mini-name-line strong {
  font-size: 0.96rem;
  font-weight: 700;
}

.mini-name-line span {
  font-size: 0.75rem;
  color: var(--muted);
}

.mini-meta p {
  margin-top: 0.12rem;
  font-size: 0.76rem;
  color: var(--ink-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-icons {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.icon-sq {
  width: 31px;
  height: 31px;
  border: 1.5px solid var(--win-border-light);
  border-radius: 3px;
  background: var(--win-sub);
  display: grid;
  place-items: center;
  color: var(--ink-soft);
  transition:
    border-color 140ms ease,
    background-color 140ms ease,
    color 140ms ease;
}

.icon-sq:hover {
  border-color: var(--win-border);
  background: var(--blue-soft);
  color: var(--blue-deep);
}

.icon-sq svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.theme-switch {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1.5px solid var(--win-border);
  border-radius: 3px;
  background: var(--win-bg);
  color: var(--titlebar-ink);
  font-size: 0.72rem;
  line-height: 1.3;
  transition: background-color 140ms ease;
}

.theme-switch:hover {
  background: var(--blue-soft);
}

.theme-glyph {
  width: 11px;
  height: 11px;
  flex-shrink: 0;
}

.folder-tabs {
  display: flex;
  align-items: flex-end;
  gap: 0.35rem;
  padding: 0.55rem 1rem 0;
  background: var(--win-sub);
  border-bottom: 2px solid var(--win-border);
}

.folder-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.48rem 1.05rem;
  border: 2px solid transparent;
  border-bottom: 0;
  border-radius: 5px 5px 0 0;
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--ink-soft);
  background: transparent;
  transition:
    color 140ms ease,
    background-color 140ms ease;
}

.folder-tab:hover {
  color: var(--ink);
  background: var(--win-hover);
}

.folder-tab[aria-selected='true'] {
  margin-bottom: -2px;
  padding-bottom: calc(0.48rem + 2px);
  background: var(--win-bg);
  border-color: var(--win-border);
  border-top: 3px solid var(--blue);
  color: var(--ink);
  font-weight: 600;
}

.tab-code {
  font-size: 0.73rem;
  color: var(--blue);
}

.folder-tab[aria-selected='true'] .tab-code {
  color: var(--cherry);
}

.window-canvas {
  padding: 1.2rem 1.4rem;
  background: var(--win-bg);
}

.window-statusbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.36rem 0.9rem;
  background: var(--win-sub);
  border-top: 1.5px solid var(--win-border-light);
  font-size: 0.7rem;
  color: var(--muted);
}

@media (max-width: 1060px) {
  .desktop-stage {
    align-items: flex-start;
  }

  .workspace-grid {
    grid-template-columns: 1fr;
    max-width: 680px;
    margin: 0 auto;
  }

  .poster-column {
    position: static;
  }
}

@media (max-width: 560px) {
  .desktop-stage {
    width: calc(100% - 1.2rem);
    padding: 0.7rem 0 1.4rem;
  }

  .title-text {
    display: none;
  }

  .folder-tabs {
    padding: 0.45rem 0.55rem 0;
    gap: 0.2rem;
  }

  .folder-tab {
    flex: 1;
    justify-content: center;
    padding: 0.45rem 0.4rem;
    font-size: 0.8rem;
  }

  .window-canvas {
    padding: 1.1rem 1rem;
  }
}
</style>
