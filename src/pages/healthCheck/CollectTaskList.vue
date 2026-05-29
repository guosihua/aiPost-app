<script setup lang="ts">
import { computed, createVNode, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ExclamationCircleOutlined, FormOutlined, StopFilled } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { handlePostData } from './config'
import CollectTaskHeader from './components/CollectTaskHeader.vue'
import ConfirmCollectModal from './components/ConfirmModal.vue'
import SelectDeviceModal from './components/SelectDeviceModal.vue'
import DeleteHistoryRecord from './modules/DeleteHistoryRecord.vue'
import CollectResultExportModal from './components/CollectResultExportModal.vue'
import { CollectTypeMap, StatusEnum, taskStatusEnum } from '@/api/healthChcek/types'
import { taskList } from '@/api/inspection/collection'
import newPagination from '@/components/newpagination/index.vue'
import { downloadAnalyzeReport } from '@/api/inspection/analyze/index'
import { startTask } from '@/api/inspection/collection/index'
// import { getStrFullLength } from '@/pages/prevention/custom-inspection/modules/config'

const { orgUuid } = storeToRefs(useAppStore())

const { t } = useI18n()
const router = useRouter()

const columns = ref([
  {
    title: t('inspection.collection.taskName'),
    dataIndex: 'taskName',
  },
  {
    title: t('inspection.collection.collectType'),
    dataIndex: 'collectType',
    width: 120,
  },
  {
    title: t('inspection.collection.deviceSum'),
    dataIndex: 'deviceSum',
    width: 80,
  },
  {
    title: t('inspection.collection.executeCycle'),
    dataIndex: 'executeCycle',
    width: 140,
  },
  {
    title: t('inspection.collection.createTime'),
    dataIndex: 'createTime',
  },
  // {
  //   title: t('inspection.collection.collectPolicy'),
  //   dataIndex: 'collectPolicy',
  //   customHeaderCell: () => ({
  //     style: { whiteSpace: 'nowrap' },
  //   }),
  //   customCell: () => ({ style: { minWidth: '80px' } }),
  // },
  {
    title: t('inspection.collection.lastExecutiontTime'),
    dataIndex: 'lastStartTime',
  },
  {
    title: t('inspection.collection.progress'),
    dataIndex: 'percent',
  },
  {
    title: '分析详情',
    dataIndex: 'detail',
    width: 150,
  },
  {
    title: t('inspection.collection.action'),
    dataIndex: 'action',
    width: 260,
    fixed: 'right',
  },
])
const tableData = ref([])
const isCollecting = ref(false)

const formData = reactive({
  collectType: 'all',
  taskName: '',
})

const ConfirmModalRef = ref()
const SelectDeviceModalRef = ref()
const DeleteHistoryRecordRef = ref()
const CollectResultExportRef = ref()
const loading = ref<boolean>(false)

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
function handleSearch(formState) {
  Object.assign(formData, formState)
  onCleanSelected()
  getTableData(true)
}

let timer = null
function initInterval() {
  clearInterval()

  timer = window.setInterval(() => {
    getTableData(false, 'setTimeout')
  }, 3000)
}

function clearInterval() {
  if (timer !== null) {
    window.clearInterval(timer)
  }
}
function confirmSuccess() {
  onCleanSelected()
  getTableData()
}

