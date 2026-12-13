<script setup lang="ts">
import { computed } from 'vue'
import PixelSprites from './PixelSprites.vue'
import { competitiveConfig, friendLinks, siteProfile } from '../data/siteConfig'
import { getRatingColor, useCodeforces } from '../composables/useCodeforces'

const emit = defineEmits<{
  navigate: [tab: 'competitive' | 'links']
}>()

const avatarSrc = import.meta.env.BASE_URL + siteProfile.ghostAvatar
const { user, rankMeta, loading } = useCodeforces()

const medalRecords = computed(() => competitiveConfig.xcpcRecords.filter(item => item.isMedal))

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
    <!-- 顶部对话框签名区 -->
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

    <!-- XCPC 获奖高光（点击右侧按钮可跳转至竞赛战绩查看全部 9 场参赛经历） -->
    <section class="spec-section" aria-labelledby="xcpc-heading">
      <div class="section-bar">
        <h2 id="xcpc-heading" class="pixel-font">XCPC // 参赛经历</h2>
        <button
          type="button"
          class="medal-summary pixel-font"
          @click="emit('navigate', 'competitive')"
        >
          <PixelSprites name="medal" :size="14" />
          <span>
            铜牌 × {{ medalRecords.length }} · 全部 {{ competitiveConfig.xcpcRecords.length }} 场 →
          </span>
        </button>
      </div>

      <ul class="xcpc-list">
        <li v-for="item in medalRecords" :key="item.id" class="xcpc-card is-medal">
          <div class="xcpc-top">
            <span class="xcpc-badge pixel-font is-bronze">
              <PixelSprites name="medal" :size="13" />
              <span>{{ item.badge }}</span>
            </span>

            <strong class="xcpc-title" :title="item.contest">{{ item.shortTitle }}</strong>
            <span class="xcpc-city">{{ item.city }}</span>
            <span class="xcpc-rank mono-num" :title="item.allRankText">
              Rk. {{ item.rankText }}
            </span>
          </div>

          <div class="xcpc-bottom">
            <span class="xcpc-team">「{{ item.team }}」</span>
            <time class="xcpc-date mono-num">{{ item.date }}</time>
          </div>
        </li>
      </ul>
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

    <!-- 友情链接 -->
    <section class="spec-section" aria-labelledby="friends-heading">
      <div class="section-bar">
        <h2 id="friends-heading" class="pixel-font">FRIENDS // 友情链接</h2>
      </div>

      <div class="friends-strip">
        <a
          v-for="friend in friendLinks"
          :key="friend.url"
          :href="friend.url"
          target="_blank"
          rel="noopener noreferrer"
          class="contact-cell"
        >
          <div class="contact-top">
            <strong>{{ friend.title }}</strong>
            <span aria-hidden="true">↗</span>
          </div>
          <span class="mono-num">{{ friend.subtitle }}</span>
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
  font-weight: 500;
  color: var(--muted);
}

.speech-copy {
  font-size: 0.95rem;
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
  font-weight: 600;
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

.medal-summary {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 1px 7px;
  border: 1px solid var(--bronze-border);
  border-radius: 3px;
  background: var(--bronze-soft);
  color: var(--bronze);
  font-size: 0.7rem;
  transition: border-color 140ms ease;
}

.medal-summary:hover {
  border-color: var(--bronze);
}

.xcpc-list {
  list-style: none;
  margin-top: 0.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.46rem;
}

.xcpc-card {
  padding: 0.56rem 0.75rem;
  border: 1.5px solid var(--win-border-light);
  border-radius: 4px;
  background: var(--win-sub);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  transition:
    border-color 140ms ease,
    background-color 140ms ease;
}

.xcpc-card:hover {
  border-color: var(--win-border);
  background: var(--win-hover);
}

.xcpc-card.is-medal {
  border-color: var(--bronze-border);
  background: var(--bronze-soft);
}

.xcpc-card.is-medal:hover {
  border-color: var(--bronze);
}

.xcpc-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.xcpc-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 1px 6px;
  border-radius: 2px;
  border: 1px solid var(--win-border-light);
  background: var(--win-bg);
  color: var(--ink-soft);
  font-size: 0.69rem;
  line-height: 1.35;
}

.xcpc-badge.is-bronze {
  border-color: var(--bronze-border);
  background: var(--win-bg);
  color: var(--bronze);
  font-weight: 600;
}

.xcpc-title {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink);
}

.xcpc-city {
  padding: 0 5px;
  border-radius: 2px;
  background: var(--blue-soft);
  color: var(--blue-deep);
  font-size: 0.71rem;
}

.xcpc-rank {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.xcpc-card.is-medal .xcpc-rank {
  color: var(--bronze);
}

.xcpc-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.6rem;
  font-size: 0.77rem;
}

.xcpc-team {
  font-weight: 600;
  color: var(--blue-deep);
}

.xcpc-date {
  margin-left: auto;
  font-size: 0.71rem;
  color: var(--muted);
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
  gap: 0.5rem;
  font-size: 0.86rem;
}

.contact-top strong {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.friends-strip {
  margin-top: 0.65rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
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
  .contact-strip,
  .friends-strip {
    grid-template-columns: 1fr;
  }
}
</style>
