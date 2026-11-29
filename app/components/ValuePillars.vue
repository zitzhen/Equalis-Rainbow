<script setup lang="ts">
const pillars = [
  {
    key: 'prejudice',
    title: 'Refuse prejudice',
    body: 'Do not judge people by gender, sexuality, race, religion, disability or appearance.',
  },
  {
    key: 'understanding',
    title: 'Listen and accept',
    body: 'Learn about differences and try to understand another person’s experience.',
  },
  {
    key: 'equality',
    title: 'Equal treatment',
    body: 'Everyone deserves the same rights and chances, whatever their identity.',
  },
  {
    key: 'support',
    title: 'Kindness and support',
    body: 'Stand with people who are treated unfairly and pass warmth forward.',
  },
  {
    key: 'speak',
    title: 'Speak up',
    body: 'When discrimination happens, do not stay silent and do not look away.',
  },
]
</script>

<template>
  <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
    <li v-for="pillar in pillars" :key="pillar.key" class="flex flex-col gap-2">
      <span
        class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink/80"
        aria-hidden="true"
      >
        <span class="h-2.5 w-2.5 rounded-full" :class="`pillar-dot-${pillar.key}`" />
      </span>
      <p class="font-display text-sm leading-snug">
        {{ pillar.title }}
      </p>
      <p class="text-sm leading-relaxed text-ink-soft">
        {{ pillar.body }}
      </p>
    </li>
  </ul>
</template>

<style scoped>
.pillar-dot-prejudice {
  background-color: var(--color-rainbow-red);
}

.pillar-dot-understanding {
  background-color: var(--color-rainbow-orange);
}

.pillar-dot-equality {
  background-color: var(--color-rainbow-yellow);
}

.pillar-dot-support {
  background-color: var(--color-rainbow-green);
}

.pillar-dot-speak {
  background-color: var(--color-rainbow-blue);
}
</style>
