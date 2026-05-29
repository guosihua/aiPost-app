<script setup lang="ts">
import { ref } from 'vue'
import type { SelectProps } from 'ant-design-vue'
import { timeRecords } from '@/api/inspection/collection'

const props = defineProps({
  value: { type: String },
  taskId: { type: Number, required: true },
})
const emits = defineEmits<{ (e: 'selectChange'): void, (e: 'requestSuccess'): void }>()
const { t } = useI18n()
function handleChange(value) {
  const curItem = timeOptions.value.find(f => f.value === value)
  const curTime = getCurTime(curItem)
  emits('selectChange', value, curTime)
}

function getCurTime(curItem) {
  const match = curItem.label ? curItem.label.match(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/) : ''
  const curTime = match ? match[0] : ''
  return curTime
}

const timeOptions = ref<SelectProps['options']>([])

function getTimeRecords() {
  timeRecords(props.taskId)
    .then((res) => {
      const timeRecordArr = res?.data || []
      timeOptions.value = timeRecordArr.map(m => ({ label: m.display, value: m.value }))
      const curTime = props.value ? props.value : timeOptions.value[0]?.value || ''
      emits('requestSuccess', curTime, getCurTime(timeOptions.value[0] || ''))
    })
    .catch((error) => {
      timeOptions.value = []
      console.log(error, 'error')
    })
    .finally(() => {})
}

onMounted(() => {
  getTimeRecords()
})
</script>

<script lang="ts">
export default {
  name: 'CollectTimeSelect',
}
</script>

<template>
  <a-select :placeholder="t('inspection.collection.please-select')" :value="props.value" :options="timeOptions" @change="handleChange" />
</template>
