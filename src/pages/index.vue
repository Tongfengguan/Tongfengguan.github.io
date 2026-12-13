<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import AnimatedBackground from '../components/AnimatedBackground.vue'
import ProfileTab from '../components/ProfileTab.vue'
import CompetitiveTab from '../components/CompetitiveTab.vue'
import LinksTab from '../components/LinksTab.vue'
import { siteProfile } from '../data/siteConfig'
import { useTheme } from '../composables/useTheme'

type TabKey = 'about' | 'competitive' | 'links'

interface TabItem {
  key: TabKey
  label: string
  symbol: string
}

const TABS: TabItem[] = [
  { key: 'about', label: '关于我', symbol: '✦' },
  { key: 'competitive', label: '竞赛战绩', symbol: '❖' },
  { key: 'links', label: '导航收藏', symbol: '✧' },
]

const activeTab = ref<TabKey>('about')
const tabRefs = ref<HTMLButtonElement[]>([])
const avatarSrc = import.meta.env.BASE_URL + siteProfile.avatar
const { theme, toggle: toggleTheme } = useTheme()

function isTabKey(val: string): val is TabKey {
  return val === 'about' || val === 'competitive' || val === 'links'
}

function switchTab(next: TabKey, updateHash = true) {
  activeTab.value = next
  if (updateHash) {
    const hash = next === 'about' ? '#about' : `#${next}`
    window.history.replaceState(null, '', hash)
  }
}

function syncFromHash() {
  const raw = window.location.hash.replace(/^#/, '')
  if (isTabKey(raw)) {
    activeTab.value = raw
  }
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
  tabRefs.value[nextIndex]?.focus()
}

onMounted(() => {
  syncFromHash()
  window.addEventListener('hashchange', syncFromHash)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', syncFromHash)
})
</script>

<template>
  <div class="sanctuary-shell">
    <AnimatedBackground :theme="theme" />

    <!-- 顶部悬浮导航栏 -->
    <header class="top-bar glass-panel">
      <button
        type="button"
        class="brand-button"
        aria-label="回到个人档案首页"
        @click="switchTab('about')"
      >
        <img :src="avatarSrc" alt="" width="34" height="34" />
        <div class="brand-copy">
          <strong>{{ siteProfile.name }}</strong>
          <span>个人小窝</span>
        </div>
      </button>

      <nav class="tab-switcher" role="tablist" aria-label="空间导航">
        <button
          v-for="(tab, index) in TABS"
          :id="`tab-${tab.key}`"
          :key="tab.key"
          ref="tabRefs"
          type="button"
          role="tab"
          class="tab-pill"
          :aria-selected="activeTab === tab.key"
          :aria-controls="`panel-${tab.key}`"
          :tabindex="activeTab === tab.key ? 0 : -1"
          @click="switchTab(tab.key)"
          @keydown="handleTabKeydown($event, index)"
        >
          <span class="tab-symbol" aria-hidden="true">{{ tab.symbol }}</span>
          {{ tab.label }}
        </button>
      </nav>

      <button
        type="button"
        class="theme-btn"
        :aria-label="theme === 'light' ? '切换到夜间主题' : '切换到日间主题'"
        :title="theme === 'light' ? '切换到夜间星轨主题' : '切换到日间茶会主题'"
        @click="toggleTheme"
      >
        <svg v-if="theme === 'light'" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20.2 14.8A8.4 8.4 0 0 1 9.2 3.8a8.4 8.4 0 1 0 11 11Z" />
        </svg>
        <svg v-else aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4.2" />
          <path
            d="M12 2.2v2.2m0 15.2v2.2M4.9 4.9l1.6 1.6m11 11 1.6 1.6M2.2 12h2.2m15.2 0h2.2M4.9 19.1l1.6-1.6m11-11 1.6-1.6"
          />
        </svg>
      </button>
    </header>

    <!-- 标签页主内容区 -->
    <main
      :id="`panel-${activeTab}`"
      class="stage-main"
      role="tabpanel"
      :aria-labelledby="`tab-${activeTab}`"
    >
      <KeepAlive>
        <ProfileTab v-if="activeTab === 'about'" @navigate="switchTab" />
        <CompetitiveTab v-else-if="activeTab === 'competitive'" />
        <LinksTab v-else />
      </KeepAlive>
    </main>

    <footer class="site-footer">
      <span>© {{ new Date().getFullYear() }} {{ siteProfile.name }}</span>
      <span class="footer-sep" aria-hidden="true">✦</span>
      <span>魔女日记 · 愿每一天都有好心情喵</span>
    </footer>
  </div>
</template>

<style scoped>
.sanctuary-shell {
  width: min(1040px, calc(100% - 2.4rem));
  min-height: 100svh;
  margin: 0 auto;
  padding: 1.35rem 0 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
}

.top-bar {
  position: sticky;
  top: 1rem;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding: 0.6rem 0.85rem;
  border-radius: var(--radius-pill);
}

.brand-button {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.2rem 0.5rem 0.2rem 0.25rem;
  border-radius: var(--radius-pill);
  text-align: left;
}

.brand-button img {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid var(--border-strong);
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-copy strong {
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.brand-copy span {
  font-size: 0.68rem;
  color: var(--muted);
}

.tab-switcher {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem;
  border-radius: var(--radius-pill);
  background: var(--glass-soft);
  border: 1px solid var(--border);
}

.tab-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.48rem 1.05rem;
  border-radius: var(--radius-pill);
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--ink-soft);
  transition:
    background-color 180ms var(--ease-out),
    color 180ms var(--ease-out),
    box-shadow 180ms var(--ease-out);
}

.tab-pill:hover {
  color: var(--ink);
}

.tab-pill[aria-selected='true'] {
  background: var(--glass-strong);
  color: var(--ink);
  font-weight: 600;
  box-shadow: 0 4px 14px -4px rgba(140, 88, 158, 0.22);
}

.tab-symbol {
  color: var(--rose);
  font-size: 0.78rem;
}

.theme-btn {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--glass-strong);
  border: 1px solid var(--border);
  color: var(--ink-soft);
  transition:
    transform 180ms var(--ease-out),
    border-color 180ms var(--ease-out),
    color 180ms var(--ease-out);
}

.theme-btn:hover {
  transform: rotate(12deg);
  border-color: var(--border-strong);
  color: var(--rose);
}

.theme-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stage-main {
  flex: 1;
}

.site-footer {
  margin-top: auto;
  padding-top: 0.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  font-size: 0.76rem;
  color: var(--muted);
}

.footer-sep {
  color: var(--rose);
}

@media (max-width: 680px) {
  .sanctuary-shell {
    width: calc(100% - 1.4rem);
    padding-top: 0.85rem;
  }

  .top-bar {
    flex-wrap: wrap;
    border-radius: 22px;
    padding: 0.6rem 0.7rem;
  }

  .tab-switcher {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }

  .tab-pill {
    flex: 1;
    justify-content: center;
    padding: 0.48rem 0.5rem;
    font-size: 0.8rem;
  }
}
</style>
