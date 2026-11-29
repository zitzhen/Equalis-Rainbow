<script setup lang="ts">
interface UploadResult {
  key: string
  contentType: string
  byteSize: number
}

const MAX_IMAGES = 4
const MAX_INPUT_BYTES = 10 * 1024 * 1024

const { t } = useI18n()

const emit = defineEmits<{ 'update:modelValue': [keys: string[]] }>()
const props = defineProps<{ modelValue: string[] }>()

const uploading = ref(false)
const errorMessage = ref('')
const previews = ref<{ key: string, url: string }[]>([])

watch(() => props.modelValue, (keys) => {
  previews.value = keys.map(key => ({ key, url: `/api/media/${key}` }))
}, { immediate: true })

/**
 * Re-encodes the image in the browser before it is uploaded.
 *
 * This removes the metadata the phone wrote into the file (including GPS
 * coordinates) and shrinks a 12 megapixel photo to something reasonable, so the
 * server never sees the original. The server strips metadata again anyway.
 */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)

  const context = canvas.getContext('2d')
  if (!context) return file

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  return blob ?? file
}

async function handleFiles(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''

  errorMessage.value = ''

  if (!files.length) return

  const remaining = MAX_IMAGES - props.modelValue.length
  if (files.length > remaining) {
    errorMessage.value = `Up to ${MAX_IMAGES} images per post.`
  }

  uploading.value = true
  const keys = [...props.modelValue]

  try {
    for (const file of files.slice(0, remaining)) {
      if (file.size > MAX_INPUT_BYTES) {
        errorMessage.value = `${file.name} is too large.`
        continue
      }

      const blob = await compress(file)
      const form = new FormData()
      form.append('file', blob, file.name.replace(/\.\w+$/, '.jpg'))

      const result = await $fetch<UploadResult>('/api/uploads', {
        method: 'POST',
        body: form,
      })

      keys.push(result.key)
    }

    emit('update:modelValue', keys)
  }
  catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    errorMessage.value = status === 429 ? t('errors.rateLimited') : t('errors.serverBody')
  }
  finally {
    uploading.value = false
  }
}

function remove(key: string) {
  emit('update:modelValue', props.modelValue.filter(value => value !== key))
}
</script>

<template>
  <div>
    <p class="text-sm font-semibold">
      {{ t('post.fieldImages') }}
      <span class="ml-1 font-normal text-ink-faint">({{ previews.length }} / {{ MAX_IMAGES }})</span>
    </p>
    <p class="mt-0.5 text-xs text-ink-faint">
      {{ t('post.fieldImagesHint') }}
    </p>

    <div class="mt-3 flex flex-wrap gap-3">
      <figure
        v-for="preview in previews"
        :key="preview.key"
        class="relative h-24 w-24 overflow-hidden rounded-lg border border-ink/15"
      >
        <img :src="preview.url" alt="" class="h-full w-full object-cover">
        <button
          type="button"
          class="absolute right-1 top-1 rounded-full bg-ink/80 px-1.5 text-xs text-paper"
          :aria-label="t('common.delete')"
          @click="remove(preview.key)"
        >
          ×
        </button>
      </figure>

      <label
        v-if="previews.length < MAX_IMAGES"
        class="flex h-24 w-24 cursor-pointer items-center justify-center rounded-lg border border-dashed border-ink/30 text-2xl text-ink-faint hover:border-ink/60"
      >
        <span v-if="!uploading" aria-hidden="true">+</span>
        <span v-else class="text-xs">{{ t('common.loading') }}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          class="sr-only"
          :disabled="uploading"
          @change="handleFiles"
        >
      </label>
    </div>

    <p v-if="errorMessage" role="alert" class="mt-2 text-sm font-semibold text-accent">
      {{ errorMessage }}
    </p>
  </div>
</template>
