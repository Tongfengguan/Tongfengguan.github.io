<script setup lang="ts">
import { computed, onActivated, onDeactivated, onMounted, ref, useTemplateRef } from 'vue'
import { bookmarkGroups, friendLinks, searchEngines } from '../data/siteConfig'

const ENGINE_KEY = 'tfgkk:search-engine'
const engineId = ref(searchEngines[0]?.id ?? 'google')
const query = ref('')
const input = useTemplateRef<HTMLInputElement>('searchInput')
const engine = computed(() => searchEngines.find(e => e.id === engineId.value) ?? searchEngines[0]!)
const focusInput = () => input.value?.focus()

function selectEngine(id: string) {
  engineId.value = id
  try {
    localStorage.setItem(ENGINE_KEY, id)
  } catch {
    // 忽略本地存储限制
  }
  focusInput()
}

function search() {
  const q = query.value.trim()
  if (q)
    window.open(engine.value.searchUrl + encodeURIComponent(q), '_blank', 'noopener,noreferrer')
  else focusInput()
}

// 按 / 聚焦搜索框（输入框内不拦截）
function onSlash(e: KeyboardEvent) {
  const el = document.activeElement
  if (e.key !== '/' || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return
  e.preventDefault()
  focusInput()
}

onMounted(() => {
  try {
    const saved = searchEngines.find(e => e.id === localStorage.getItem(ENGINE_KEY))
    if (saved) engineId.value = saved.id
  } catch {
    // 忽略本地存储限制
  }
})
onActivated(() => window.addEventListener('keydown', onSlash))
onDeactivated(() => window.removeEventListener('keydown', onSlash))
</script>

<template>
  <div class="links-pane">
    <div class="search-box">
      <div class="engine-bar" role="tablist" aria-label="搜索引擎选择">
        <button
          v-for="e in searchEngines"
          :key="e.id"
          type="button"
          role="tab"
          class="engine-tab"
          :aria-selected="engine.id === e.id"
          @click="selectEngine(e.id)"
        >
          {{ e.name }}
        </button>
        <span class="slash-tip mono-num">按 / 聚焦</span>
      </div>
      <form class="search-form" @submit.prevent="search">
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          :placeholder="engine.placeholder"
          :aria-label="`使用 ${engine.name} 搜索`"
          autocomplete="off"
        />
        <button v-if="query" type="button" class="clear-x" aria-label="清空" @click="query = ''">
          ×
        </button>
        <button type="submit" class="go-btn">搜索</button>
      </form>
    </div>

    <!-- 日系目录式收藏表 -->
    <div class="directory-grid">
      <section v-for="group in bookmarkGroups" :key="group.title">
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

    <section aria-labelledby="dir-friends-heading">
      <h2 id="dir-friends-heading" class="pixel-font dir-title">FRIENDS // 友情链接</h2>
      <ul class="friends-list">
        <li v-for="f in friendLinks" :key="f.url">
          <a :href="f.url" target="_blank" rel="noopener noreferrer" class="dir-link">
            <span class="dir-bullet" aria-hidden="true">▸</span>
            <span class="dir-name">{{ f.title }}</span>
            <span class="dir-domain mono-num">{{ f.subtitle }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>
