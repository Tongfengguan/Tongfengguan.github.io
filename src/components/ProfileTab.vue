<script setup lang="ts">
import { siteProfile } from '../data/siteConfig'
import { getRatingColor, useCodeforces } from '../composables/useCodeforces'

const emit = defineEmits<{
  navigate: [tab: 'competitive' | 'links']
}>()

const avatarSrc = import.meta.env.BASE_URL + siteProfile.avatar
const { user, rankMeta, loading } = useCodeforces()
</script>

<template>
  <section class="profile-tab" aria-labelledby="profile-heading">
    <!-- 主角色档案卡 -->
    <article class="glass-panel hero-card">
      <div class="hero-ornament" aria-hidden="true">✦ WITCH DIARY · ARCHIVE ✦</div>

      <div class="hero-grid">
        <div class="portrait-column">
          <div class="avatar-halo">
            <img :src="avatarSrc" :alt="`${siteProfile.name} 的头像`" width="136" height="136" />
          </div>
          <span class="status-pill">
            <i class="status-dot" aria-hidden="true" />
            {{ siteProfile.statusText }}
          </span>
        </div>

        <div class="story-column">
          <span class="chapter-tag">{{ siteProfile.chapterTitle }}</span>

          <div class="title-row">
            <h1 id="profile-heading">{{ siteProfile.name }}</h1>
            <span class="handle-badge mono-num">{{ siteProfile.handle }}</span>
          </div>

          <ul class="tag-row" aria-label="个人标签">
            <li v-for="tag in siteProfile.tags" :key="tag">
              <span aria-hidden="true">✦</span> {{ tag }}
            </li>
          </ul>

          <!-- Galgame 对话框签名气泡 -->
          <div class="dialogue-box" role="note" aria-label="个人签名">
            <span class="dialogue-speaker">{{ siteProfile.name }}</span>
            <p class="dialogue-text">「{{ siteProfile.bio }}」</p>
            <span class="dialogue-caret" aria-hidden="true">▾</span>
          </div>
        </div>
      </div>
    </article>

    <!-- 下方双栏展示：角色状态速览 + 社交联络卡 -->
    <div class="sub-grid">
      <article class="glass-panel dossier-card" aria-labelledby="dossier-title">
        <div class="card-head">
          <h2 id="dossier-title"><span aria-hidden="true">❖</span> 状态与档案</h2>
          <span class="card-caption">Character Status</span>
        </div>

        <dl class="attribute-list">
          <div v-for="attr in siteProfile.attributes" :key="attr.label" class="attribute-item">
            <dt>{{ attr.label }}</dt>
            <dd>{{ attr.value }}</dd>
          </div>
        </dl>

        <!-- Codeforces 实时段位速览条 -->
        <button type="button" class="cf-mini-banner" @click="emit('navigate', 'competitive')">
          <div class="cf-mini-left">
            <span class="cf-mini-badge mono-num">CF</span>
            <div>
              <span class="cf-mini-label">Codeforces 实时战绩</span>
              <strong
                class="cf-mini-value mono-num"
                :style="{ color: getRatingColor(user?.rating) }"
              >
                <template v-if="user?.rating != null">
                  {{ user.rating }} · {{ rankMeta.label }}
                </template>
                <template v-else-if="loading">正在同步战绩...</template>
                <template v-else>{{ siteProfile.handle.replace('@', '') }} · 点击查看面板</template>
              </strong>
            </div>
          </div>
          <span class="cf-mini-go">查看详情 →</span>
        </button>
      </article>

      <article class="glass-panel social-card" aria-labelledby="social-title">
        <div class="card-head">
          <h2 id="social-title"><span aria-hidden="true">✧</span> 联络与足迹</h2>
          <span class="card-caption">Elsewhere</span>
        </div>

        <ul class="social-list">
          <li v-for="item in siteProfile.socials" :key="item.title">
            <a
              :href="item.url"
              :target="item.url.startsWith('http') ? '_blank' : undefined"
              :rel="item.url.startsWith('http') ? 'noopener noreferrer' : undefined"
              class="social-link"
            >
              <span class="social-icon" aria-hidden="true">
                <svg v-if="item.icon === 'github'" viewBox="0 0 24 24">
                  <path
                    d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
                  />
                </svg>
                <svg v-else-if="item.icon === 'codeforces'" viewBox="0 0 24 24">
                  <rect x="3" y="10" width="4.5" height="10" rx="1.2" />
                  <rect x="9.75" y="4" width="4.5" height="16" rx="1.2" />
                  <rect x="16.5" y="13" width="4.5" height="7" rx="1.2" />
                </svg>
                <svg v-else viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
                </svg>
              </span>

              <div class="social-meta">
                <strong>{{ item.title }}</strong>
                <span class="mono-num">{{ item.subtitle }}</span>
              </div>

              <span class="social-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
.profile-tab {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
  animation: panel-enter 320ms var(--ease-out) both;
}

