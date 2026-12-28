<script setup lang="ts">
/**
 * The six bands of the rainbow flag, drawn with the same tokens as the
 * RainbowArc. `horizontal` fills its container with a thin stripe (a bar for
 * the header, footer and statement section); `vertical` stacks the bands like
 * the flag itself (small flag marks and the poster in the statement section).
 *
 * Purely decorative, so it is hidden from assistive technology.
 */
withDefaults(defineProps<{
  /** `horizontal` draws a thin bar; `vertical` stacks the bands like a flag. */
  direction?: 'horizontal' | 'vertical'
  /** Bar thickness in CSS pixels; ignored when direction is `vertical`. */
  thickness?: number
}>(), {
  direction: 'horizontal',
  thickness: 4,
})

const bands = [
  'var(--color-rainbow-red)',
  'var(--color-rainbow-orange)',
  'var(--color-rainbow-yellow)',
  'var(--color-rainbow-green)',
  'var(--color-rainbow-blue)',
  'var(--color-rainbow-violet)',
]
</script>

<template>
  <div
    class="pride-stripes"
    :class="`pride-stripes--${direction}`"
    :style="direction === 'horizontal' ? { height: `${thickness}px` } : undefined"
    aria-hidden="true"
  >
    <span
      v-for="band in bands"
      :key="band"
      :style="{ backgroundColor: band }"
    />
  </div>
</template>

<style scoped>
.pride-stripes {
  display: flex;
  overflow: hidden;
}

.pride-stripes--horizontal {
  flex-direction: row;
  width: 100%;
}

.pride-stripes--horizontal > span {
  flex: 1;
}

.pride-stripes--vertical {
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.pride-stripes--vertical > span {
  flex: 1;
}
</style>
