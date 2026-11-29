<script setup lang="ts">
/**
 * A thick, slightly tilted brush stroke used to underline a headline the way
 * the posters do with a marker. The stroke is drawn as an SVG path so it stays
 * crisp at any size.
 */
withDefaults(defineProps<{
  color?: string
  thickness?: number
}>(), {
  color: 'var(--color-accent)',
  thickness: 8,
})
</script>

<template>
  <svg
    class="brush-underline"
    viewBox="0 0 300 20"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M4 14 C 60 6, 120 16, 176 9 S 268 4, 296 11"
      :stroke="color"
      :stroke-width="thickness"
      stroke-linecap="round"
      fill="none"
    />
  </svg>
</template>

<style scoped>
.brush-underline {
  display: block;
  width: 100%;
  height: 0.5em;
  margin-top: -0.1em;
}
</style>
