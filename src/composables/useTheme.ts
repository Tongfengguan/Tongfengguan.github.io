import { onMounted, ref } from 'vue'

export type Theme = 'light' | 'dark'

const themeRef = ref<Theme>('light')
let initialized = false

function isTheme(value: string | null | undefined): value is Theme {
  return value === 'light' || value === 'dark'
}

export function useTheme() {
  function apply(next: Theme, persist = true) {
    themeRef.value = next
    document.documentElement.dataset.theme = next
    document
      .querySelector<HTMLMetaElement>('#theme-color')
      ?.setAttribute('content', next === 'light' ? '#fdf8f7' : '#15111f')
    if (persist) {
      try {
        localStorage.setItem('tfgkk:theme', next)
      } catch {
        // 忽略无痕模式下的存储限制
      }
    }
  }

  function toggle() {
    apply(themeRef.value === 'light' ? 'dark' : 'light')
  }

  onMounted(() => {
    if (initialized) return
    initialized = true
    const current = document.documentElement.dataset.theme
    apply(isTheme(current) ? current : 'light', false)
  })

  return { theme: themeRef, toggle }
}
