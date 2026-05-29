<script setup lang="ts">
import { getPieOption } from './getPieOption'

const { pieData } = defineProps({
  pieData: {
    type: Object,
    required: true,
  },
})
const optionList = ref([])
function init() {
  getChart()
}
const colorMap = [
  { name: '通过', color: '#96e2c3' },
  { name: '已检查', color: '#96e2c3' }, // mvs的容量页签的饼图使用
  { name: '不通过', color: '#ff8989' },
  { name: '缺失信息', color: '#ffe38a' },
  { name: '分析异常', color: '#1a7ccc' },
]
const colorArr = []
colorMap.forEach((item) => {
  if (pieData?.data.find(el => el.name === item.name)) {
    colorArr.push(item.color)
  }
})
function getChart() {
  optionList.value = []
  optionList.value.push(
    getPieOption({
      title: pieData?.title,
      data: pieData?.data,
      color: colorArr,
    }),
  )
}

onBeforeMount(() => {
  init()
})
defineExpose({
  init,
})
</script>

<script lang="ts">
export default {
  name: 'UserRegisterUsertypePie',
}
</script>

<template>
  <a-row style="height: 320px">
    <a-col v-for="option in optionList" :key="option.name" :span="24 / optionList.length">
      <v-chart autoresize :option="option" style="width: 100%; height: 100%" />
    </a-col>
  </a-row>
</template>
