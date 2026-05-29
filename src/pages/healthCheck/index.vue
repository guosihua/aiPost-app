<script setup lang="ts">
import { computed, createVNode, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ExclamationCircleOutlined, FormOutlined, StopFilled } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { handlePostData } from './config'
import CollectTaskHeader from './components/CollectTaskHeader.vue'
import ConfirmCollectModal from './components/ConfirmModal.vue'
import CollectResultExportModal from './components/CollectResultExportModal.vue'
import { CollectTypeMap, StatusEnum, taskStatusEnum } from '@/api/healthChcek/types'
import newPagination from '@/components/newpagination/index.vue'
import dayJS from 'dayjs'
import { healthCheckList,startTaskApi, cancelTaskApi,checkDeleteTask,deleteTask,downloadAnalyzeReport,reCollectFailedDevices } from '@/api/healthChcek/index.ts'
const router = useRouter()

const columns = ref([
  {
    title: '任务名称',
    dataIndex: 'taskName',
    width: 240
  },
  {
    title: '设备数量',
    dataIndex: 'deviceSum',
    width: 80,
  },
  {
    title: '任务类型',
    dataIndex: 'taskType',
    width: 120,
  },
  {
    title: '采集策略',
    dataIndex: 'collectStrategy',
    width: 180
  },
  {
    title: '分析策略',
    dataIndex: 'analysisStrategy',
    width: 140,
  },
  {
    title: '执行周期',
    dataIndex: 'executeCycle',
    width: 180,
  },
  {
    title: '开始时间',
    dataIndex: 'lastStartTime',
    customRender: ({ value }) =>
      value ? dayJS(value).format('YYYY-MM-DD HH:mm:ss') : '--',
    width: 200,
  },
  {
    title: '进度',
    dataIndex: 'percent',
    width: 240
  },
  {
    title: '结束时间',
    dataIndex: 'lastFinishTime',
    customRender: ({ value }) =>
      value ? dayJS(value).format('YYYY-MM-DD HH:mm:ss') : '--',
    width: 200,
  },
  {
    title: '操作',
    dataIndex: 'action',
    width: 200,
    fixed: 'right',
  },
])
const tableData = ref([])
const isCollecting = ref(false)

