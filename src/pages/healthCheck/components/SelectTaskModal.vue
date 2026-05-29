<template>
  <a-modal
    title="选择任务"
    :visible="modelValue"
    width="60%"
    @cancel="handleCancel"
  >
    <!-- 查询表单 -->
    <a-form layout="inline" :model="queryParams">
      <a-form-item :colon="false">
        <a-input
          v-model:value="queryParams.taskName"
          placeholder="请输入任务名称"
          style="width: 200px"
        />
      </a-form-item>
      <a-form-item :colon="false">
        <div class="select-addon-container">
          <span class="selectLabel">采集类型</span>
          <a-select
            v-model:value="queryParams.collectType"
            style="width: 120px"
            :options="collectTypeOptions"
            :allow-clear="true"
            size="small"
          />
        </div>
      </a-form-item>

      <a-form-item>
        <a-button type="primary" @click="handleSearch">查询</a-button>
        <a-button style="margin-left: 8px" @click="resetForm">重置</a-button>
      </a-form-item>
    </a-form>

    <!-- 表格区域 -->
    <div>
      <a-table
        :columns="columns"
        :data-source="tableData"
        :pagination="pagination"
        :row-selection="rowSelection"
        row-key="id"
        @change="handleTableChange"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSubmit" :disabled="!tableSelect.length">
        确定
      </a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { createSectedTaskList,submitTask,getAllCollectType } from '@/api/healthChcek/index.ts'
import { handlePostData } from '../config'
import { message } from 'ant-design-vue'
const emits = defineEmits(['submitSuccess'])
const modelValue = ref(false)
const tableData = ref([])

const tableSelect = ref([])
const echoSelectedRowKeys = ref([]) // 备份使用，选择设备后点击确定进行备份，再次选择后取消的话就使用备份数据
const echoTableSelect = ref([])
// 查询参数
const queryParams = ref({
  taskName: '',
  collectType: 'all'
})

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
})
const loading = ref(false)
const submitLoading = ref(false)
// 选中的行
const selectedDataRows = ref([])

const columns = computed(() => [
  { title: '任务名称', dataIndex: 'taskName', key: 'taskName' },
  { title: '设备数量', dataIndex: 'deviceSum', key: 'deviceSum' },
  { title: '采集类型', dataIndex: 'collectTypeDescription', key: 'collectTypeDescription' },
  { title: '采集策略', dataIndex: 'collectPolicyDescription', key: 'collectPolicyDescription' },
  { title: '最后一次采集时间', dataIndex: 'startTime', key: 'startTime' }
])


// 行选择配置
const rowSelection = computed(() => {
  return {
    fixed: true,
    selectedRowKeys: tableSelect.value.map(item => item.id), // 使用id作为选中标识
    onSelect: (record, selected) => {
      if (selected) {
        if (!tableSelect.value.some(item => item.id === record.id)) {
          tableSelect.value.push(record)
        }
      } else {
        const index = tableSelect.value.findIndex(item => item.id === record.id)
        if (index > -1) {
          tableSelect.value.splice(index, 1)
        }
      }
    },
    onSelectAll: (selected, _, changeRows) => {
      if (selected) {
        // 添加当前页所有可选的记录（过滤掉已存在的和禁用的）
        changeRows
          .forEach(row => {
            if (!tableSelect.value.some(item => item.id === row.id)) {
              tableSelect.value.push(row)
            }
          })
      } else {
        // 移除当前页所有记录
        changeRows.forEach(row => {
          const index = tableSelect.value.findIndex(item => item.id === row.id)
          if (index > -1) {
            tableSelect.value.splice(index, 1)
          }
        })
      }
    },
  }
})

function resetForm() {
  resetFormFunc()
  handleSearch()
}
function resetFormFunc() {
   Object.assign(queryParams.value, {
    collectType: 'all',
    taskName: '',
  })
}
// 搜索方法
const handleSearch = () => {
  pagination.value.current = 1
  getTableData()
}

// 重置查询
const resetQuery = () => {
  queryParams.value = {
    taskName: '',
    collectType: 'all'
  }
  handleSearch()
}

// 表格分页/排序变化
const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  getTableData()
}

// 确定选择
const handleSubmit = () => {
   if (!tableSelect.value.length) {
    return message.warning('请勾设备数据！')
  }
  const taskIds = tableSelect.value.map(item=> ({id: item.id, collectType: item.collectType}))
  submitLoading.value = true
  submitTask(taskIds)
    .then((res) => {
      if (res.code === 0) {
        const {  analysisScene,analysisSecondScene,deviceCount,analyzable, detail } = res.data
        if(analyzable) {
          echoTableSelect.value = JSON.parse(JSON.stringify(tableSelect.value))
          emits('submitSuccess', { analysisScene,analysisSecondScene,deviceCount,analyzable, taskList: tableSelect.value.map(item=> ({id: item.id, collectType: item.collectType,taskName: item.taskName}))})
          handleClose()
        } else {
          message.error(detail)
        }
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

// 取消选择
const handleCancel = () => {
  modelValue.value = false
  selectedDataRows.value = []
}
function onCleanSelected() {
  tableSelect.value = []
}

function handleClose() {
  submitLoading.value = false
  tableSelect.value = JSON.parse(JSON.stringify(echoTableSelect.value))
  modelValue.value = false
}

function cancelSelectTask(id) {
  echoTableSelect.value = echoTableSelect.value.filter(item=> item.id !== id)
}
function getTableData(resetPageIndex) {
  loading.value = true
  if (resetPageIndex) {
    pagination.value.current = 1
  }
  const { current: pageNum, pageSize: size } = pagination.value
  // 获取设备表格数据
  const postData = {
    ...queryParams.value,
    pageModel: {
      pageNum,
      size,
    },
    taskId: taskId.value || undefined
  }
  const parameter = handlePostData(postData)
  createSectedTaskList(parameter)
    .then((res) => {
      tableData.value = res.data?.content || []
      pagination.value.total = res.data?.totalElements || 0
    })
    .catch(() => {
      tableData.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}

const collectTypeOptions = ref([])
function getCollectList() {
  getAllCollectType()
    .then((res) => {
      const selectOptions = res?.data || []
      collectTypeOptions.value = [{value: 'all', label: '全部'}, ...selectOptions.map(m => ({ label: m.name, value: m.code }))]
    })
    .catch((error) => {
      console.log('error', error)
    })
}
const taskId = ref('')
defineExpose({
  open(taskList, id) {
    modelValue.value = true;
    tableSelect.value = JSON.parse(JSON.stringify(taskList))
    taskId.value = id;
    console.log(taskId.value)
    resetFormFunc()
    getTableData(true)
    // 获取采集类型
    getCollectList()
  },
})
</script>

<style scoped>
/* 复用相同的样式 */
.ant-form-inline .ant-form-item {
  margin-bottom: 16px;
}
.selectLabel {
  line-height: 30px;
  background: #f3f3f3;
  border-bottom: 1px solid #f3f3f3;
  display: inline-block;
  padding: 0 6px;
  color: #6d6a6a;
}
:deep(.select-addon-container .ant-select-selector) {
  border: none !important;
}
.select-addon-container {
  border: 1px solid #ccc;
  border-radius: 3px;
  margin-right: 12px;
}
</style>