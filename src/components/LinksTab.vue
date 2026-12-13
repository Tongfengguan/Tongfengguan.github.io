<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { bookmarkGroups, searchEngines } from '../data/siteConfig'

const ENGINE_STORAGE_KEY = 'tfgkk:search-engine'

const selectedEngineId = ref(searchEngines[0]?.id ?? 'google')
const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const currentEngine = computed(
  () => searchEngines.find(item => item.id === selectedEngineId.value) ?? searchEngines[0]!
)

function selectEngine(id: string) {
  selectedEngineId.value = id
  try {
    localStorage.setItem(ENGINE_STORAGE_KEY, id)
  } catch {
    // 忽略本地存储限制
  }
  inputRef.value?.focus()
}

function handleSearch() {
  const trimmed = query.value.trim()
  if (!trimmed) {
    inputRef.value?.focus()
    return
  }
  const targetUrl = currentEngine.value.searchUrl + encodeURIComponent(trimmed)
  window.open(targetUrl, '_blank', 'noopener,noreferrer')
}

function handleSlashShortcut(event: KeyboardEvent) {
  if (event.key !== '/') return
  const active = document.activeElement
  if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return
  event.preventDefault()
  inputRef.value?.focus()
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(ENGINE_STORAGE_KEY)
    if (saved && searchEngines.some(item => item.id === saved)) {
      selectedEngineId.value = saved
    }
  } catch {
    // 忽略本地存储限制
  }
  window.addEventListener('keydown', handleSlashShortcut)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleSlashShortcut)
})
</script>

<template>
  <section class="links-tab" aria-labelledby="links-heading">
    <!-- 聚合搜索面板 -->
    <article class="glass-panel search-panel">
      <div class="search-header">
        <div>
          <span class="chapter-eyebrow">✦ Chapter 03 · 导航与检索</span>
          <h1 id="links-heading">多引擎聚合搜索</h1>
        </div>
        <span class="shortcut-hint mono-num">按 / 快速聚焦</span>
      </div>

      <div class="engine-pills" role="tablist" aria-label="选择搜索引擎">
        <button
          v-for="engine in searchEngines"
          :key="engine.id"
          type="button"
          role="tab"
          class="engine-pill"
          :aria-selected="currentEngine.id === engine.id"
          @click="selectEngine(engine.id)"
        >
          <span class="engine-badge mono-num">{{ engine.badge }}</span>
          {{ engine.name }}
        </button>
      </div>

      <form class="search-bar" @submit.prevent="handleSearch">
        <svg class="search-icon" aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" />
        </svg>
        <input
          ref="inputRef"
          v-model="query"
          type="search"
          :placeholder="currentEngine.placeholder"
          :aria-label="`使用 ${currentEngine.name} 搜索`"
          autocomplete="off"
        />
        <button
          v-if="query"
          type="button"
          class="clear-btn"
          aria-label="清空输入"
          @click="query = ''"
        >
          ×
        </button>
        <button type="submit" class="submit-btn">搜索 ↗</button>
      </form>
    </article>

    <!-- 分类导航书签矩阵 -->
    <div class="groups-grid">
      <article v-for="group in bookmarkGroups" :key="group.title" class="glass-panel group-card">
        <div class="group-head">
          <h2><span aria-hidden="true">❖</span> {{ group.title }}</h2>
          <p>{{ group.subtitle }}</p>
        </div>

        <ul class="bookmark-list">
          <li v-for="item in group.items" :key="item.url">
            <a :href="item.url" target="_blank" rel="noopener noreferrer" class="bookmark-item">
              <span class="bookmark-badge mono-num">{{ item.badge }}</span>
              <div class="bookmark-meta">
                <strong>{{ item.title }}</strong>
                <span>{{ item.detail }}</span>
              </div>
              <span class="bookmark-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
.links-tab {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
  animation: panel-enter 320ms var(--ease-out) both;
}

.search-panel {
  padding: 1.65rem 1.8rem;
}

.search-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.chapter-eyebrow {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--rose);
  letter-spacing: 0.04em;
}

.search-header h1 {
  font-size: clamp(1.35rem, 2.4vw, 1.7rem);
  font-weight: 700;
  margin-top: 0.2rem;
}

.shortcut-hint {
  padding: 0.24rem 0.65rem;
  border-radius: var(--radius-pill);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  font-size: 0.72rem;
  color: var(--muted);
}

.engine-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 1.15rem;
}

.engine-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.85rem;
  border-radius: var(--radius-pill);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  font-size: 0.82rem;
  color: var(--ink-soft);
  transition:
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    color 160ms var(--ease-out);
}

.engine-pill:hover {
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.engine-pill[aria-selected='true'] {
  background: var(--badge-bg);
  border-color: var(--border-strong);
  color: var(--ink);
  font-weight: 600;
}

.engine-badge {
  font-size: 0.7rem;
  color: var(--rose);
  font-weight: 600;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: 1rem;
  padding: 0.45rem 0.5rem 0.45rem 1rem;
  border-radius: var(--radius-lg);
  background: var(--glass-strong);
  border: 1px solid var(--border-strong);
  box-shadow: var(--inner-glow);
}

.search-icon {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  fill: none;
  stroke: var(--rose);
  stroke-width: 1.8;
  stroke-linecap: round;
}

.search-bar input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  padding: 0.45rem 0.2rem;
  font-size: 0.95rem;
  color: var(--ink);
}

.search-bar input::placeholder {
  color: var(--muted);
}

.search-bar input:focus {
  outline: none;
}

.search-bar input::-webkit-search-cancel-button {
  display: none;
}

.clear-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 1.15rem;
}

.clear-btn:hover {
  background: var(--rose-soft);
  color: var(--rose);
}

.submit-btn {
  flex-shrink: 0;
  padding: 0.55rem 1.15rem;
  border-radius: 14px;
  background: var(--nameplate-bg);
  color: var(--nameplate-ink);
  font-size: 0.85rem;
  font-weight: 600;
  transition:
    opacity 160ms ease,
    transform 160ms var(--ease-out);
}

.submit-btn:hover {
  opacity: 0.94;
  transform: translateY(-1px);
}

.groups-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.35rem;
}

.group-card {
  padding: 1.5rem 1.6rem;
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
}

.group-head h2 {
  font-size: 1.05rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.group-head h2 span {
  color: var(--rose);
}

.group-head p {
  margin-top: 0.22rem;
  font-size: 0.78rem;
  color: var(--muted);
}

.bookmark-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}

.bookmark-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.85rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  transition:
    transform 160ms var(--ease-out),
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);
}

.bookmark-item:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.bookmark-badge {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--badge-bg);
  color: var(--rose);
  font-size: 0.74rem;
  font-weight: 600;
}

.bookmark-meta {
  flex: 1;
  min-width: 0;
}

.bookmark-meta strong {
  display: block;
  font-size: 0.88rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bookmark-meta span {
  display: block;
  font-size: 0.72rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bookmark-arrow {
  color: var(--muted);
  font-size: 0.85rem;
  flex-shrink: 0;
  transition:
    transform 160ms var(--ease-out),
    color 160ms var(--ease-out);
}

.bookmark-item:hover .bookmark-arrow {
  color: var(--rose);
  transform: translate(2px, -2px);
}

@media (max-width: 920px) {
  .groups-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .search-panel,
  .group-card {
    padding: 1.25rem 1.2rem;
  }

  .shortcut-hint {
    display: none;
  }

  .bookmark-list {
    grid-template-columns: 1fr;
  }
}
</style>
