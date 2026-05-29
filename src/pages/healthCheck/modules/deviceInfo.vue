<script lang="ts" setup>
import { defineExpose, onMounted, ref } from 'vue'

const devTypeOptions = ref([]) // 设备类型
const devSonOptions = ref([]) // 设备子类
const devManufacturerOptions = ref([]) // 设备厂商
onMounted(() => {
})
const infoData = ref({})
function getDevInfo(devInfo) {
  infoData.value = devInfo
  // categoryList().then((res) => {
  //   devTypeOptions.value = res.data // 设备类型
  //   infoData.value.devType = devTypeOptions.value.find(item => item.code === infoData.value.type1)?.name
  //   typeList(infoData.value.type1).then((res) => {
  //     devSonOptions.value = res.data.typeList // 设备子类类型
  //     infoData.value.devSonType = devSonOptions.value.find(item => item.code === infoData.value.type2)?.name
  //     devManufacturerOptions.value = res.data.vendorList // 厂商类型
  //     infoData.value.vendorType = devManufacturerOptions.value.find(item => item.code === infoData.value.vendor)?.name
  //   })
  // })
}
defineExpose({
  getDevInfo,
})
</script>

<script lang="ts">
export default {
  name: 'DeviceInfo',
}
</script>

<template>
  <div style="width: 60%;" class="equal-columns">
    <a-descriptions title="设备信息" bordered :column="2" size="small">
      <a-descriptions-item label="设备名称">
        {{ infoData.name }}
      </a-descriptions-item>
      <a-descriptions-item label="设备型号">
        {{ infoData.model }}
      </a-descriptions-item>
      <a-descriptions-item label="设备IP">
        {{ infoData.ip }}
      </a-descriptions-item>
      <a-descriptions-item label="设备类型">
        {{ infoData.devType }}
      </a-descriptions-item>
      <a-descriptions-item label="设备版本">
        {{ infoData.version }}
      </a-descriptions-item>
      <a-descriptions-item label="补丁版本">
        {{ infoData.patch }}
      </a-descriptions-item>
      <a-descriptions-item label="设备子类">
        {{ infoData.devSonType }}
      </a-descriptions-item>
      <a-descriptions-item label="系统名称">
        {{ infoData.sysname }}
      </a-descriptions-item>
      <a-descriptions-item label="设备厂商">
        {{ infoData.vendorType }}
      </a-descriptions-item>
      <a-descriptions-item label="" />
    </a-descriptions>
  </div>
</template>

<style scoped lang="less">
/* 移除 a-descriptions 组件的背景颜色 */
:deep(.ant-descriptions .ant-descriptions-item-label) {
  background-color: transparent !important;
}
:deep(.ant-descriptions.ant-descriptions-bordered.ant-descriptions-small) {
  .ant-descriptions-item-content,
  .ant-descriptions-item-label {
    padding: 5px 16px;
  }
}
:deep(.ant-descriptions-item-label) {
  text-align: right
}
</style>
