<script lang="ts" setup>
import { EyeOutlined } from '@ant-design/icons-vue'
import { onMounted, ref } from 'vue'
import * as CONFIG from '../config'
import AlarmCategoryInfo from './AlarmCategoryInfo.vue'

const { ishowSort, columns, type, tableData, devType, isShowSearch, secondScene, deviceType, tableIsShowScroll } = defineProps({
  ishowSort: {
    type: Boolean,
    default: false,
  },
  isShowSearch: {
    type: Boolean,
    default: true,
  },
  columns: {
    type: Array,
    required: true,
  },
  type: { // 页签类型
    type: String,
    required: true,
  },
  devType: { // 设备类型
    type: String,
    required: true,
  },
  secondScene: { // 第二分析场景
    type: String,
    required: true,
  },
  deviceType: { // 点击左侧设备的类型   用于区分解决方案中的网络设备
    type: String,
    required: true,
  },
  tableData: {
    type: Array,
    required: true,
  },
  tableIsShowScroll: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['getRightDetail'])
console.log(tableData)
const isshow = ref(false)
const currentCmdFData = ref('')
const sortValue = ref('')
const formState = ref({
  itemGroup: 'all',
  resultCode: 'all',
  issueId: '',
  itemName: '',
  level: 'all',
})
let checkItemOption = [
  { label: '全部', value: 'all' },
]
const alarmLevelArray = Object.keys(CONFIG.alarmLevelMap).map(key => ({
  label: CONFIG.alarmLevelMap[key],
  value: Number(key), // 确保value为数字类型
}))
const alarmLevelOption = [...checkItemOption, ...alarmLevelArray]
const resultCodeMap = Object.keys(CONFIG.resultCodeMap).map((item) => {
  return {
    label: CONFIG.resultCodeMap[item],
    value: item,
  }
})
const mvsCapacityResultCodeMap = Object.keys(CONFIG.mvsCapacityResultCodeMap).map((item) => {
  return {
    label: CONFIG.mvsCapacityResultCodeMap[item],
    value: item,
  }
})
const isMvsNetworkCapacity = secondScene === CONFIG.MVSNETWORK && type === CONFIG.mvsCapacity // MVS网络中的容量页签的检查结果特殊处理
const checkResultOption = [
  { label: '全部', value: 'all' },
  ...(isMvsNetworkCapacity ? mvsCapacityResultCodeMap : resultCodeMap),
]
let echoData = []
const data = ref<array>([])
const clickIndex = ref<number>(0)
function viewDeviceDetail(record) {
  console.log(record)

  clickIndex.value = data.value.findIndex(item => item.name === record.name)
  console.log(clickIndex.value)
  // 查询右侧信息
  emit('getRightDetail', record.id)
}
function search() {
  data.value = JSON.parse(JSON.stringify(tableData))
  if (ishowSort) {
    sortItemData(sortValue.value)
  }
  const values = formState.value
  const result = {}
  Object.keys(values).forEach((key) => {
    if (values[key] !== '' && values[key] !== 'all') {
      result[key] = values[key]
    }
  })
  console.log(result, data.value)
  for (const i in result) {
    data.value = data.value.filter((item) => {
      console.log(item[i], result)
      return typeof item[i] === 'number' ? item[i] === result[i] : item[i].includes(result[i])
    })
  }
}
function resetFormData() {
  formState.value = {
    itemGroup: 'all',
    resultCode: 'all',
    issueId: '',
    itemName: '',
    level: 'all',
  }
}
function reset() {
  data.value = echoData
  resetFormData()
}
function changeValue(val) {
  console.log(val)
  resetFormData()
  sortItemData(val)
}
function sortItemData(value) {
  data.value = JSON.parse(JSON.stringify(tableData))
  if (value === 'resultCode') {
    data.value.sort((a, b) => {
      const order = ['1', '4', '3', '0']
      return order.indexOf(a.resultCode) - order.indexOf(b.resultCode)
    })
  }
}

const expandedRowKeys = ref([])

function toggleExpand(id) {
  // 控制展开收起的逻辑
  const index = expandedRowKeys.value.indexOf(id)
  console.log(index)

  if (index > -1) {
    expandedRowKeys.value.splice(index, 1)
  }
  else {
    expandedRowKeys.value.push(id)
  }
}

function getPostData(record) {
  // const { resourceSn, taskSn } = record
  // return { itemCode: props.itemCode, resourceSn, taskSn }
  return {}
}
function getItemCategory(record) {
  return record.itemCategory || '其他'
}
function getParams(record) {
  // console.log(itemCategoryMap[record.itemCategory] || '其他')

  return { itemCategory: record.itemCategory, resourceCategory: devType, secondScene, deviceType }
}
function initData() {
  if (ishowSort) {
    sortValue.value = 'resultCode'
  }
  search()
}
function updateStatus(text) {
  isshow.value = true
  currentCmdFData.value = text
}
onMounted(() => {
  if (columns.setUpdateStatus) {
    columns.setUpdateStatus(updateStatus)
  }
  initData()
  // data.value = JSON.parse(JSON.stringify(tableData))
  echoData = JSON.parse(JSON.stringify(data.value))
  let otherOptions = tableData.map((item) => {
    return {
      label: item.itemGroup,
      value: item.itemGroup,
    }
  })
  otherOptions = otherOptions.filter((item, index, self) =>
    index === self.findIndex(t => (
      t.label === item.label && t.value === item.value
    )),
  )
  checkItemOption = [...checkItemOption, ...otherOptions]
  // emit('getRightDetail', data.value.length && data.value[0])
})
const isNoShowBlueButton = !((devType === CONFIG.SW && secondScene === CONFIG.YZ) || type === CONFIG.underlay || devType === CONFIG.IT) // 业软的系统型不显示  计算和存储的都不显示
defineExpose({
  initData,
})
</script>

<script lang="ts">
export default {
  name: 'DeviceTable',
}
</script>

<template>
  <div>
    <div v-if="isShowSearch" class="topContent">
      <div>
        <a-form layout="inline" :model="formState">
          <a-form-item v-if="(type === CONFIG.firmwareVersionName && devType === CONFIG.IT)" label="分类">
            <a-select
              v-model:value="formState.itemGroup"
              style="width: 120px"
              :options="checkItemOption"
              placeholder="请选择"
            />
          </a-form-item>
          <template v-if="type === CONFIG.question && (devType === CONFIG.CT || devType === CONFIG.SW)">
            <a-form-item label="问题单号" style="margin-bottom: 10px">
              <a-input v-model:value="formState.issueId" placeholder="请输入问题单号" style="width: 120px;" />
            </a-form-item>
            <a-form-item label="检查项分组">
              <a-select
                v-model:value="formState.itemGroup"
                style="width: 120px"
                :options="checkItemOption"
                placeholder="请选择检查项分组"
              />
            </a-form-item>
            <a-form-item label="问题名称">
              <a-input v-model:value="formState.itemName" placeholder="请输入问题名称" style="width: 120px;" />
            </a-form-item>
          </template>
          <a-form-item v-else-if="(type === CONFIG.nais && (devType === CONFIG.CT || devType === CONFIG.SW)) || (type === CONFIG.firmwareVersionName && devType === CONFIG.IT)" label="技术公告名称">
            <a-input v-model:value="formState.itemName" placeholder="请输入技术公告名称" style="width: 120px;" />
          </a-form-item>
          <template v-else-if="secondScene === CONFIG.YZ">
            <a-form-item label="检查项名称">
              <a-input v-model:value="formState.itemName" placeholder="请输入检查项名称" style="width: 120px;" />
            </a-form-item>
            <a-form-item label="告警级别">
              <a-select
                v-model:value="formState.level"
                style="width: 120px"
                :options="alarmLevelOption"
                placeholder="请选择告警级别"
              />
            </a-form-item>
          </template>
          <template v-else-if="type === CONFIG.diagnosis">
            <a-form-item label="类型">
              <a-select
                v-model:value="formState.itemGroup"
                style="width: 120px"
                :options="checkItemOption"
                placeholder="请选择类型"
              />
            </a-form-item>
            <a-form-item label="告警级别">
              <a-select
                v-model:value="formState.level"
                style="width: 120px"
                :options="alarmLevelOption"
                placeholder="请选择告警级别"
              />
            </a-form-item>
          </template>
          <template v-else-if="type === CONFIG.secuirty">
            <a-form-item label="安全漏洞名称">
              <a-input v-model:value="formState.itemName" placeholder="请输入" style="width: 120px;" />
            </a-form-item>
            <a-form-item label="安全漏洞编号">
              <a-input v-model:value="formState.itemRequirement" placeholder="请输入" style="width: 120px;" />
            </a-form-item>
          </template>
          <template v-else>
            <a-form-item v-if="type !== CONFIG.underlay" label="检查项分组">
              <a-select
                v-model:value="formState.itemGroup"
                style="width: 120px"
                :options="checkItemOption"
                placeholder="请选择检查项分组"
              />
            </a-form-item>
            <a-form-item label="检查项名称">
              <a-input v-model:value="formState.itemName" placeholder="请输入检查项名称" style="width: 120px;" />
            </a-form-item>
          </template>
          <a-form-item v-if="(type !== CONFIG.diagnosis) && (type !== CONFIG.secuirty)" label="检查结果">
            <a-select
              v-model:value="formState.resultCode"
              style="width: 120px"
              :options="checkResultOption"
              placeholder="请选择检查结果"
            />
          </a-form-item>
          <a-form-item>
            <a-button type="primary" @click="search">
              查询
            </a-button>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" @click="reset">
              重置
            </a-button>
          </a-form-item>
        </a-form>
      </div>
      <div class="right">
        <a-select
          v-if="ishowSort && isNoShowBlueButton"
          v-model:value="sortValue"
          style="width: 150px"
          @change="changeValue"
        >
          <a-select-option value="resultCode">
            按检查结果排序
          </a-select-option>
          <a-select-option value="itemName">
            按检查项排序
          </a-select-option>
        </a-select>
      </div>
    </div>
    <a-table :data-source="data" class="ant-table-striped" :columns="columns" size="small" :expanded-row-keys="expandedRowKeys" :show-expand-column="false" row-key="id" :scroll="tableIsShowScroll ? { x: 'max-content' } : undefined">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'view'">
          <div class="tableBtn">
            <a-tooltip placement="top" title="查看">
              <EyeOutlined @click="toggleExpand(record.id)" />
            </a-tooltip>
          </div>
        </template>
      </template>
      <template #expandedRowRender="{ record }">
        <AlarmCategoryInfo
          :item-category="getItemCategory(record)"
          :get-descript-list="getAlarmDetail"
          :params="getParams(record)"
          :post-data="getPostData(record)"
          :current-row="record"
          type="analyze"
        />
      </template>
    </a-table>
    <a-modal v-model:open="isshow" title="未通过说明" :footer="null" class="custom-modal">
      <pre class="cmd-content-pre">{{ currentCmdFData }}</pre>
    </a-modal>
  </div>
</template>

<style scoped>
.topContent {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  margin-bottom: 12px;
}
.topContent .right :deep(.ant-select-selector) {
  background-color: #2a50d7 !important;
  border-radius: 4px;
}
.topContent .right :deep(.ant-select-selection-item) {
  color: #fff;
}
.topContent .right :deep(.ant-select-arrow) {
  color: #fff;
}

.suggest-box,.suggest-box1 {
  display: flex;
  align-items: baseline;
  /* font-size: 12px; */
}
.suggest-box span:first-child {
  width: 60px;
  font-weight: 600;
}
.suggest-box1 span:first-child {
  width: 100px;
  font-weight: 600;
}
.suggest-box pre {
  min-width: calc(100% - 60px);
}
.suggest-box1 pre {
  min-width: calc(100% - 100px);
}
.collapse-table-describe li:first-child {
  justify-content: space-between;
}
.table-title {
  margin-right: 4px;
  color: #2d2d2d;
  text-align: justify;
  display: inline-block;
  -moz-text-align-last: justify;
  text-align-last: justify;
  white-space: nowrap;
  font-weight: 600;
}
pre {
  white-space: pre-wrap;
  font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif,'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol','Noto Color Emoji';
  margin: 0
}

.cmd-content-pre {
  height: 300px;
  overflow-y: auto;
  margin: 12px;
  font-family: 'Consolas', 'Menlo', 'Courier', 'monospace', sans-serif;
}
</style>
