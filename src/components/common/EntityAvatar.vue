<template>
  <v-avatar :size="size" :rounded="rounded ? 'lg' : true" :color="showImg ? undefined : color">
    <v-img
      v-if="showImg"
      :src="src"
      :alt="alt || initials"
      cover
      @error="imgError = true"
    />
    <span v-else class="text-white font-weight-bold" :class="textClass">
      {{ initials }}
    </span>
  </v-avatar>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  name: { type: String, default: '' },
  secondName: { type: String, default: '' },
  size: { type: [Number, String], default: 36 },
  color: { type: String, default: 'primary' },
  rounded: { type: Boolean, default: true },
  alt: { type: String, default: '' },
  textClass: { type: String, default: 'text-caption' }
})

const imgError = ref(false)

watch(() => props.src, () => { imgError.value = false })

const showImg = computed(() => props.src && !imgError.value)

const initials = computed(() => {
  const a = (props.name?.[0] || '').toUpperCase()
  const b = (props.secondName?.[0] || '').toUpperCase()
  return (a + b) || '??'
})
</script>