function getTableData(resetPageIndex?: boolean, type) {
  if (type !== 'setTimeout') {
    loading.value = true
  }
  if (resetPageIndex) {
    pagination.value.current = 1
  }
  const { current: pageNum, pageSize: size } = pagination.value
  const postData = {
    ...formData,
    areaUuid: orgUuid.value,
    pageModel: {
      pageNum,
      size,
    },
  }
  const parameter = handlePostData(postData)
  taskList(parameter)
    .then((res) => {
      tableData.value = res.data?.taskList?.content || []
      pagination.value.total = res.data?.taskList?.page?.totalElements || 0
      isCollecting.value = res.data?.isExistTaskRunning || false
      if (!isCollecting.value) {
        clearInterval()
      }
      else {
        initInterval()
      }
    })
    .catch((error) => {
      console.log(error)
      tableData.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}
// 编辑采集任务
function selectDevice(record) {
  router.push({ name: 'EditCollectTask', params: { taskId: record.id } })
}
function deleteDevice(record) {
  DeleteHistoryRecordRef.value?.open(record)
}
function showConfirm(btnType: number, record: any) {
  if (btnType === StatusEnum.STARTCOLLECT) {
    Modal.confirm({
      title: '确认开始采集?',
      closable: true,
      centered: true,
      cancelText: '取消',
      okText: '确认',
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        startTask({ taskId: record.id }).then((res) => {
          if (res.code === 0) {
            message.success(res.message)
            confirmSuccess()
          }
          else {
            message.error(res.message)
          }
        })
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }
  else {
    ConfirmModalRef.value?.open(btnType, { taskId: record.id, num: record.deviceSum })
  }
}
function handleDelete() {
  ConfirmModalRef.value?.open(StatusEnum.DELETECOLLECT, { taskId: selectedRowKeys.value.map(item => ({ collectTaskId: item.id, analysisTaskId: item.analysisId })) })
}
function exportResult(record: any) {
  CollectResultExportRef.value?.open(record.id)
}
function handleInspect(row) {
  const { id } = row
  // 任务执行时详情页的重新采集禁用
  router.push({ name: 'QuarterInspection', params: { id } })
}
function getBtnTitle(item, record) {
  if ([StatusEnum.STOPCOLLECT, StatusEnum.PAUSECOLLECT].includes(item.status) && record.isAnalyzing) {
    if (item.status === StatusEnum.STOPCOLLECT) {
      return '正在分析，不可取消'
    }
    else if (item.status === StatusEnum.PAUSECOLLECT) {
      return '正在分析，不可暂停'
    }
  }
  else {
    return item.title
  }
}
function getTaskStatusIcon(type, record) {
  const { taskStatus, isAnalyzing } = record
  // if (!CollectStatusMap[type].showStatus.includes(taskStatus))
  //   return true
  // if (!isCollecting.value)
  //   return false
  // return type === StatusEnum.STARTCOLLECT || type === StatusEnum.CONTINUECOLLECT || type === StatusEnum.RECOLLECT
  if (type === StatusEnum.STARTCOLLECT) { // 开始按钮
    return [taskStatusEnum.RUNNING, taskStatusEnum.PAUSED, taskStatusEnum.WAITING].includes(taskStatus)
  }
  else if (type === StatusEnum.STOPCOLLECT || type === StatusEnum.PAUSECOLLECT) { // 取消或暂停按钮
    return !([taskStatusEnum.RUNNING].includes(taskStatus) && !isAnalyzing)
  }
  else if (type === StatusEnum.RECOLLECT) { // 重新采集按钮
    return !([taskStatusEnum.FAILED, taskStatusEnum.EXCEPTION, taskStatusEnum.PARTIALLY_FAILED].includes(taskStatus))
  }
  else if (type === StatusEnum.CONTINUECOLLECT) { // 继续采集
    return ![taskStatusEnum.PAUSED].includes(taskStatus)
  }
}
// RUNNING = 'RUNNING', //采集中
//   FAILED = 'FAILED', //采集失败
//   EXCEPTION = 'EXCEPTION', // 采集异常
//   CANCELLED = 'CANCELLED', //采集取消
//   PAUSED = 'PAUSED', //采集暂停
//   CREATED = 'CREATED', //创建
//   SUCCESS = 'SUCCESS', // 采集完成
//   PARTIALLY_FAILED = 'PARTIALLY_FAILED', //部分失败
const getRunIcon = taskStatus => taskStatus === taskStatusEnum.RUNNING
function disabledFunc(taskStatus, type) {
  if ([StatusEnum.STARTCOLLECT, StatusEnum.CONTINUECOLLECT, StatusEnum.RECOLLECT].includes(type)) { // 开始采集、继续采集和重新采集失败设备的禁用情况和isCollecting无关，只要状态不是RUNNING就可用
    return taskStatus === taskStatusEnum.RUNNING
  }
  else {
    // 如果为true的话，只有状态为RUNNING的取消和暂停按钮可用
    if (isCollecting.value) {
      if (taskStatus === taskStatusEnum.RUNNING) {
        return ![StatusEnum.STOPCOLLECT, StatusEnum.PAUSECOLLECT].includes(type)
      }
      else { // 状态不是RUNNING的数据，查看详情，导出，查看分析详情，编辑，下载报告应该是可以用的
        // 分析详情，导出采集包，编辑，下载分析报告：RUNNING不可用 与isExistTaskRunning无关
        return type !== false
      }
    }
    else {
      return false
    }
  }
}
const collectList = ref([
  // 开始采集
  { status: StatusEnum.STARTCOLLECT, title: t('inspection.collection.StartCollect'), icon: 'icon-open' },
  // 停止采集
  { status: StatusEnum.STOPCOLLECT, title: t('inspection.collection.CancelCollect'), icon: 'icon-stop' },
  // 暂停采集
  { status: StatusEnum.PAUSECOLLECT, title: t('inspection.collection.PauseCollect'), icon: 'icon-pause' },
  // 继续采集
  { status: StatusEnum.CONTINUECOLLECT, title: t('inspection.collection.ContinueCollect'), icon: 'icon-history' },
  // 重新采集
  { status: StatusEnum.RECOLLECT, title: t('inspection.collection.ReCollectFailDevicesAgain'), icon: 'icon-restart' },
])

function viewResult(record) {
  router.push({ path: '/inspection/quarterlyInspection', query: { taskId: record.analysisId, devType: record.analysisScene, secondScene: record.analysisSecondScene } })
}
async function downloadReport(record) {
  try {
    const res = await downloadAnalyzeReport(record.analysisId)
    const disposition = res.headers['content-disposition']
    const fileName = decodeURI(
      disposition.substring(disposition.indexOf('filename=') + 9, disposition.length),
    )
    const blob = new Blob([res.data], {
      type: res.data.type,
    })
    if (window.navigator.msSaveBlob) {
      window.navigator.msSaveBlob(blob, fileName)
    }
    else {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.style.display = 'none'
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }
  catch (error) {
    console.log(error)
  }
}
function delDataFunc(record) {
  ConfirmModalRef.value?.open(StatusEnum.DELETECOLLECT, { taskId: [{ collectTaskId: record.id, analysisTaskId: record.analysisId }] })
}

onUnmounted(() => {
  clearInterval()
})
onMounted(() => {
  getTableData(true)
})
watch(
  () => orgUuid.value,
  (value) => {
    Object.assign(formData, {
      collectType: 'all',
      taskName: '',
    })
    if (value) {
      getTableData(true)
    }
  },
  { deep: true, immediate: true },
)
</script>

<script lang="ts">
export default {
  name: 'CollectTaskList',
}
</script>

<template>
  <!-- <page-container> -->
    <a-card :key="orgUuid" :style="{ minHeight: 'calc(-190px + 100vh)' }">
      <CollectTaskHeader :form-data="formData" :table-select="tableSelect" @handle-search="handleSearch" @handle-delete="handleDelete" />

      <a-table row-key="id" class="taskTable" :row-selection="rowSelection" :columns="columns" :data-source="tableData" sticky size="small" :loading="loading" :pagination="false">
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'percent'">
            <div v-if="record.taskStatus" :class="getRunIcon(record.taskStatus) ? 'progress-run-col' : 'progress-col'">
              <a-tooltip placement="top" :title="record.detail" :overlay-style="{ whiteSpace: 'pre-wrap' }">
                <a-progress :percent="text" :show-info="getRunIcon(record.taskStatus)" :stroke-color="CollectTypeMap[record.taskStatus].color" />
                <a-button v-if="!getRunIcon(record.taskStatus) && record.taskStatus !== taskStatusEnum.CANCELLED" type="link" size="small">
                  <IconFont :type="CollectTypeMap[record.taskStatus].icon" :style="{ 'color': CollectTypeMap[record.taskStatus].color, 'font-size': '18px' }" />
                </a-button>
                <a-button v-if="record.taskStatus === taskStatusEnum.CANCELLED" type="link" size="small">
                  <StopFilled style="color: #c0c6cf; font-size: 16px" />
                </a-button>
              </a-tooltip>
            </div>
          </template>
          <!-- <template
            v-else-if="
              ['detail'].includes(column.dataIndex)
            "
          >
            <template v-if="text">
              <a-tooltip
                v-if="getStrFullLength(text) > 18"
                :title="text"
                :overlay-style="{ whiteSpace: 'pre-wrap' }"
              >
                <span
                  style="
                    min-width: 140px;
                    max-width: 140px;
                    text-overflow: ellipsis;
                    display: inline-block;
                    overflow: hidden;
                    white-space: nowrap;
                  "
                >{{ text }}</span>
              </a-tooltip>
              <span v-else>
                {{ text }}
              </span>
            </template>
          </template> -->
          <template v-if="column.dataIndex === 'action'">
            <div class="tableBtn">
              <!-- 采集按钮相关 -->
              <a-tooltip v-for="(item, index) in collectList" :key="index" placement="top" :title="getBtnTitle(item, record)">
                <a-button :disabled="disabledFunc(record.taskStatus, item.status) || getTaskStatusIcon(item.status, record)" type="link" size="small" @click="showConfirm(item.status, record)">
                  <IconFont :type="item.icon" />
                </a-button>
              </a-tooltip>
              <!-- 详情 -->
              <a-tooltip placement="top" title="查看采集详情">
                <a-button type="link" size="small" @click="handleInspect(record)">
                  <IconFont type="icon-Hamburg_menu" />
                </a-button>
              </a-tooltip>
              <!-- 导出 -->
              <a-tooltip placement="top" title="导出采集结果">
                <a-button :disabled="disabledFunc(record.taskStatus, false) || getRunIcon(record.taskStatus)" type="link" size="small" @click="exportResult(record)">
                  <IconFont type="icon-export" />
                </a-button>
              </a-tooltip>
              <!-- 编辑任务 -->
              <a-tooltip placement="top" title="编辑任务">
                <a-button :disabled="disabledFunc(record.taskStatus, false) || getRunIcon(record.taskStatus)" type="link" size="small" @click="selectDevice(record)">
                  <!-- <IconFont type="icon-select_file" /> -->
                  <FormOutlined />
                </a-button>
              </a-tooltip>
              <!-- 删除历史记录 -->
              <!-- <a-tooltip placement="top" :title="t('inspection.collection.DeleteHistoryRecord')">
                <a-button :disabled="getRunIcon(record.taskStatus)" type="link" size="small" @click="deleteDevice(record)">
                  <IconFont type="icon-delete" />
                </a-button>
              </a-tooltip> -->
              <a-tooltip placement="top" title="查看分析结果">
                <a-button :disabled="disabledFunc(record.taskStatus, false) || getRunIcon(record.taskStatus) || !record.analysisId || !record.viewAnalysisDetailEnable" type="link" size="small" @click="viewResult(record)">
                  <IconFont type="icon-list_display" />
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="查看生成报告">
                <a-button :disabled="disabledFunc(record.taskStatus, false) || getRunIcon(record.taskStatus) || !record.analysisId || record.reportEnable !== 1" type="link" size="small" @click="downloadReport(record)">
                  <IconFont type="icon-allocation" />
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="删除">
                <a-button type="link" size="small" :disabled="disabledFunc(record.taskStatus, false) || getRunIcon(record.taskStatus)" @click="delDataFunc(record)">
                  <IconFont type="icon-delete" />
                </a-button>
              </a-tooltip>
            </div>
          </template>
        </template>
      </a-table>
      <new-pagination v-model:current="pagination.current" v-model:page-size="pagination.pageSize" :total="pagination.total" :selected-num="selectedRowKeys.length" @get-data="getTableData" @clear-select="onCleanSelected" />
    </a-card>
    <!-- 采集确认弹窗 -->
    <ConfirmCollectModal ref="ConfirmModalRef" @submit-success="confirmSuccess()" />
    <!-- 选择设备弹窗 -->
    <SelectDeviceModal ref="SelectDeviceModalRef" @submit-success="getTableData()" />
    <DeleteHistoryRecord ref="DeleteHistoryRecordRef" @submit-success="getTableData(true)" />
    <!-- 导出采集结果 -->
    <CollectResultExportModal ref="CollectResultExportRef" />
  <!-- </page-container> -->
</template>

<style scoped>
.tableBtn span {
  font-size: 16px;
}
.tableBtn :deep(.ant-btn.ant-btn-sm) {
  padding: 2px 2px;
}
.taskTable {
  margin: 10px 0;
}
.progress-col :deep(.ant-progress-line) {
  display: inline-block;
  width: 80%;
}
.progress-run-col :deep(.ant-progress-line) {
  display: inline-block;
  width: 100%;
}
.progress-col :deep(.ant-btn.ant-btn-sm) {
  width: 10%;
  padding: 6px 2px 2px;
}
.progress-col {
  padding-right:12px;
}
</style>
