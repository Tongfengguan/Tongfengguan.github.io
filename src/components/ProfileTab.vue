<script setup lang="ts">
import { computed } from 'vue'
import PixelSprites from './PixelSprites.vue'
import { siteProfile } from '../data/siteConfig'
import { getRatingColor, useCodeforces } from '../composables/useCodeforces'

const emit = defineEmits<{
  navigate: [tab: 'competitive' | 'links']
}>()

const avatarSrc = import.meta.env.BASE_URL + siteProfile.ghostAvatar
const { user, rankMeta, loading } = useCodeforces()

// 计算距离下一个 CF 段位的像素进度（10 格）
const tierProgress = computed(() => {
  const r = user.value?.rating
  if (r == null) return { filled: 0, nextLabel: '待同步' }
  const tiers = [0, 1200, 1400, 1600, 1900, 2100, 2400, 3000]
  for (let i = 0; i < tiers.length - 1; i++) {
    const low = tiers[i]!
    const high = tiers[i + 1]!
    if (r < high) {
      const ratio = Math.max(0.08, Math.min(1, (r - low) / (high - low)))
      return {
        filled: Math.round(ratio * 10),
        nextLabel: `NEXT ${high}`,
      }
    }
  }
  return { filled: 10, nextLabel: 'MAX' }
})
</script>

<template>
  <div class="about-pane">
    <!-- 顶部像素对话框签名区 -->
    <div class="speech-row">
      <div class="ghost-box">
        <img
          :src="avatarSrc"
          :alt="`${siteProfile.name} 小幽灵头像`"
          width="62"
          height="62"
          decoding="async"
        />
      </div>

      <div class="speech-bubble" role="note" aria-label="个人签名">
        <div class="speech-head">
          <span class="pixel-font speaker-tag">{{ siteProfile.name }}</span>
          <span class="pixel-font msg-hint">MESSAGE.TXT</span>
        </div>
        <p class="speech-copy">{{ siteProfile.bio }}</p>
      </div>
    </div>

    <!-- 干净日系横线档案表 -->
    <section class="spec-section" aria-labelledby="spec-heading">
      <div class="section-bar">
        <h2 id="spec-heading" class="pixel-font">PROFILE // 基本信息</h2>
      </div>

      <dl class="spec-table">
        <div v-for="row in siteProfile.specs" :key="row.label" class="spec-row">
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      </dl>
    </section>

    <!-- Codeforces 状态速览条 -->
    <section class="spec-section" aria-labelledby="cf-quick-heading">
      <div class="section-bar">
        <h2 id="cf-quick-heading" class="pixel-font">COMPETITIVE // 竞赛状态</h2>
        <button type="button" class="inline-jump" @click="emit('navigate', 'competitive')">
          打开战绩面板 →
        </button>
      </div>

      <button type="button" class="cf-strip" @click="emit('navigate', 'competitive')">
        <div class="cf-strip-main">
          <PixelSprites name="ghost" :size="18" />
          <span class="mono-num cf-handle">Codeforces · tfgkk</span>
          <strong
            v-if="user?.rating != null"
            class="mono-num cf-rating"
            :style="{ color: getRatingColor(user.rating) }"
          >
            {{ user.rating }}
          </strong>
          <span v-if="user?.rating != null" class="cf-rank">{{ rankMeta.label }}</span>
          <span v-else class="cf-rank">
            {{ loading ? '同步中...' : '点击查看详情' }}
          </span>
        </div>

        <div class="cf-strip-meter">
          <span class="mini-segs" aria-hidden="true">
            <i
              v-for="n in 10"
              :key="n"
              class="m-seg"
              :class="{ 'is-filled': n <= tierProgress.filled }"
            />
          </span>
          <span class="pixel-font next-tier">{{ tierProgress.nextLabel }}</span>
        </div>
      </button>
    </section>

    <!-- 社交与联络方式 -->
    <section class="spec-section" aria-labelledby="contact-heading">
      <div class="section-bar">
        <h2 id="contact-heading" class="pixel-font">CONTACT // 联络与主页</h2>
      </div>

      <div class="contact-strip">
        <a
          v-for="item in siteProfile.socials"
          :key="item.title"
          :href="item.url"
          :target="item.url.startsWith('http') ? '_blank' : undefined"
          :rel="item.url.startsWith('http') ? 'noopener noreferrer' : undefined"
          class="contact-cell"
        >
          <div class="contact-top">
            <strong>{{ item.title }}</strong>
            <span aria-hidden="true">↗</span>
          </div>
          <span class="mono-num">{{ item.subtitle }}</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-pane {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
  animation: pane-in 200ms ease both;
}

