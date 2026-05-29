<script setup lang="ts">
import { useRoute } from 'vue-router'
import { viewFile } from '@/api/inspection/collection'

const route = useRoute()
const props = reactive({
  path: route.query.path,
})
// const props = defineProps({
//   path: { type: String },
// })
const message = useMessage()
const textDetail = ref('')

async function openDetail(path) {
  try {
    const res = await viewFile(path)
    const result = res.data || ''

    if (result) {
      open.value = true
      textDetail.value = result
    }
    else {
      message.error(errorMessage)
    }
  }
  catch (error) {
    message.error(errorMessage)
  }
}
onMounted(() => {
  openDetail(props.path)
})
</script>

<script lang="ts">
export default {
  name: 'FileContent',
}
</script>

<template>
  <a-card :bordered="false" style="height: calc(100vh - 190px); overflow: auto">
    <a-empty v-if="!props.path && !textDetail" :image="Empty.PRESENTED_IMAGE_SIMPLE" />
    <pre v-else>{{ textDetail }}</pre>
  </a-card>
</template>

<style scoped></style>
