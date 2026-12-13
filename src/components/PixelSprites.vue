<script setup lang="ts">
defineProps<{
  name: 'bunny' | 'cherry' | 'heart'
  size?: number
}>()
</script>

<template>
  <!-- 复刻插画背景显示器中的像素小兔 -->
  <svg
    v-if="name === 'bunny'"
    :width="size ?? 18"
    :height="size ?? 18"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- 蓝色像素描边 -->
    <path fill="#5282ad" d="M3 1h3v5H3zM10 1h3v5h-3zM2 6h12v8H2zM3 14h10v1H3z" />
    <!-- 纯白兔耳与脸颊 -->
    <path fill="#ffffff" d="M4 2h1v5H4zM11 2h1v5h-1zM3 7h10v7H3z" />
    <!-- 兔耳内侧淡粉与腮红 -->
    <path fill="#f7b7cd" d="M4 4h1v2H4zM11 4h1v2h-1zM3 11h2v1H3zM11 11h2v1h-2z" />
    <!-- 像素眼睛 -->
    <path fill="#355b80" d="M5 9h1v2H5zM10 9h1v2h-1z" />
  </svg>

  <!-- 复刻插画背景显示器中的像素双樱桃 -->
  <svg
    v-else-if="name === 'cherry'"
    :width="size ?? 18"
    :height="size ?? 18"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <!-- 果梗与叶片 -->
    <path fill="#5282ad" d="M8 2h4v2H8zM7 4h2v2H7zM5 6h2v3H5zM10 4h2v5h-2z" />
    <path fill="#88c9e8" d="M9 2h3v1H9z" />
    <!-- 左樱桃 -->
    <path fill="#5282ad" d="M2 8h6v6H2z" />
    <path fill="#f288ad" d="M3 9h4v4H3z" />
    <path fill="#ffffff" d="M3 9h1v1H3z" />
    <!-- 右樱桃 -->
    <path fill="#5282ad" d="M8 9h6v6H8z" />
    <path fill="#f288ad" d="M9 10h4v4H9z" />
    <path fill="#ffffff" d="M9 10h1v1H9z" />
  </svg>

  <!-- 水色像素爱心 -->
  <svg
    v-else
    :width="size ?? 16"
    :height="size ?? 16"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <path
      fill="#5282ad"
      d="M3 3h3v1H3zM10 3h3v1h-3zM2 4h5v1H2zM9 4h5v1H9zM1 5h14v4H1zM2 9h12v2H2zM4 11h8v1H4zM6 12h4v1H6zM7 13h2v1H7z"
    />
    <path
      fill="#8cc7f0"
      d="M3 4h3v1H3zM10 4h3v1h-3zM2 5h12v4H2zM3 9h10v2H3zM5 11h6v1H5zM7 12h2v1H7z"
    />
    <path fill="#ffffff" d="M3 5h2v2H3z" />
  </svg>
</template>
