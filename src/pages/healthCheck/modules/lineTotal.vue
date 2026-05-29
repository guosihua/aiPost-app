<script setup lang="ts">
const { lineData } = defineProps({
  lineData: {
    type: Object,
    required: true,
  },
})

const option = ref({})
function init() {
  getChartBar()
}
function getChartBar() {
  const xAxisData = []
  const series = []
  const data = []

  lineData?.data.forEach((item) => {
    data.push(item.value)
    xAxisData.push(item.name)
  })

  series.push({
    name: '数量',
    type: 'bar',
    barWidth: 16,
    label: {
      show: true,
      position: 'top',
      textStyle: {
        fontSize: 10,
      },
      formatter: ({ value }) => (value || ''),
    },
    itemStyle: {
      color: '#e86452',
    },
    data,
  })

  option.value = {
    title: [
      {
        show: true,
        text: lineData?.title,
        textStyle: {
          fontSize: 15,
        },
        left: 'center',
      },
    ],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: false,
    grid: {
      left: '3%',
      right: '4%',
      bottom: '4.5%',
      containLabel: true,
    },
    yAxis: {
      type: 'value',
      boundaryGap: [0, 0.01],
      minInterval: 1,
      axisLine: {
        show: true, // 确保轴线可见
        lineStyle: {
          color: '#57617b', // 设置轴线颜色
          width: 1, // 设置轴线宽度
          type: 'solid', // 设置轴线样式
        },
      },
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLine: {
        axisLabel: {
          interval: 'auto',
        },
        show: true,
        lineStyle: {
          color: '#57617B', // 坐标轴线线的颜色。
          width: 1,
          type: 'solid',
        },
      },
      axisLabel: {
        interval: 0,
        rotate: 40,
        textStyle: {
          fontSize: 12,
        },
      },
      axisTick: { show: false },
    },
    series,
  }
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
  name: 'LineTotal',
}
</script>

<template>
  123
  <v-chart autoresize :option="option" style="height: 320px" />
</template>
