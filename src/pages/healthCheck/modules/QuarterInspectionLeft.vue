<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { SelectProps } from 'ant-design-vue'
import { StopFilled } from '@ant-design/icons-vue'
import { handlePostData } from '../config'
import CollectResultExportModal from '../components/CollectResultExportModal.vue'
import ConfirmCollectModal from '../components/ConfirmModal.vue'
import ManualInspectModal from './ManualInspectModal.vue'
import uc20ChecktItemModal from './uc20ChecktItemModal.vue'
import {
  // CollectStatusMap,
  CollectTypeMap,
  DeviceTypeEnum,
  StatusEnum,
  detailStatusMap,
  taskStatusEnum,
} from '@/api/healthChcek/types'
import { taskDevices, timeRecords } from '@/api/inspection/collection'
import newPagination from '@/components/newpagination/index.vue'
import { useLayoutMenuInject } from '@/components/page-container/context.ts'
// import { getStrFullLength } from '@/pages/prevention/custom-inspection/modules/config'

const props = defineProps({
  taskObj: { type: Object, required: true },
})
const emits = defineEmits<{ (e: 'openDetail'): void }>()
const { layoutMenu: layoutMenuStore } = useLayoutMenuInject()
const { menuDataMap } = (storeToRefs as any)(layoutMenuStore)
const route = useRoute()
function setBreadcrumbTitle(title?: string) {
  const key: string = route.meta?.originPath ?? route.path
  if (key && menuDataMap.value.has(key)) {
    const curItem = menuDataMap.value.get(key)
    curItem.title = title
  }
}
const { t } = useI18n()
const message = useMessage()
const columns = ref([
  {
    title: t('inspection.collection.device-name'),
    dataIndex: 'deviceName',
    // customHeaderCell: () => ({
    //   style: { whiteSpace: 'nowrap' },
    // }),
    customCell: () => ({ style: { minWidth: '80px' } }),
  },
  {
    title: t('inspection.collection.IPAddress'),
    dataIndex: 'deviceIP',
    customHeaderCell: () => ({
      style: { whiteSpace: 'nowrap' },
    }),
    customCell: () => ({ style: { whiteSpace: 'nowrap', minWidth: '80px' } }),
  },
  {
    title: t('inspection.collection.deviceType'),
    dataIndex: 'deviceType2',
    width: 120,
  },
  {
    title: t('inspection.collection.device-model'),
    dataIndex: 'deviceModel',
    // customHeaderCell: () => ({
    //   style: { whiteSpace: 'nowrap' },
    // }),
    customCell: () => ({ style: { minWidth: '60px' } }),
  },
  {
    title: t('inspection.collection.inspectProgress'),
    dataIndex: 'percent',
    customHeaderCell: () => ({
      style: { whiteSpace: 'nowrap' },
    }),
    customCell: () => ({ style: { whiteSpace: 'nowrap', minWidth: '100px' } }),
  },
  {
    title: '采集结果',
    dataIndex: 'collectStatusDesc',
    width: 150,
  },
  {
    title: t('inspection.collection.action'),
    dataIndex: 'action',
    width: 120,
  },
])
const tableData = ref([])
const formState = reactive({
  taskRecordId: undefined,
  status: 'all',
  search: '',
})

const allArr = [
  {
    value: 'all',
    label: t('inspection.collection.All'),
  },
]
const statusOptions = ref<SelectProps['options']>(allArr)
function getCategoryList() {
  statusOptions.value = [...allArr, ...Object.keys(detailStatusMap).map(m => ({ label: detailStatusMap[m], value: m }))]
}
// const getTaskStatusIcon = (type, taskStatus) => isRunning.value || !CollectStatusMap[type].showStatus.includes(taskStatus)
const ConfirmModalRef = ref()
const CollectResultExportRef = ref()
const ManualInspectRef = ref()
const UC20ManualInspectRef = ref()
const loading = ref<boolean>(false)
const isShowRight = ref<boolean>(false)
const isRunning = ref(false)
const taskCollecting = ref(false)
// const taskRecordInfo = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
})
const selectTime = ref('')
function selectChange(value, label) {
  formState.taskRecordId = value
  selectTime.value = label
  getTableData(true)
}

