import { onMounted, ref } from 'vue'

type Theme = 'light' | 'dark'
const theme = ref<Theme>('light')
let initialized = false

function apply(next: Theme, persist = true) {
  theme.value = next
  document.documentElement.dataset.theme = next
  document
    .querySelector('#theme-color')
    ?.setAttribute('content', next === 'light' ? '#f4f3ef' : '#141620')
  if (!persist) return
  try {
    localStorage.setItem('tfgkk:theme', next)
  } catch {
    // 忽略无痕模式下的本地存储限制
  }
}

/** 日间 / 夜间主题控制（初始值由 index.html 内联脚本写入 data-theme） */
export function useTheme() {
  onMounted(() => {
    if (initialized) return
    initialized = true
    apply(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', false)
  })
  return { theme, toggle: () => apply(theme.value === 'light' ? 'dark' : 'light') }
}
