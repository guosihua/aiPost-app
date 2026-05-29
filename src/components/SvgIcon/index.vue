<template>
  <img 
    :src="imagePath" 
    :alt="altText"
    :class="className"
    :style="{ color: localColor }"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: {
    type: String,
    required: true
  },
  className: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: ''
  },
  alt: {
    type: String,
    default: ''
  }
})

const imagePath = computed(() => {
  return new URL(`/src/assets/icon/${props.name}.svg`, import.meta.url).href
})
const altText = computed(() => props.alt || `${props.name} icon`)
const localColor = computed(() => props.color || 'currentColor')
</script>

<style scoped>
img {
  width: 2em;
  height: 2em;
  vertical-align: -0.15em;
  object-fit: contain;
}
</style>