function getTableData(resetPageIndex?: boolean) {
  loading.value = true
  if (resetPageIndex) {
    pagination.value.current = 1
  }
  const { current: pageNum, pageSize: size } = pagination.value
  // 获取设备表格数据
  const postData = {
    taskId: props.taskObj.taskId,
    pageModel: {
      pageNum,
      size,
    },
    ...formState,
  }
  const parameter = handlePostData(postData)
  taskDevices(parameter)
    .then((res) => {
      tableData.value = res.data?.deviceList || []
      pagination.value.total = res.data?.total || 0
      isRunning.value = res.data?.isRunning || false
      taskCollecting.value = res.data?.taskCollecting || false
      // taskRecordInfo.value = res.data?.taskRecordInfo || ''
      setBreadcrumbTitle(res.data?.taskRecordInfo || '采集详情')
      if (!isRunning.value) {
        clearInterval()
      }
      else {
        initInterval()
      }
    })
    .catch(() => {
      tableData.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}
function showConfirm(btnType: number, record: any) {
  ConfirmModalRef.value?.open(btnType, { taskRecordId: formState.taskRecordId, taskId: record.id, uuid: [record.deviceUuid] })
}
function exportResult() {
  CollectResultExportRef.value?.open(props.taskObj.taskId, formState.taskRecordId ? Number(formState.taskRecordId) : 0)
}
function toDetail(record) {
  if (!record.collectFilePath) {
    message.error(`${t('inspection.collection.no-data')}`)
    return
  }

  isShowRight.value = true
  emits('openDetail', record)
}
function startCheck(record) {
  if (record.deviceType1 === DeviceTypeEnum.BUSINESS_SOFTWARE) {
    UC20ManualInspectRef.value?.open(record)
  }
  else if (record.deviceType1 === DeviceTypeEnum.SOLUTION) {
    ManualInspectRef.value?.open(record)
  }
}

let timer = null
function initInterval() {
  clearInterval()

  timer = window.setInterval(() => {
    getTableData()
  }, 3000)
}

function clearInterval() {
  if (timer !== null) {
    window.clearInterval(timer)
  }
}
function getTimeRecords() {
  timeRecords(props.taskObj.taskId)
    .then((res) => {
      const timeRecordArr = res?.data || []
      const timeOptions = timeRecordArr.map(m => ({ label: m.display, value: m.value }))
      formState.taskRecordId = timeOptions[0]?.value || ''
      getTableData(true)
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {})
}

onUnmounted(() => {
  clearInterval()
})

onMounted(() => {
  getCategoryList()
  getTimeRecords()
})
</script>

<script lang="ts">
export default {
  name: 'QuarterInspectionLeft',
}
</script>

<template>
  <a-card :style="{ width: isShowRight ? '60%' : '100%', minHeight: 'calc(-190px + 100vh)' }" size="small">
    <!-- <template #title>
      <a-breadcrumb>
        <a-breadcrumb-item>{{ t('menu.inspection') }}</a-breadcrumb-item>
        <a-breadcrumb-item>
          <router-link to="/inspection/collection">
            {{ t('menu.inspection.collection') }}
          </router-link>
        </a-breadcrumb-item>
        <a-breadcrumb-item v-if="taskRecordInfo">
          {{ taskRecordInfo }}
        </a-breadcrumb-item>
      </a-breadcrumb>
    </template> -->
    <div class="quarter-form">
      <a-button type="link" size="small" @click="exportResult">
        <IconFont type="icon-export" />
        {{ t('inspection.collection.Export') }}
      </a-button>

      <a-row :gutter="10" justify="end" :wrap="false">
        <!-- <a-col :flex="3">
          <a-form-item :label="t('inspection.collection.collect-time')">
            <CollectTimeSelect :value="formState.taskRecordId" style="width: 260px" :task-id="props.taskObj.taskId" @select-change="selectChange" @request-success="selectChange" />
          </a-form-item>
        </a-col> -->
        <a-col :flex="1">
          <a-form-item :label="t('inspection.collection.collect-status')">
            <a-select v-model:value="formState.status" :options="statusOptions" style="width: 110px" :placeholder="t('inspection.collection.select-collect-status')" @change="getTableData(true)" />
          </a-form-item>
        </a-col>
        <a-col :flex="1">
          <a-form-item>
            <a-input-search v-model:value="formState.search" style="width: 200px" :placeholder="t('inspection.collection.search-ip-or-task-name')" :loading="searchLoading" allow-clear @search="getTableData(true)" />
          </a-form-item>
        </a-col>
      </a-row>
    </div>

    <a-table row-key="id" class="detail-table" :columns="columns" :data-source="tableData" :scroll="{ x: 'max-content' }" size="small" sticky :loading="loading" :pagination="false">
      <template #bodyCell="{ column, text, record }">
        <template v-if="column.dataIndex === 'percent'">
          <div v-if="record.collectStatus" :class="record.collectStatus === taskStatusEnum.RUNNING ? 'progress-run-col' : 'progress-col'">
            <a-tooltip placement="top" :overlay-style="{ maxWidth: '1000px' }">
              <template #title>
                <div style="white-space: pre">
                  {{ record.failedReason || record.collectStatusDesc }}
                </div>
              </template>
              <a-progress :percent="text" :show-info="record.collectStatus === taskStatusEnum.RUNNING" :stroke-color="CollectTypeMap[record.collectStatus].color" />
              <a-button v-if="record.collectStatus !== taskStatusEnum.RUNNING && record.collectStatus !== taskStatusEnum.CANCELLED" type="link" size="small">
                <IconFont :type="CollectTypeMap[record.collectStatus].icon" :style="{ 'color': CollectTypeMap[record.collectStatus].color, 'font-size': '18px' }" />
              </a-button>
              <a-button v-if="record.collectStatus === taskStatusEnum.CANCELLED" type="link" size="small">
                <StopFilled style="color: #c0c6cf; font-size: 16px" />
              </a-button>
            </a-tooltip>
          </div>
        </template>
        <!-- <template
          v-if="
            ['collectStatusDesc'].includes(column.dataIndex)
          "
        >
          <template v-if="text">
            <a-tooltip
              v-if="getStrFullLength(text) > 18"
              :title="text"
              :overlay-style="{ whiteSpace: 'pre-wrap', maxWidth: '300px' }"
            >
              <span
                style="
                  min-width: 150px;
                  max-width: 150px;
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
            <!-- 详情都显示，解决方案显示人工检查，有在采集中的任务就禁用重新采集 -->
            <a-tooltip placement="top" :title="t('inspection.collection.Detail')">
              <a-button type="link" size="small" @click="toDetail(record)">
                <IconFont type="icon-folder" />
              </a-button>
            </a-tooltip>
            <a-tooltip placement="top" :title="t('inspection.collection.ReStartCollect')">
              <!-- 前边页面任务执行时详情页的重新采集禁用 -->
              <a-button :disabled="isRunning" type="link" size="small" @click="showConfirm(StatusEnum.REQUARTERCOLLECT, record)">
                <IconFont type="icon-restart" />
              </a-button>
            </a-tooltip>
            <a-tooltip placement="top" :title="t('inspection.collection.manual-inspect')">
              <a-button v-if="[DeviceTypeEnum.SOLUTION, DeviceTypeEnum.BUSINESS_SOFTWARE].includes(record.deviceType1)" type="link" size="small" @click="startCheck(record)">
                <IconFont type="icon-check" />
              </a-button>
            </a-tooltip>
          </div>
        </template>
      </template>
    </a-table>
    <new-pagination v-model:current="pagination.current" v-model:page-size="pagination.pageSize" :total="pagination.total" :is-show-select="false" @get-data="getTableData" />
  </a-card>

  <!-- 重新采集弹窗 -->
  <ConfirmCollectModal ref="ConfirmModalRef" @submit-success="getTableData" />

  <!-- 导出采集结果 -->
  <CollectResultExportModal ref="CollectResultExportRef" />
  <!-- 解决方案人工检查 -->
  <ManualInspectModal ref="ManualInspectRef" @submit-success="getTableData" />
  <!-- UC2.0人工检查 -->
  <uc20ChecktItemModal ref="UC20ManualInspectRef" @submit-success="getTableData" />
</template>

<style scoped>
.tableBtn span {
  margin-left: 6px;
  font-size: 18px;
  /* color: #1677ff; */
}
.tableBtn :deep(.ant-btn.ant-btn-sm) {
  padding: 2px 4px;
}
.quarter-form {
  display: flex;
  justify-content: space-between;
}
.quarter-form :deep(.ant-form-item) {
  margin-bottom: 16px;
}
/* .tableBtn .disabledIcon {
  color: rgba(0, 0, 0, 0.25);
  cursor: not-allowed;
} */
.detail-table {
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
</style>