.speech-row {
  display: flex;
  align-items: stretch;
  gap: 0.95rem;
}

.ghost-box {
  width: 76px;
  flex-shrink: 0;
  padding: 5px;
  border: 1.5px solid var(--win-border);
  border-radius: 4px;
  background: var(--win-sub);
  display: grid;
  place-items: center;
}

.ghost-box img {
  width: 62px;
  height: 62px;
  border-radius: 3px;
  background: #ffffff;
  object-fit: cover;
}

.speech-bubble {
  position: relative;
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1.5px solid var(--win-border);
  border-radius: 4px;
  background: var(--win-sub);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.35rem;
}

.speech-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.speaker-tag {
  display: inline-block;
  padding: 1px 7px;
  background: var(--blue);
  color: #ffffff;
  border-radius: 2px;
  font-size: 0.72rem;
}

.msg-hint {
  font-size: 0.68rem;
  color: var(--muted);
}

.speech-copy {
  font-size: 0.96rem;
  color: var(--ink);
}

.section-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.42rem;
  border-bottom: 1.5px solid var(--win-border);
}

.section-bar h2 {
  font-size: 0.78rem;
  font-weight: 400;
  color: var(--blue-deep);
}

.inline-jump {
  font-size: 0.78rem;
  color: var(--blue);
}

.inline-jump:hover {
  color: var(--cherry);
}

.spec-table {
  display: flex;
  flex-direction: column;
}

.spec-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 0.8rem;
  padding: 0.46rem 0.2rem;
  border-bottom: 1px dashed var(--line);
  font-size: 0.86rem;
}

.spec-row dt {
  color: var(--muted);
}

.spec-row dd {
  color: var(--ink);
  font-weight: 500;
}

.cf-strip {
  margin-top: 0.65rem;
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.72rem 0.9rem;
  border: 1.5px solid var(--win-border-light);
  border-radius: 4px;
  background: var(--win-sub);
  text-align: left;
  transition:
    border-color 140ms ease,
    background-color 140ms ease;
}

.cf-strip:hover {
  border-color: var(--win-border);
  background: var(--win-hover);
}

.cf-strip-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.cf-handle {
  font-size: 0.84rem;
  font-weight: 600;
}

.cf-rating {
  font-size: 0.95rem;
  font-weight: 700;
}

.cf-rank {
  font-size: 0.78rem;
  color: var(--ink-soft);
}

.cf-strip-meter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mini-segs {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--win-border-light);
  background: var(--win-bg);
}

.m-seg {
  width: 5px;
  height: 8px;
  background: var(--line);
}

.m-seg.is-filled {
  background: var(--blue);
}

.next-tier {
  font-size: 0.68rem;
  color: var(--muted);
  white-space: nowrap;
}

.contact-strip {
  margin-top: 0.65rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.contact-cell {
  padding: 0.65rem 0.8rem;
  border: 1.5px solid var(--win-border-light);
  border-radius: 4px;
  background: var(--win-sub);
  transition:
    border-color 140ms ease,
    background-color 140ms ease;
}

.contact-cell:hover {
  border-color: var(--win-border);
  background: var(--win-hover);
}

.contact-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.86rem;
}

.contact-top span {
  color: var(--muted);
  font-size: 0.8rem;
}

.contact-cell:hover .contact-top span {
  color: var(--cherry);
}

.contact-cell > span {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.73rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 640px) {
  .contact-strip {
    grid-template-columns: 1fr;
  }
}
</style>
