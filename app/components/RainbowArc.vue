<script setup lang="ts">
/**
 * The rainbow arc from the campaign posters: two concentric arches of six
 * hand-painted bands. It is purely decorative, so it is hidden from assistive
 * technology.
 */
withDefaults(defineProps<{
  /** Rendered width in CSS pixels; the SVG scales fluidly within it. */
  width?: number
  /** Draw the arc behind content instead of above it. */
  faded?: boolean
}>(), {
  width: 520,
  faded: false,
})

const bands = [
  { color: 'var(--color-rainbow-red)', radius: 220 },
  { color: 'var(--color-rainbow-orange)', radius: 196 },
  { color: 'var(--color-rainbow-yellow)', radius: 172 },
  { color: 'var(--color-rainbow-green)', radius: 148 },
  { color: 'var(--color-rainbow-blue)', radius: 124 },
  { color: 'var(--color-rainbow-violet)', radius: 100 },
]
</script>

<template>
  <svg
    :width="width"
    viewBox="0 0 480 250"
    fill="none"
    aria-hidden="true"
    focusable="false"
    :class="['rainbow-arc', faded ? 'rainbow-arc--faded' : '']"
  >
    <path
      v-for="band in bands"
      :key="band.color"
      :d="`M ${240 - band.radius} 240 A ${band.radius} ${band.radius} 0 0 1 ${240 + band.radius} 240`"
      :stroke="band.color"
      stroke-width="18"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.rainbow-arc {
  display: block;
  height: auto;
  /* A slightly irregular opacity keeps the arc from looking like a logo. */
  opacity: 0.95;
}

.rainbow-arc--faded {
  opacity: 0.28;
}
</style>
