<script setup lang="ts">
defineProps<{
  name: 'ghost' | 'ribbon' | 'wisp' | 'medal'
  size?: number
}>()
</script>

<template>
  <!-- 拟人形象同款：带腮红的小白幽灵发饰/随从像素图标 -->
  <svg
    v-if="name === 'ghost'"
    :width="size ?? 18"
    :height="size ?? 18"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- 炭灰描边（带呆毛兜帽小尖角） -->
    <path
      fill="#454859"
      d="M6 1h4v1H6zM10 2h3v1h-3zM4 2h2v1H4zM3 3h1v2H3zM11 3h1v2h-1zM2 5h1v8H2zM12 5h1v8h-1zM3 13h2v1H3zM6 13h3v1H6zM10 13h2v1h-2zM5 12h1v1H5zM9 12h1v1H9z"
    />
    <!-- 纯白幽灵身体 -->
    <path
      fill="#ffffff"
      d="M6 2h4v1H6zM4 3h7v2H4zM3 5h9v7H3zM3 12h2v1H3zM6 12h3v1H6zM10 12h2v1h-2z"
    />
    <!-- 银灰衣褶暗部 -->
    <path fill="#dfe3ef" d="M10 3h1v2h-1zM11 5h1v7h-1zM4 12h1v1H4zM8 12h1v1H8z" />
    <!-- 半睁困困眼 -->
    <path fill="#454859" d="M5 7h2v1H5zM9 7h2v1H9zM7 9h1v1H7z" />
    <!-- 蜜桃粉腮红 -->
    <path fill="#f29b94" d="M4 8h1v1H4zM10 8h1v1h-1z" />
  </svg>

  <!-- 拟人形象领口标志性的黑色蝴蝶结像素图标（带白领描边，兼容夜间标题栏对比度） -->
  <svg
    v-else-if="name === 'ribbon'"
    :width="size ?? 17"
    :height="size ?? 17"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- 浅白外衬描边 -->
    <path fill="#eef0f7" d="M1 2h5v2h4V2h5v9h-2v4H9v-3H7v3H3v-4H1z" />
    <!-- 蝴蝶结主体 -->
    <path
      fill="#343644"
      d="M2 3h3v1H2zM11 3h3v1h-3zM2 4h4v5H2zM10 4h4v5h-4zM6 5h4v3H6zM5 8h2v4H5zM9 8h2v4H9zM4 12h2v2H4zM10 12h2v2h-2z"
    />
    <!-- 银灰高光细节 -->
    <path fill="#969cb5" d="M3 5h2v1H3zM11 5h2v1h-2zM7 6h2v1H7z" />
  </svg>

  <!-- 像素小铜牌图标（蓝紫绶带 + 暖铜奖章高光） -->
  <svg
    v-else-if="name === 'medal'"
    :width="size ?? 16"
    :height="size ?? 16"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- 绶带 -->
    <path
      fill="#454859"
      d="M3 1h4v1H3zM9 1h4v1H9zM3 2h1v3H3zM6 2h1v3H6zM9 2h1v3H9zM12 2h1v3h-1zM4 5h8v1H4z"
    />
    <path fill="#6d759c" d="M4 2h2v3H4zM10 2h2v3h-2z" />
    <path fill="#b9c0de" d="M4 2h1v2H4zM10 2h1v2h-1z" />
    <!-- 铜牌外圈描边 -->
    <path
      fill="#5c3a24"
      d="M5 6h6v1H5zM4 7h1v1H4zM11 7h1v1h-1zM3 8h1v4H3zM12 8h1v4h-1zM4 12h1v1H4zM11 12h1v1h-1zM5 13h6v1H5z"
    />
    <!-- 暖铜主体与暗部 -->
    <path fill="#c98252" d="M5 7h6v1H5zM4 8h8v4H4zM5 12h6v1H5z" />
    <path fill="#a96538" d="M9 8h3v4H9zM6 12h5v1H6z" />
    <!-- 星点高光 -->
    <path fill="#fff3e6" d="M6 8h2v1H6zM5 9h1v2H5zM7 9h2v2H7z" />
  </svg>

  <!-- 幽灵小魂火 / 蜜桃微光星点 -->
  <svg
    v-else
    :width="size ?? 16"
    :height="size ?? 16"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <path fill="#454859" d="M7 2h2v2H7zM6 4h4v2H6zM4 6h8v4H4zM5 10h6v2H5zM6 12h4v1H6z" />
    <path fill="#f29b94" d="M7 3h1v2H7zM6 5h4v2H6zM5 7h6v3H5zM6 10h4v2H6z" />
    <path fill="#fff5f4" d="M7 6h2v3H7z" />
  </svg>
</template>
