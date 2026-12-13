<script setup lang="ts">
defineProps<{ name: 'ghost' | 'ribbon' | 'wisp' | 'medal'; size?: number }>()

// 16×16 像素图标：[默认尺寸, [填充色, 路径][]]，按图层顺序绘制
const SPRITES: Record<string, [number, [string, string][]]> = {
  // 带腮红的小白幽灵：炭灰描边 / 纯白身体 / 银灰暗部 / 困困眼 / 蜜桃腮红
  ghost: [
    18,
    [
      [
        '#454859',
        'M6 1h4v1H6zM10 2h3v1h-3zM4 2h2v1H4zM3 3h1v2H3zM11 3h1v2h-1zM2 5h1v8H2zM12 5h1v8h-1zM3 13h2v1H3zM6 13h3v1H6zM10 13h2v1h-2zM5 12h1v1H5zM9 12h1v1H9z',
      ],
      ['#ffffff', 'M6 2h4v1H6zM4 3h7v2H4zM3 5h9v7H3zM3 12h2v1H3zM6 12h3v1H6zM10 12h2v1h-2z'],
      ['#dfe3ef', 'M10 3h1v2h-1zM11 5h1v7h-1zM4 12h1v1H4zM8 12h1v1H8z'],
      ['#454859', 'M5 7h2v1H5zM9 7h2v1H9zM7 9h1v1H7z'],
      ['#f29b94', 'M4 8h1v1H4zM10 8h1v1h-1z'],
    ],
  ],
  // 领口黑色蝴蝶结：浅白外衬 / 主体 / 银灰高光
  ribbon: [
    17,
    [
      ['#eef0f7', 'M1 2h5v2h4V2h5v9h-2v4H9v-3H7v3H3v-4H1z'],
      [
        '#343644',
        'M2 3h3v1H2zM11 3h3v1h-3zM2 4h4v5H2zM10 4h4v5h-4zM6 5h4v3H6zM5 8h2v4H5zM9 8h2v4H9zM4 12h2v2H4zM10 12h2v2h-2z',
      ],
      ['#969cb5', 'M3 5h2v1H3zM11 5h2v1h-2zM7 6h2v1H7z'],
    ],
  ],
  // 小铜牌：绶带 / 外圈描边 / 暖铜主体与暗部 / 星点高光
  medal: [
    16,
    [
      [
        '#454859',
        'M3 1h4v1H3zM9 1h4v1H9zM3 2h1v3H3zM6 2h1v3H6zM9 2h1v3H9zM12 2h1v3h-1zM4 5h8v1H4z',
      ],
      ['#6d759c', 'M4 2h2v3H4zM10 2h2v3h-2z'],
      ['#b9c0de', 'M4 2h1v2H4zM10 2h1v2h-1z'],
      [
        '#5c3a24',
        'M5 6h6v1H5zM4 7h1v1H4zM11 7h1v1h-1zM3 8h1v4H3zM12 8h1v4h-1zM4 12h1v1H4zM11 12h1v1h-1zM5 13h6v1H5z',
      ],
      ['#c98252', 'M5 7h6v1H5zM4 8h8v4H4zM5 12h6v1H5z'],
      ['#a96538', 'M9 8h3v4H9zM6 12h5v1H6z'],
      ['#fff3e6', 'M6 8h2v1H6zM5 9h1v2H5zM7 9h2v2H7z'],
    ],
  ],
  // 幽灵小魂火
  wisp: [
    16,
    [
      ['#454859', 'M7 2h2v2H7zM6 4h4v2H6zM4 6h8v4H4zM5 10h6v2H5zM6 12h4v1H6z'],
      ['#f29b94', 'M7 3h1v2H7zM6 5h4v2H6zM5 7h6v3H5zM6 10h4v2H6z'],
      ['#fff5f4', 'M7 6h2v3H7z'],
    ],
  ],
}
</script>

<template>
  <svg
    :width="size ?? SPRITES[name]![0]"
    :height="size ?? SPRITES[name]![0]"
    viewBox="0 0 16 16"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <path v-for="([fill, d], i) in SPRITES[name]![1]" :key="i" :fill="fill" :d="d" />
  </svg>
</template>
