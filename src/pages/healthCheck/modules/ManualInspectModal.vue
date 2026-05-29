<script setup lang="ts">
import { ref } from 'vue'
import { Modal } from 'ant-design-vue'
import { categoryList } from '@/api/device'
import { getManualCheckItems, submitManualCheckItems } from '@/api/inspection/collection'
import { CheckResultMap } from '@/api/healthChcek/types'

// const formModel = reactive({
//   checkItem: 'all',
// })
const emits = defineEmits<{ (e: 'submitSuccess'): void }>()
const { t } = useI18n()
const visible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const loading = ref<boolean>(false)
const title = ref<string>(t('inspection.collection.manual-inspect'))
const allArr = [
  {
    value: 'all',
    label: t('inspection.collection.All'),
  },
]
const checkItemOptions = ref<SelectProps['options']>(allArr)
function getResult(record, event, column) {
  record[column] = event.target.value
  const groupData = tableData.value.filter(f => f.name === record.name)
  if (column === 'batchAction') {
    groupData.forEach(f => (f.pass = event.target.value))
  }
  else {
    const isSame = groupData.every(f => f[column] === event.target.value)
    if (isSame) {
      groupData.forEach(f => (f.batchAction = event.target.value))
    }
    else {
      groupData.forEach(f => (f.batchAction = ''))
    }
  }
}
const colSpanObj = ref({})
function mergeCell(_, index) {
  const colSpan = colSpanObj.value[_.name]
  if (colSpan.length && colSpan.includes(index)) {
    if (colSpan[0] === index) {
      return { rowSpan: colSpan.length }
    }
    else {
      return { rowSpan: 0 }
    }
  }
}
const columns = ref([
  {
    title: t('inspection.collection.check-category'),
    dataIndex: 'name',
    customCell: mergeCell,
    width: 200,
  },
  {
    title: t('inspection.collection.check-name'),
    dataIndex: 'itemName',
    customCell: () => ({
      style: {
        minWidth: '140px',
      },
    }),
  },
  {
    title: t('inspection.collection.check-result'),
    dataIndex: 'pass',
    width: 260,
  },
  {
    title: t('inspection.collection.batch-opt'),
    dataIndex: 'batchAction',
    customCell: mergeCell,
    width: 140,
  },
])
const tableData = ref([])
const inspectRecord = ref({})

function getTableData() {
  loading.value = true
  const { deviceUuid, id } = inspectRecord.value
  getManualCheckItems({ uuid: deviceUuid, taskRecordDeviceId: id })
    .then((res) => {
      const newRes = res?.data || []
      const newTableData = []
      let i = 0
      newRes.forEach((v) => {
        colSpanObj.value[v.name] = []
        const batchAction = new Set(v.items.map(m => m.pass))
        v.items.forEach((item) => {
          const obj = { ...item, name: v.name }
          if (batchAction.size === 1)
            obj.batchAction = [...batchAction][0]
          newTableData.push(obj)
          colSpanObj.value[v.name].push(i)
          i++
        })
      })
      tableData.value = newTableData
    })
    .catch(() => {
      tableData.value = []
    })
    .finally(() => {
      loading.value = false
    })
}

function handleSubmit() {
  submitLoading.value = true
  const { deviceUuid, id } = inspectRecord.value
  const noSelectPass = tableData.value.find(f => !f.pass)
  if (noSelectPass) {
    Modal.info({
      title: '提示：您还有未勾选的检查项结果，请检查后提交!',
    })
    submitLoading.value = false
    return
  }
  const alarmList = tableData.value.map(({ itemCode, itemName, itemCategory, description, pass, suggestion, alarmContent, level }) => ({
    itemCode,
    itemName,
    itemCategory,
    description,
    pass,
    suggestion,
    alarmContent,
    level,
  }))
  const postData = {
    uuid: deviceUuid,
    taskRecordDeviceId: id,
    alarmList,
  }
  submitManualCheckItems(postData)
    .then((res) => {
      if (res.code === 0) {
        emits('submitSuccess')
        handleClose()
      }
      else {
        message.error(res.message)
      }
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {
      submitLoading.value = false
    })
}

function handleClose() {
  visible.value = false
}
function getCategoryList() {
  // 获取检查项分类
  categoryList()
    .then((res) => {
      const selectOptions = res?.data || []
      checkItemOptions.value = [...allArr, ...selectOptions.map(m => ({ label: m.name, value: m.code }))]
    })
    .catch((error) => {
      console.log('error', error)
    })
}

defineExpose({
  open(record: any) {
    visible.value = true
    Object.assign(inspectRecord.value, record)
    getCategoryList()
    // 调取表格
    getTableData()
  },
})
</script>

<script lang="ts">
export default {
  name: 'ManualInspectModal',
}
</script>

<template>
  <a-modal v-model:open="visible" :title="title" :mask-closable="false" destroy-on-close :width="1040" :confirm-loading="submitLoading" @ok="handleSubmit" @cancel="handleClose">
    <!-- <a-form :model="formModel"> -->
    <a-row :gutter="16">
      <!-- 与lianglulu确认此处不显示下拉选 -->
      <!-- <a-col :span="6">
          <a-form-item>
            <a-select v-model:value="formModel.checkItem" :options="checkItemOptions" allow-clear placeholder="请选择检查项分类" @change="getTableData" />
          </a-form-item>
        </a-col> -->
      <a-col :span="18">
        <a-form-item>
          <span>{{ t('inspection.collection.describe') }}</span>
        </a-form-item>
      </a-col>
    </a-row>
    <!-- </a-form> -->

    <a-table row-key="itemCode" sticky :columns="columns" bordered :data-source="tableData" :scroll="{ x: '100%' }" size="small" :loading="loading" :pagination="false">
      <template #bodyCell="{ text, column, record }">
        <template v-if="column.dataIndex === 'pass'">
          <a-radio-group :value="text" name="radioGroup" @change="val => getResult(record, val, column.dataIndex)">
            <a-radio v-for="(item, key) in CheckResultMap" :key="key" :value="key">
              {{ item }}
            </a-radio>
          </a-radio-group>
        </template>
        <template v-else-if="column.dataIndex === 'batchAction'">
          <a-radio-group :value="text" name="batchRadio" @change="val => getResult(record, val, column.dataIndex)">
            <a-radio v-for="(item, key) in CheckResultMap" :key="key" :value="key">
              {{ item }}
            </a-radio>
          </a-radio-group>
        </template>
      </template>
    </a-table>
  </a-modal>
</template>

<style scoped></style>