.hero-card {
  position: relative;
  padding: clamp(1.75rem, 3.8vw, 2.75rem);
  overflow: hidden;
}

.hero-ornament {
  position: absolute;
  top: 1.15rem;
  right: 1.5rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  color: var(--subtle);
  pointer-events: none;
}

.hero-grid {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: clamp(1.6rem, 3.6vw, 2.8rem);
  align-items: center;
}

.portrait-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.95rem;
}

.avatar-halo {
  position: relative;
  width: 152px;
  height: 152px;
  padding: 8px;
  border-radius: 38px;
  background: var(--badge-bg);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-float);
  display: grid;
  place-items: center;
}

.avatar-halo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.86);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.34rem 0.85rem;
  border-radius: var(--radius-pill);
  background: var(--glass-strong);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  color: var(--ink-soft);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 3px var(--mint-soft);
}

.story-column {
  min-width: 0;
}

.chapter-tag {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--rose);
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
  margin-top: 0.3rem;
}

.title-row h1 {
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.handle-badge {
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-pill);
  background: var(--lavender-soft);
  color: var(--lavender);
  font-size: 0.8rem;
  font-weight: 500;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  list-style: none;
  margin-top: 0.95rem;
}

.tag-row li {
  padding: 0.3rem 0.78rem;
  border-radius: var(--radius-pill);
  background: var(--glass-strong);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  color: var(--ink-soft);
}

.tag-row li span {
  color: var(--rose);
  margin-right: 0.2rem;
}

/* Galgame 对话框气泡 */
.dialogue-box {
  position: relative;
  margin-top: 1.65rem;
  padding: 1.35rem 1.45rem 1.25rem;
  border-radius: var(--radius-lg);
  background: var(--dialogue-bg);
  border: 1px solid var(--border-strong);
  box-shadow: var(--inner-glow);
}

.dialogue-speaker {
  position: absolute;
  top: -0.78rem;
  left: 1.15rem;
  padding: 0.18rem 0.85rem;
  border-radius: var(--radius-pill);
  background: var(--nameplate-bg);
  color: var(--nameplate-ink);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  box-shadow: 0 4px 12px rgba(180, 96, 152, 0.28);
}

.dialogue-text {
  font-size: 1.02rem;
  color: var(--ink);
  line-height: 1.75;
}

.dialogue-caret {
  position: absolute;
  right: 1rem;
  bottom: 0.65rem;
  font-size: 0.82rem;
  color: var(--rose);
  opacity: 0.78;
}

.sub-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 1.35rem;
}

.dossier-card,
.social-card {
  padding: 1.55rem 1.65rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.2rem;
}

.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}

.card-head h2 {
  font-size: 1.05rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.card-head h2 span {
  color: var(--rose);
}

.card-caption {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--subtle);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.attribute-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.attribute-item {
  padding: 0.8rem 0.95rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
}

.attribute-item dt {
  font-size: 0.73rem;
  color: var(--muted);
}

.attribute-item dd {
  margin-top: 0.22rem;
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ink);
}

.cf-mini-banner {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: var(--glass-strong);
  border: 1px solid var(--border);
  text-align: left;
  transition:
    transform 180ms var(--ease-out),
    border-color 180ms var(--ease-out),
    background-color 180ms var(--ease-out);
}

.cf-mini-banner:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.cf-mini-left {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.cf-mini-badge {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--rose-soft);
  color: var(--rose);
  font-weight: 600;
  font-size: 0.8rem;
}

.cf-mini-label {
  display: block;
  font-size: 0.73rem;
  color: var(--muted);
}

.cf-mini-value {
  display: block;
  font-size: 0.9rem;
  margin-top: 0.1rem;
}

.cf-mini-go {
  font-size: 0.8rem;
  color: var(--rose);
  font-weight: 500;
  white-space: nowrap;
}

.social-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.social-link {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  background: var(--glass-soft);
  border: 1px solid var(--border);
  transition:
    transform 180ms var(--ease-out),
    border-color 180ms var(--ease-out),
    background-color 180ms var(--ease-out);
}

.social-link:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  background: var(--glass-hover);
}

.social-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--badge-bg);
  color: var(--rose);
}

.social-icon svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.social-meta {
  flex: 1;
  min-width: 0;
}

.social-meta strong {
  display: block;
  font-size: 0.92rem;
  font-weight: 600;
}

.social-meta span {
  display: block;
  font-size: 0.76rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.social-arrow {
  color: var(--muted);
  font-size: 0.95rem;
  transition:
    transform 180ms var(--ease-out),
    color 180ms var(--ease-out);
}

.social-link:hover .social-arrow {
  color: var(--rose);
  transform: translate(2px, -2px);
}

@media (max-width: 860px) {
  .sub-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .hero-ornament {
    display: none;
  }

  .hero-grid {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .title-row,
  .tag-row {
    justify-content: center;
  }

  .dialogue-box {
    text-align: left;
  }

  .attribute-list {
    grid-template-columns: 1fr;
  }
}
</style>
