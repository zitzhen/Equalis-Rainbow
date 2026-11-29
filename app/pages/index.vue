<template>
  <div>
    <section class="relative overflow-hidden">
      <div class="pointer-events-none absolute -right-24 -top-24 w-[520px] opacity-70">
        <RainbowArc :width="520" faded />
      </div>

      <div class="mx-auto w-full max-w-5xl px-5 pb-16 pt-14 sm:pt-20">
        <p class="text-xs font-bold uppercase tracking-[0.22em] text-accent">
          No discrimination. Only respect.
        </p>

        <h1 class="mt-4 max-w-3xl text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
          We may be different,
          <span class="relative inline-block">
            <span class="relative z-10">but we matter equally.</span>
            <BrushUnderline class="absolute -bottom-1 left-0 z-0" />
          </span>
        </h1>

        <p class="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
          Equalis-Rainbow is a multilingual community for people who have been
          discriminated against because of who they are. Tell your story, read
          someone else’s, and know that you are not alone.
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3">
          <NuxtLink to="/new" class="btn-accent">
            Share your story
          </NuxtLink>
          <NuxtLink to="/" class="btn-quiet">
            Read other stories
          </NuxtLink>
        </div>

        <p class="mt-4 text-sm text-ink-faint">
          You can post without giving a name. An anonymous identity takes one click.
        </p>
      </div>
    </section>

    <section class="border-y border-ink/10 bg-paper-deep/50">
      <div class="mx-auto w-full max-w-5xl px-5 py-14">
        <h2 class="text-2xl">
          Five things this community stands on
        </h2>
        <div class="mt-8">
          <ValuePillars />
        </div>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-5 py-16">
      <blockquote class="max-w-3xl border-l-4 border-accent pl-5">
        <p class="font-display text-xl leading-snug sm:text-2xl">
          Being a minority does not mean being wrong. Prejudice is what is wrong.
        </p>
      </blockquote>
    </section>
  </div>
</template>
