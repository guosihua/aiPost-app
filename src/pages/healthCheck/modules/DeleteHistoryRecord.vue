<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { StopFilled } from '@ant-design/icons-vue'
import { getIcon, handlePostData } from '../config'
import { CollectTypeMap, taskStatusEnum } from '@/api/healthChcek/types'
import { deleteTaskRecord, getAllCollectType, getRecords } from '@/api/inspection/collection'
import newPagination from '@/components/newpagination/index.vue'

const emits = defineEmits<{ (e: 'submitSuccess'): void }>()

const router = useRouter()
const { t } = useI18n()
const message = useMessage()
const visible = ref<boolean>(false)
const confirmVisible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const searchLoading = ref<boolean>(false)
const loading = ref<boolean>(false)
const selectRow = reactive({})
const title = ref<string>(t('inspection.collection.SelectDeleteHistoryRecord'))
const formModel = reactive({
  collectType: 'all',
  status: 'all',
  remark: '',
})

const allArr = [
  {
    value: 'all',
    label: t('inspection.collection.All'),
  },
]

const typeOptions = ref<SelectProps['options']>(allArr)
const statusOptions = ref<SelectProps['options']>([...allArr, ...Object.keys(CollectTypeMap).map(m => ({ label: CollectTypeMap[m].text, value: m }))])

function search() {
  searchLoading.value = true
  setTimeout(() => {
    handleSearch()
    searchLoading.value = false
  }, 2000)
}
function handleSearch() {
  getTableData(true)
  onCleanSelected()
}
const columns = ref([
  {
    // 任务备注
    title: t('inspection.collection.TaskNotes'),
    dataIndex: 'remark',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    customCell: () => ({ style: { minWidth: '100px', maxWidth: '400px' } }),
  },
  {
    // 采集类型
    title: t('inspection.collection.collectType'),
    dataIndex: 'collectType',
    width: 130,
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
  },
  // 设备数量
  {
    title: t('inspection.collection.deviceSum'),
    dataIndex: 'deviceSum',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    width: 90,
  },
  // 采集策略
  {
    title: t('inspection.collection.collectPolicy'),
    dataIndex: 'collectPolicy',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    customCell: () => ({ style: { minWidth: '90px', maxWidth: '200px' } }),
  },
  // 开始时间
  {
    title: t('profile.advanced.log-time'),
    dataIndex: 'startTime',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    customCell: () => ({ style: { minWidth: '100px', maxWidth: '400px' } }),
  },
  // 结束时间
  {
    title: t('inspection.collection.Endtime'),
    dataIndex: 'finishTime',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap' } }),
    customCell: () => ({ style: { minWidth: '100px', maxWidth: '400px' } }),
  },
  // 任务状态
  {
    title: t('inspection.collection.TaskStatus'),
    dataIndex: 'recordStatus',
    width: 90,
  },
])
const tableData = ref([])