const formData = reactive({
  collectType: 'all',
  taskName: '',
  taskType: 'all'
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
    pageModel: {
      pageNum,
      size,
    },
  }
  const parameter = handlePostData(postData)
  pagination.value.total = tableData.value.length
  healthCheckList(parameter)
    .then((res) => {
      tableData.value = res.data?.taskList?.content || []
      pagination.value.total = res.data?.taskList?.totalElements || 0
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
    // ConfirmModalRef.value?.open(btnType, { taskId: record.id, num: record.deviceSum })
  }
}
function handleDelete() {
  // ConfirmModalRef.value?.open(StatusEnum.DELETECOLLECT, { taskId: selectedRowKeys.value.map(item => ({ collectTaskId: item.id, analysisTaskId: item.analysisId })) })
}
// function handleInspect(row) {
//   const { id } = row
//   // 任务执行时详情页的重新采集禁用
//   router.push({ name: 'QuarterInspection', params: { id } })
// }

function cancelTask(record) {
  Modal.confirm({
      title: '确认取消任务?',
      cancelText: '取消',
      okText: '确认',
      centered: true,
      content: '结束当前任务，如需再次执行，请点击开始或重新采集失败设备。',
      width: 600,
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        cancelTaskApi(record.id).then((res) => {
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
function startTask(record) {
  Modal.confirm({
      title: '确认开始执行?',
      closable: true,
      centered: true,
      cancelText: '取消',
      okText: '确认',
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        startTaskApi({ taskId: record.id }).then((res) => {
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
function reCollectDevice(record) {
  Modal.confirm({
      title: '确定重新采集失败设备？',
      cancelText: '取消',
      okText: '确认',
      centered: true,
      content: '重新采集失败的设备，采集完成后将结果更新到最近一次采集记录中。',
      width: 600,
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        reCollectFailedDevices(record.id).then((res) => {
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
// 下载采集结果
function exportResult(record: any) {
  CollectResultExportRef.value?.open(record.id)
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
// EXCEPTION = 'EXCEPTION', // 采集异常
//   CANCELLED = 'CANCELLED', // 采集取消
//   PAUSED = 'PAUSED', // 采集暂停
//   CREATED = 'CREATED', // 创建
//   WAITING = 'WAITING', // 部分失败
//   // COLLECTED_FAILED = 'COLLECTED_FAILED',
//   // 采集中 RUNNING = COLLECTING || ONLINE_ANALYZING || OFFLINE_ANALYZING
//   COLLECTING = 'COLLECTING',
//   OFFLINE_ANALYZING = 'OFFLINE_ANALYZING',
//   ONLINE_ANALYZING = 'ONLINE_ANALYZING',
//   // 采集失败 FAILED = COLLECTED_FAILED || PACKING_FAILED || UPLOAD_FAILED || POLLING_FAILED || ANALYSIS_FAILED
//   COLLECTED_FAILED = 'COLLECTED_FAILED',
//   PACKING_FAILED = 'PACKING_FAILED',
//   UPLOAD_FAILED = 'UPLOAD_FAILED',
//   POLLING_FAILED = 'POLLING_FAILED',
//   ANALYSIS_FAILED = 'ANALYSIS_FAILED',
//   // 采集完成 SUCCESS = COLLECTED_SUCCESS  || ANALYSIS_SUCCESS
//   ANALYSIS_SUCCESS = 'ANALYSIS_SUCCESS',
//   COLLECTED_SUCCESS = 'COLLECTED_SUCCESS',
//   // 部分失败 PARTIALLY_FAILED = COLLECTED_PARTIALLY_SUCCESS || ANALYSIS_PARTIALLY_SUCCESS
//   ANALYSIS_PARTIALLY_SUCCESS = 'ANALYSIS_PARTIALLY_SUCCESS',
//   COLLECTED_PARTIALLY_SUCCESS = 'COLLECTED_PARTIALLY_SUCCESS',
// const getRunIcon = taskStatus => taskStatus === taskStatusEnum.RUNNING
const isRunning = taskStatus => [taskStatusEnum.COLLECTING, taskStatusEnum.OFFLINE_ANALYZING, taskStatusEnum.ONLINE_ANALYZING].includes(taskStatus)
const isCreateOrWaiting = taskStatus => [taskStatusEnum.CREATED, taskStatusEnum.WAITING].includes(taskStatus)
const isAnalyzeRunning = taskStatus => [
  taskStatusEnum.CREATE,
  taskStatusEnum.WAITING,
  taskStatusEnum.OFFLINE_ANALYZING,
  taskStatusEnum.ONLINE_ANALYZING,
  taskStatusEnum.COLLECTED_FALIED,
  taskStatusEnum.PACKING_FAILED,
  taskStatusEnum.UPLOAD_FAILED,
  taskStatusEnum.POLLING_FAILED,
  taskStatusEnum.ANALYSIS_FAILED,].includes(taskStatus)
function disabledFunc(record, type) {
  let { taskStatus,taskType } = record
  if(taskStatusEnum.WAITING === taskStatus && taskType === '分析') return true
  if (['start', 'edit', 'delete', 'downCollectReport','downAlalyzeReport'].includes(type)) { // 开始采集、继续采集和重新采集失败设备的禁用情况和isCollecting无关，只要状态不是RUNNING就可用
    return isRunning(taskStatus) || (['downCollectReport','downAlalyzeReport'].includes(type) ? taskStatus === taskStatusEnum.CREATED : false)
  } else if(['stop'].includes(type)) {
    return taskStatus !== taskStatusEnum.COLLECTING
  } else if(['reCollect'].includes(type)) {
    return ![taskStatusEnum.COLLECTED_FAILED ,taskStatusEnum.COLLECTED_PARTIALLY_SUCCESS, taskStatusEnum.CANCELLED].includes(taskStatus)
  }
}
// const collectList = ref([
//   // 开始采集
//   { status: StatusEnum.STARTCOLLECT, title: t('inspection.collection.StartCollect'), icon: 'icon-open' },
//   // 停止采集
//   { status: StatusEnum.STOPCOLLECT, title: t('inspection.collection.CancelCollect'), icon: 'icon-stop' },
//   // 暂停采集
//   { status: StatusEnum.PAUSECOLLECT, title: t('inspection.collection.PauseCollect'), icon: 'icon-pause' },
//   // 继续采集
//   { status: StatusEnum.CONTINUECOLLECT, title: t('inspection.collection.ContinueCollect'), icon: 'icon-history' },
//   // 重新采集
//   { status: StatusEnum.RECOLLECT, title: t('inspection.collection.ReCollectFailDevicesAgain'), icon: 'icon-restart' },
// ])

function viewResult(record) {
  router.push({ name: 'ExecutionRecord', query: { taskId: record.id, devType: record.analysisScene, secondScene: record.analysisSecondScene, viewAnalysisDetailEnable: record.viewAnalysisDetailEnable ? 'isShow' : 'noShow', taskType: record.taskType } })
}
async function downloadReport(record) {
  try {
    const res = await downloadAnalyzeReport(record.id)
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
  checkDeleteTask(record.id ).then(res=> {
    if(res.code === 0) { 
      if(res.data.code === 1) {  //表示可以删除
        Modal.confirm({
            title: '确认删除该数据？',
            cancelText: '取消',
            okText: '确认',
            centered: true,
            icon: createVNode(ExclamationCircleOutlined),
            onOk() {
              deleteTask(record.id).then((res) => {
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
      } else if(res.data.code === 2) {  //表示有任务关联此任务
        Modal.confirm({
            title: res.data.msg,
            cancelText: '取消',
            okText: '确认',
            centered: true,
            icon: createVNode(ExclamationCircleOutlined),
            onOk() {
              deleteTask(record.id).then((res) => {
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
      } else {  //表示正在进行的任务
        message.error(res.data.msg)
      }
    } else {
      message.error(res.message)
    }
  })
}
onUnmounted(() => {
  clearInterval()
})
onMounted(() => {
  getTableData(true)
})

function setStatusText(status){
  const statusMap = {
    [taskStatusEnum.EXCEPTION]: '执行异常',
    [taskStatusEnum.CANCELLED]: '已取消',
    [taskStatusEnum.CREATED]: '已创建',
    [taskStatusEnum.WAITING]: '等待中',
    
    // 失败
    [taskStatusEnum.COLLECTED_FAILED]: '执行失败',
    [taskStatusEnum.PACKING_FAILED]: '执行失败',
    [taskStatusEnum.UPLOAD_FAILED]: '执行失败',
    [taskStatusEnum.POLLING_FAILED]: '执行失败',
    [taskStatusEnum.ANALYSIS_FAILED]: '执行失败',
    
    // 成功
    [taskStatusEnum.ANALYSIS_SUCCESS]: '执行成功',
    [taskStatusEnum.COLLECTED_SUCCESS]: '执行成功',
    
    // 部分成功
    [taskStatusEnum.ANALYSIS_PARTIALLY_SUCCESS]: '部分成功',
    [taskStatusEnum.COLLECTED_PARTIALLY_SUCCESS]: '部分成功'
  };
  return statusMap[status];
}
</script>

<script lang="ts">
export default {
  name: 'CollectTaskList',
}
</script>

<template>
    <a-card :key="orgUuid" :style="{ minHeight: 'calc(100vh)' }">
      <CollectTaskHeader :form-data="formData" :table-select="tableSelect" @handle-search="handleSearch" @handle-delete="handleDelete" />

      <a-table row-key="id" class="taskTable"  :columns="columns" :data-source="tableData" sticky size="small" :loading="loading" :pagination="false" :scroll="{ x: 'max-content' }">
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'percent'">
            <div v-if="record.taskStatus" :class="isRunning(record.taskStatus) ? 'progress-run-col' : 'progress-col'">
             <a-tooltip placement="top" :title="record.detail" :overlay-style="{ whiteSpace: 'pre-wrap' }">
                <a-progress v-if="isRunning(record.taskStatus)" :percent="text" :show-info="isRunning(record.taskStatus)" :stroke-color="CollectTypeMap[record.taskStatus].color" />
                <!-- <a-button v-if="isCreateOrWaiting(record.taskStatus)" type="link" size="small">
                  <IconFont :type="CollectTypeMap[record.taskStatus].icon" :style="{ 'color': CollectTypeMap[record.taskStatus].color, 'font-size': '18px' }" />
                </a-button> -->
                <!-- <a-button v-if="record.taskStatus === taskStatusEnum.CANCELLED" type="link" size="small">
                  <StopFilled style="color: #c0c6cf; font-size: 16px" />
                </a-button> -->
                <span v-else :style="{color: CollectTypeMap[record.taskStatus].color}">{{ setStatusText(record.taskStatus) }}</span>
              </a-tooltip>
            </div>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <div class="tableBtn">
              <!-- 采集按钮相关 -->
              <!-- <a-tooltip v-for="(item, index) in collectList" :key="index" placement="top" :title="getBtnTitle(item, record)">
                <a-button :disabled="disabledFunc(record.taskStatus, item.status) || getTaskStatusIcon(item.status, record)" type="link" size="small" @click="showConfirm(item.status, record)">
                  <IconFont :type="item.icon" />
                </a-button>
              </a-tooltip> -->
              <a-tooltip placement="top" title="执行" v-if="!record.percent || record.percent === 100">
                <a-button type="link" size="small" @click="startTask(record)" :disabled="disabledFunc(record, 'start')">
                  <SvgIcon name="health执行" class="svg-icon" style="width: 18px;height: 18px" />
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="停止" v-if="record.percent && record.percent !== 100">
                <a-button type="link" size="small" @click="cancelTask(record)" :disabled="disabledFunc(record, 'stop')">
                  <SvgIcon name="health停止" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              <!-- 编辑任务 -->
              <a-tooltip placement="top" title="编辑" >
                <a-button type="link" size="small" @click="selectDevice(record)" :disabled="disabledFunc(record, 'edit')">
                  <SvgIcon name="health编辑" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="删除" >
                <a-button type="link" size="small" :disabled="disabledFunc(record, 'delete')" @click="delDataFunc(record)">
                  <SvgIcon name="health删除" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="查看执行记录">
                <a-button  type="link" size="small" @click="viewResult(record)" :disabled="isAnalyzeRunning(record.taskStatus) && record.taskType== '分析'">
                  <SvgIcon  name="health查看执行结果" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="重新采集失败设备" >
                <a-button  type="link" size="small" :disabled="disabledFunc(record, 'reCollect')">
                  <SvgIcon name="health重新采集失败设备" class="svg-icon" style="width: 18px;height: 18px" @click="reCollectDevice(record)"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="下载采集结果" >
                <a-button  type="link" size="small" @click="exportResult(record)" :disabled="disabledFunc(record, 'downCollectReport') || record.taskType== '分析'">
                  <SvgIcon name="health下载采集结果" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="下载分析报告">
                <a-button  type="link" size="small" @click="downloadReport(record)" :disabled="disabledFunc(record, 'downAlalyzeReport') || record.reportEnable !== 1">
                  <SvgIcon name="health下载分析报告" class="svg-icon" style="width: 18px;height: 18px"/>
                </a-button>
              </a-tooltip>
              
            </div>
          </template>
        </template>
      </a-table>
      <div style="position: absolute;bottom: 0;width: 100%">
        <new-pagination v-model:current="pagination.current" v-model:page-size="pagination.pageSize" :total="pagination.total" :isShowSelect="false" @get-data="getTableData" />
      </div>
    </a-card>
    <!-- 采集确认弹窗 -->
    <!-- <ConfirmCollectModal ref="ConfirmModalRef" @submit-success="confirmSuccess()" /> -->
    <!-- 选择设备弹窗 -->
    <!-- <SelectDeviceModal ref="SelectDeviceModalRef" @submit-success="getTableData()" /> -->
    <!-- <DeleteHistoryRecord ref="DeleteHistoryRecordRef" @submit-success="getTableData(true)" /> -->
    <!-- 导出采集结果 -->
    <CollectResultExportModal ref="CollectResultExportRef" />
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
  width: 91%;
}
.progress-col :deep(.ant-btn.ant-btn-sm) {
  width: 10%;
  padding: 6px 2px 2px;
}
.progress-col {
  padding-right:12px;
}

.tableBtn /deep/ .ant-btn[disabled] .svg-icon {
  filter: grayscale(100%);
}
</style>
