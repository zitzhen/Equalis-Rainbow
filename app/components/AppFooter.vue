<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <footer class="mt-20 border-t border-ink/10 bg-paper-deep/60">
    <PrideStripes :thickness="5" />
    <div class="mx-auto grid w-full max-w-5xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div class="sm:col-span-2">
        <p class="font-display text-base">
          Equalis-Rainbow
        </p>
        <p class="mt-2 max-w-sm text-sm text-ink-soft">
          {{ t('common.tagline') }}
        </p>
        <NuxtLink
          :to="`${localePath('/about')}#pride`"
          class="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ink hover:underline"
        >
          <span
            class="inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] border border-ink/20"
            aria-hidden="true"
          >
            <PrideStripes direction="vertical" />
          </span>
          {{ t('pride.badge') }}
        </NuxtLink>
      </div>

      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-ink-faint">
          {{ t('nav.home') }}
        </p>
        <ul class="mt-3 space-y-2 text-sm">
          <li><NuxtLink :to="localePath('/guidelines')" class="hover:underline">{{ t('nav.guidelines') }}</NuxtLink></li>
          <li><NuxtLink :to="localePath('/support')" class="hover:underline">{{ t('nav.support') }}</NuxtLink></li>
          <li><NuxtLink :to="localePath('/about')" class="hover:underline">{{ t('nav.about') }}</NuxtLink></li>
        </ul>
      </div>

      <div>
        <p class="text-xs font-bold uppercase tracking-widest text-ink-faint">
          AGPL-3.0
        </p>
        <ul class="mt-3 space-y-2 text-sm">
          <li>
            <a
              href="https://github.com/zitzhen/Equalis-Rainbow"
              rel="noopener noreferrer"
              class="hover:underline"
            >GitHub</a>
          </li>
          <li>
            <a
              href="https://www.gnu.org/licenses/agpl-3.0.html"
              rel="noopener noreferrer"
              class="hover:underline"
            >AGPL-3.0</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-ink/10">
      <p class="mx-auto w-full max-w-5xl px-5 py-5 text-xs text-ink-faint">
        {{ t('home.kicker') }}
      </p>
    </div>
  </footer>
</template>