const selectedRowKeys = ref([])
const tableSelect = ref([])
function onCleanSelected() {
  selectedRowKeys.value = []
  tableSelect.value = []
}
const rowSelection = computed(() => {
  return {
    fixed: true,
    selectedRowKeys: unref(tableSelect),
    onSelect: (record, selected: boolean, selectedRows) => {
      if (selected) {
        if (!tableSelect.value.includes(record.id)) {
          tableSelect.value.push(record.id)
          selectedRowKeys.value.push(record)
        }
      }
      else {
        const index = tableSelect.value.findIndex(id => id === record.id)

        if (index > -1) {
          tableSelect.value.splice(index, 1)
          selectedRowKeys.value.splice(index, 1)
        }
      }
    },
    onSelectAll: (selected: boolean, selectedRows, changeRows) => {
      if (selected) {
        // 需要过滤空值
        selectedRows
          .filter(row => row)
          .forEach((row) => {
            if (!tableSelect.value.includes(row.id)) {
              tableSelect.value.push(row.id)
              selectedRowKeys.value.push(row)
            }
          })
      }
      else {
        changeRows.forEach((row) => {
          const index = tableSelect.value.findIndex(id => id === row.id)

          if (index > -1) {
            tableSelect.value.splice(index, 1)
            selectedRowKeys.value.splice(index, 1)
          }
        })
      }
    },
  }
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
})
function getTableData(resetPageIndex?: boolean) {
  loading.value = true
  if (resetPageIndex) {
    pagination.value.current = 1
  }
  const { current: pageNum, pageSize: size } = pagination.value
  const { id: taskId, areaUuid } = selectRow.value
  // 获取设备表格数据
  const postData = {
    ...formModel,
    taskId,
    areaUuid,
    pageModel: {
      pageNum,
      size,
    },
  }
  const parameter = handlePostData(postData)
  getRecords(parameter)
    .then((res) => {
      const result = res.data || {}
      tableData.value = result.deviceList || []
      pagination.value.total = result.total || 0
    })
    .catch(() => {
      tableData.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}

function handleSubmit() {
  if (!selectedRowKeys.value.length) {
    message.error(t('inspection.collection.selectTask'))
  }
  else {
    deleteRecord(tableSelect.value)
  }
}
function deleteRecord() {
  submitLoading.value = true
  deleteTaskRecord(tableSelect.value)
    .then((res) => {
      if (res.code === 0) {
        emits('submitSuccess', res.data)
        message.success(res.message)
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
  confirmVisible.value = false
  submitLoading.value = false
  onCleanSelected()
  visible.value = false
}
function getCategoryList() {
  getAllCollectType()
    .then((res) => {
      const selectOptions = res?.data || []
      typeOptions.value = [...allArr, ...selectOptions.map(m => ({ label: m.display, value: m.value }))]
    })
    .catch((error) => {
      console.log('error', error)
    })
}
function openConfirm() {
  if (!selectedRowKeys.value.length) {
    message.error(t('inspection.collection.selectTask'))
    return
  }
  confirmVisible.value = selectedRowKeys.value.length
}
function cancel() {
  confirmVisible.value = false
}

function resetForm() {
  Object.assign(formModel, {
    collectType: 'all',
    status: 'all',
    remark: '',
  })
}
defineExpose({
  open(record) {
    selectRow.value = record
    visible.value = true
    // 获取采集类型
    getCategoryList()
    resetForm()
    getTableData(true)
    onCleanSelected()
  },
})
</script>

<script lang="ts">
export default {
  name: 'DeleteHistoryRecord',
}
</script>

<template>
  <a-modal v-model:open="visible" :title="title" :mask-closable="false" destroy-on-close :width="1220" @cancel="handleClose">
    <a-form :model="formModel">
      <a-row :gutter="16" justify="end">
        <a-col :span="5">
          <a-form-item :label="t('inspection.collection.collectType')">
            <a-select v-model:value="formModel.collectType" :options="typeOptions" allow-clear :placeholder="t('inspection.collection.please-select')" @change="handleSearch" />
          </a-form-item>
        </a-col>
        <a-col :span="5">
          <a-form-item :label="t('inspection.collection.TaskStatus')">
            <a-select v-model:value="formModel.status" :options="statusOptions" allow-clear :placeholder="t('inspection.collection.please-select')" @change="handleSearch" />
          </a-form-item>
        </a-col>
        <a-col :span="5">
          <a-form-item label="">
            <a-input-search v-model:value="formModel.remark" :placeholder="t('inspection.collection.SearchTaskNotes')" :loading="searchLoading" allow-clear @search="search" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>

    <a-table class="delete-history-table" row-key="id" sticky :row-selection="rowSelection" :columns="columns" :data-source="tableData" :scroll="{ x: '100%' }" size="small" :loading="loading" :pagination="false">
      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'recordStatus'">
          <!-- <IconFont :type="getIcon(text).type" :style="{ fontSize: '16px', color: getIcon(text).color }" /> -->
          <div class="connectivityIcon" style="font-size: 18px">
            <a-tooltip placement="top" :title="CollectTypeMap[text].text">
              <StopFilled v-if="text === taskStatusEnum.CANCELLED" style="color: #c0c6cf; font-size: 16px" />
              <IconFont v-else :type="getIcon(text).type" :style="{ 'color': getIcon(text).color, 'font-size': '16px' }" />
            </a-tooltip>
          </div>
        </template>
      </template>
    </a-table>
    <new-pagination v-model:current="pagination.current" v-model:page-size="pagination.pageSize" :total="pagination.total" :selected-num="selectedRowKeys.length" :show-quick-jumper="false" @get-data="getTableData()" @clear-select="onCleanSelected" />
    <template #footer>
      <a-button @click="handleClose">
        取消
      </a-button>
      <a-popconfirm :title="`确定删除${selectedRowKeys.length}条任务吗？`" ok-text="确定" cancel-text="取消" :open="confirmVisible" @confirm="handleSubmit" @cancel="cancel">
        <a-button type="primary" :loading="submitLoading" @click="openConfirm">
          确定
        </a-button>
      </a-popconfirm>
    </template>
  </a-modal>
</template>

<style scoped>
.delete-history-table {
  margin-bottom: 10px;
}
</style>
