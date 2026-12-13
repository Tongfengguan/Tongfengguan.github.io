<script setup lang="ts">
import { computed, onActivated, onDeactivated, onMounted, ref, useTemplateRef } from 'vue'
import { bookmarkGroups, friendLinks, searchEngines } from '../data/siteConfig'

const ENGINE_STORAGE_KEY = 'tfgkk:search-engine'

const selectedEngineId = ref(searchEngines[0]?.id ?? 'google')
const query = ref('')
const inputRef = useTemplateRef<HTMLInputElement>('searchInput')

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
  window.open(
    currentEngine.value.searchUrl + encodeURIComponent(trimmed),
    '_blank',
    'noopener,noreferrer'
  )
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
})

onActivated(() => {
  window.addEventListener('keydown', handleSlashShortcut)
})

onDeactivated(() => {
  window.removeEventListener('keydown', handleSlashShortcut)
})
</script>

<template>
  <div class="links-pane">
    <!-- 干净利落的复古搜索框 -->
    <div class="search-box">
      <div class="engine-bar" role="tablist" aria-label="搜索引擎选择">
        <button
          v-for="engine in searchEngines"
          :key="engine.id"
          type="button"
          role="tab"
          class="engine-tab"
          :aria-selected="currentEngine.id === engine.id"
          @click="selectEngine(engine.id)"
        >
          {{ engine.name }}
        </button>
        <span class="slash-tip mono-num">按 / 聚焦</span>
      </div>

      <form class="search-form" @submit.prevent="handleSearch">
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          :placeholder="currentEngine.placeholder"
          :aria-label="`使用 ${currentEngine.name} 搜索`"
          autocomplete="off"
        />
        <button v-if="query" type="button" class="clear-x" aria-label="清空" @click="query = ''">
          ×
        </button>
        <button type="submit" class="go-btn">搜索</button>
      </form>
    </div>

    <!-- 清爽无假图标的日系目录式收藏表 -->
    <div class="directory-grid">
      <section v-for="group in bookmarkGroups" :key="group.title" class="dir-group">
        <h2 class="pixel-font dir-title">{{ group.title }}</h2>
        <ul class="dir-list">
          <li v-for="item in group.items" :key="item.url">
            <a :href="item.url" target="_blank" rel="noopener noreferrer" class="dir-link">
              <span class="dir-bullet" aria-hidden="true">▸</span>
              <span class="dir-name">{{ item.title }}</span>
              <span class="dir-domain mono-num">{{ item.detail }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>

    <!-- 友情链接专区 -->
    <section class="friends-section" aria-labelledby="dir-friends-heading">
      <h2 id="dir-friends-heading" class="pixel-font dir-title">FRIENDS // 友情链接</h2>
      <ul class="friends-list">
        <li v-for="friend in friendLinks" :key="friend.url">
          <a :href="friend.url" target="_blank" rel="noopener noreferrer" class="dir-link">
            <span class="dir-bullet" aria-hidden="true">▸</span>
            <span class="dir-name">{{ friend.title }}</span>
            <span class="dir-domain mono-num">{{ friend.subtitle }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.links-pane {
  display: flex;
  flex-direction: column;
  gap: 1.3rem;
  animation: pane-in 200ms ease both;
}

.search-box {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.engine-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.engine-tab {
  padding: 0.24rem 0.68rem;
  border: 1.5px solid var(--win-border-light);
  border-radius: 3px;
  background: var(--win-sub);
  font-size: 0.78rem;
  color: var(--ink-soft);
  transition:
    border-color 140ms ease,
    background-color 140ms ease,
    color 140ms ease;
}

.engine-tab:hover {
  border-color: var(--win-border);
  color: var(--ink);
}

.engine-tab[aria-selected='true'] {
  background: var(--blue);
  border-color: var(--blue);
  color: #ffffff;
  font-weight: 600;
}

.slash-tip {
  margin-left: auto;
  font-size: 0.71rem;
  color: var(--muted);
}

.search-form {
  display: flex;
  align-items: stretch;
  border: 2px solid var(--win-border);
  border-radius: 4px;
  background: var(--win-sub);
  overflow: hidden;
}

.search-form:focus-within {
  border-color: var(--blue);
  background: var(--win-bg);
}

.search-form input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  padding: 0.58rem 0.85rem;
  font-size: 0.9rem;
  color: var(--ink);
}

.search-form input::placeholder {
  color: var(--muted);
}

.search-form input:focus {
  outline: none;
}

.search-form input::-webkit-search-cancel-button {
  display: none;
}

.clear-x {
  padding: 0 0.65rem;
  color: var(--muted);
  font-size: 1.05rem;
}

.clear-x:hover {
  color: var(--cherry);
}

.go-btn {
  padding: 0 1.15rem;
  border-left: 2px solid var(--win-border);
  background: var(--blue-soft);
  color: var(--blue-deep);
  font-size: 0.84rem;
  font-weight: 600;
  transition:
    background-color 140ms ease,
    color 140ms ease;
}

.go-btn:hover {
  background: var(--blue);
  color: #ffffff;
}

.directory-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.2rem 1.6rem;
}

.friends-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 1.6rem;
}

.dir-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--blue-deep);
  padding-bottom: 0.38rem;
  border-bottom: 1.5px solid var(--win-border);
}

.dir-list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.dir-link {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  min-width: 0;
  padding: 0.46rem 0.25rem;
  border-bottom: 1px dashed var(--line);
  font-size: 0.86rem;
  transition: background-color 120ms ease;
}

.dir-link:hover {
  background: var(--win-hover);
}

.dir-bullet {
  font-size: 0.72rem;
  color: var(--blue);
  transition:
    transform 120ms ease,
    color 120ms ease;
}

.dir-link:hover .dir-bullet {
  color: var(--cherry);
  transform: translateX(2px);
}

.dir-name {
  flex-shrink: 0;
  white-space: nowrap;
  font-weight: 500;
  color: var(--ink);
}

.dir-domain {
  margin-left: auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.72rem;
  color: var(--muted);
}

@media (max-width: 640px) {
  .slash-tip {
    display: none;
  }

  .directory-grid,
  .friends-list {
    grid-template-columns: 1fr;
  }
}
</style>
