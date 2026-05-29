<script setup lang="ts">
import { useRoute } from 'vue-router'
import QuarterInspectionLeft from './QuarterInspectionLeft.vue'
import QuarterInspectionRight from './QuarterInspectionRight.vue'

const route = useRoute()
const props = reactive({
  taskId: route.params.id ? Number(route.params.id) : undefined,
})
const isShowRight = ref(false)
const leftRecord = reactive({})
function openDetail(record) {
  Object.assign(leftRecord, record)
  comKey.value = new Date().valueOf()
  isShowRight.value = true
}

const comKey = ref(new Date().valueOf())
</script>

<script lang="ts">
export default {
  name: 'QuarterInspection',
}
</script>

<template>
  <!-- <page-container> -->
    <a-flex gap="small" justify="space-between" align="flex-start">
      <QuarterInspectionLeft :task-obj="props" @open-detail="openDetail" />
      <QuarterInspectionRight v-if="isShowRight" :key="comKey" :left-record="leftRecord" />
    </a-flex>
  <!-- </page-container> -->
</template>

<style scoped></style>
