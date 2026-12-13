<script setup lang="ts">
import { computed } from 'vue'
import PixelSprites from './PixelSprites.vue'
import { competitiveConfig, friendLinks, siteProfile } from '../data/siteConfig'
import { TIERS, getRatingColor, useCodeforces } from '../composables/useCodeforces'

const emit = defineEmits<{ navigate: [tab: 'competitive' | 'links'] }>()
const openCompetitive = () => emit('navigate', 'competitive')
const avatarSrc = import.meta.env.BASE_URL + siteProfile.ghostAvatar
const { user, rankMeta, loading } = useCodeforces()
const { xcpcRecords } = competitiveConfig
const medals = xcpcRecords.filter(r => r.isMedal)
const linkSections = [
  { id: 'contact', title: 'CONTACT // 联络与主页', items: siteProfile.socials },
  { id: 'friends', title: 'FRIENDS // 友情链接', items: friendLinks },
]

// 距离下一个 CF 段位的像素进度（10 格）
const tierProgress = computed(() => {
  const r = user.value?.rating
  if (r == null) return { filled: 0, nextLabel: '待同步' }
  const tiers = [0, ...TIERS, 3000]
  const i = tiers.findIndex((high, k) => k > 0 && r < high)
  if (i < 0) return { filled: 10, nextLabel: 'MAX' }
  const low = tiers[i - 1]!,
    high = tiers[i]!
  return {
    filled: Math.round(Math.max(0.08, Math.min(1, (r - low) / (high - low))) * 10),
    nextLabel: `NEXT ${high}`,
  }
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

    <!-- 日系横线档案表 -->
    <section aria-labelledby="spec-heading">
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

    <!-- XCPC 获奖高光（按钮跳转至竞赛战绩查看全部参赛经历） -->
    <section aria-labelledby="xcpc-heading">
      <div class="section-bar">
        <h2 id="xcpc-heading" class="pixel-font">XCPC // 参赛经历</h2>
        <button type="button" class="medal-summary pixel-font" @click="openCompetitive">
          <PixelSprites name="medal" :size="14" />
          <span>铜牌 × {{ medals.length }} · 全部 {{ xcpcRecords.length }} 场 →</span>
        </button>
      </div>
      <ul class="xcpc-list">
        <li v-for="item in medals" :key="item.date" class="xcpc-card">
          <div class="xcpc-top">
            <span class="xcpc-badge pixel-font">
              <PixelSprites name="medal" :size="13" />
              <span>{{ item.badge }}</span>
            </span>
            <strong class="xcpc-title" :title="item.contest">{{ item.shortTitle }}</strong>
            <span class="xcpc-city">{{ item.city }}</span>
            <span class="xcpc-rank mono-num" :title="item.allRankText"
              >Rk. {{ item.rankText }}</span
            >
          </div>
          <div class="xcpc-bottom">
            <span class="xcpc-team">「{{ item.team }}」</span>
            <time class="xcpc-date mono-num">{{ item.date }}</time>
          </div>
        </li>
      </ul>
    </section>

    <!-- Codeforces 状态速览条 -->
    <section aria-labelledby="cf-quick-heading">
      <div class="section-bar">
        <h2 id="cf-quick-heading" class="pixel-font">COMPETITIVE // 竞赛状态</h2>
        <button type="button" class="inline-jump" @click="openCompetitive">打开战绩面板 →</button>
      </div>
      <button type="button" class="cf-strip card" @click="openCompetitive">
        <div class="cf-strip-main">
          <PixelSprites name="ghost" :size="18" />
          <span class="mono-num cf-handle">Codeforces · tfgkk</span>
          <template v-if="user?.rating != null">
            <strong class="mono-num cf-rating" :style="{ color: getRatingColor(user.rating) }">{{
              user.rating
            }}</strong>
            <span class="cf-rank">{{ rankMeta.label }}</span>
          </template>
          <span v-else class="cf-rank">{{ loading ? '同步中...' : '点击查看详情' }}</span>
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

    <!-- 联络方式 & 友情链接 -->
    <section v-for="sec in linkSections" :key="sec.id" :aria-labelledby="`${sec.id}-heading`">
      <div class="section-bar">
        <h2 :id="`${sec.id}-heading`" class="pixel-font">{{ sec.title }}</h2>
      </div>
      <div :class="`${sec.id}-strip`">
        <a
          v-for="item in sec.items"
          :key="item.url"
          :href="item.url"
          class="contact-cell card"
          :target="item.url.startsWith('http') ? '_blank' : undefined"
          :rel="item.url.startsWith('http') ? 'noopener noreferrer' : undefined"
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
