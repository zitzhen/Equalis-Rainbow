<script setup lang="ts">
import { LANGUAGE_LABELS } from '~~/shared/languages'

const { locale, locales, setLocale } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const available = computed(() =>
  locales.value
    .filter(l => typeof l !== 'string')
    .map(l => ({ code: (l as { code: string }).code, label: LANGUAGE_LABELS[(l as { code: string }).code as keyof typeof LANGUAGE_LABELS] ?? (l as { code: string }).code })),
)

const currentLabel = computed(
  () => available.value.find(l => l.code === locale.value)?.label ?? locale.value,
)

async function select(code: string) {
  if (code === locale.value) return
  // `setLocale` updates the i18n state; navigating to the localized path keeps
  // the current page instead of dropping the reader back on the home page.
  await setLocale(code as never)
  await navigateTo(switchLocalePath(code as never))
}
</script>

<template>
  <details class="locale-switcher relative">
    <summary
      class="btn-quiet cursor-pointer list-none text-sm"
      :aria-label="$t('common.language')"
    >
      <span aria-hidden="true">🌐</span>
      <span>{{ currentLabel }}</span>
    </summary>

    <ul
      class="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-ink/15 bg-paper shadow-raised"
    >
      <li v-for="item in available" :key="item.code">
        <button
          type="button"
          class="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-ink/5"
          :class="item.code === locale ? 'font-bold' : ''"
          :aria-current="item.code === locale ? 'true' : undefined"
          @click="select(item.code)"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.code === locale" aria-hidden="true">✓</span>
        </button>
      </li>
    </ul>
  </details>
</template>

<style scoped>
.locale-switcher > summary::-webkit-details-marker {
  display: none;
}
</style>
