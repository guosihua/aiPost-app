<template>
  <div class="custom-component">
    <!-- 上部描述信息框 -->
     <div class="topTitle">
          <a-button @click="router.back()"><LeftOutlined style="font-size: 10px"/>返回</a-button>
          <a-typography-title :level="3" style="display: inline-block;margin-left: 12px">
            任务执行记录
          </a-typography-title>
        </div>
    <div style="margin: 0 12px;padding: 12px" class="descrite" >
      <a-descriptions :column="5">
        <a-descriptions-item label="任务名称">{{ dataInfo.taskName }}</a-descriptions-item>
        <a-descriptions-item label="采集策略">{{dataInfo.collectStrategy}}</a-descriptions-item>
        <a-descriptions-item label="分析策略">{{ dataInfo.analysisStrategy }}</a-descriptions-item>
        <a-descriptions-item label="开始时间">{{ dataInfo.lastStartTime }}</a-descriptions-item>
        <a-descriptions-item label="结束时间">{{ dataInfo.lastFinishTime }}</a-descriptions-item>
      </a-descriptions>
    </div>
    <!-- 下部Tab页签 -->
    <div class="tab-container">
      <a-tabs v-model:activeKey="activeKey">
        <a-tab-pane key="analyze" tab="分析结果" v-if="viewAnalysisDetailEnable === 'isShow'">
          <div class="tab-content">
            <!-- 可以放图表或其他内容 -->
             <analyzeDetail />
          </div>
        </a-tab-pane>
        <a-tab-pane key="collect" tab="采集记录" v-if="taskType.includes('采集')">
          <div class="tab-content">
            <a-table :columns="columns" :data-source="dataSource" :pagination="pagination" size="small" :loading="loading" @change="handleTableChange">
              <template #bodyCell="{ column, record }">
                 <template v-if="column.dataIndex === 'percent'">
                  <div v-if="record.status" :class="isRunning(record.status) ? 'progress-run-col' : 'progress-col'">
                    <a-tooltip placement="top" :overlay-style="{ maxWidth: '1000px' }">
                      <template #title>
                        <div style="white-space: pre">
                          {{ record.detail }}
                        </div>
                      </template>
                      <a-progress v-if="isRunning(record.status)" :percent="record.percent" :show-info="isRunning(record.status)" :stroke-color="CollectTypeMap[record.status].color" />
                      <!-- <a-button v-if="!isRunning(record.status) && record.status !== taskStatusEnum.CANCELLED" type="link" size="small">
                        <IconFont :type="CollectTypeMap[record.status].icon" :style="{ 'color': CollectTypeMap[record.status].color, 'font-size': '18px' }" />
                      </a-button>
                      <a-button v-if="record.status === taskStatusEnum.CANCELLED" type="link" size="small">
                        <StopFilled style="color: #c0c6cf; font-size: 16px" />
                      </a-button> -->
                      <span v-else :style="{color: CollectTypeMap[record.status].color}">{{ setStatusText(record.status) }}</span>
                    </a-tooltip>
                  </div>
                </template>
              </template>
            </a-table>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<script setup>
import { computed, createVNode,onMounted, reactive, ref } from 'vue'
import { ExclamationCircleOutlined, CheckCircleOutlined,LeftOutlined } from '@ant-design/icons-vue';
import analyzeDetail from './components/analyzeDetail.vue'
import { getCollectDeviceList,collectTaskDetail } from '@/api/healthChcek/index.ts'
import { CollectTypeMap, StatusEnum, taskStatusEnum,DeviceStatusEnum } from '@/api/healthChcek/types'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
const activeKey = ref(''); 
const {taskId, secondScene, devType, viewAnalysisDetailEnable,taskType } = route.query;
const isRunning = taskStatus => [DeviceStatusEnum.RUNNING].includes(taskStatus)
function setStatusText(status){
  const statusMap = {
    [DeviceStatusEnum.EXCEPTION]: '采集异常',
    [DeviceStatusEnum.CANCELLED]: '已取消',
    [DeviceStatusEnum.CREATED]: '已创建',
    [DeviceStatusEnum.WAITING]: '等待中',
    [DeviceStatusEnum.SUCCESS]: '采集完成',
    [DeviceStatusEnum.FAILED]: '采集失败',
  };
  return statusMap[status];
}
const columns = [
  {
    title: '设备类型',
    dataIndex: 'deviceType1',
    key: 'deviceType1',
    width: 300
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: 320
  },
  {
    title: 'IP地址',
    dataIndex: 'deviceIP',
    key: 'deviceIP',
    width: 300
  },
  {
    title: '采集状态',
    dataIndex: 'percent',
    key: 'percent',
  },
  {
    title: '采集失败原因',
    dataIndex: 'detail',
    key: 'detail',
    customRender: ({ value,record }) =>
      record.status === DeviceStatusEnum.FAILED || record.status === DeviceStatusEnum.EXCEPTION ? value : '--',
  },
];

const dataSource = ref([]);
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
})
const loading = ref(false)
const isCollecting = ref(false)
const getTableData = ()=> {
  const { current: pageNum, pageSize: size } = pagination.value
  let postData = {
    taskId,
    pageModel: {
      pageNum,
      size,
    },
  }
  loading.value = true
  getCollectDeviceList(postData) .then((res) => {
      dataSource.value = res?.data?.deviceList || []
      pagination.value.total = res?.data?.total || 0
      isCollecting.value = res.data?.isCollecting || false;
      if (!isCollecting.value) {
        clearInterval()
      }
      else {
        initInterval()
      }
    })
    .catch(() => {
      dataSource.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}
const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  getTableData()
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
const dataInfo = ref({})
onMounted(()=> {
  getTableData()
  collectTaskDetail(route.query.taskId).then(res=> {
    dataInfo.value = res.data
  })
  activeKey.value = viewAnalysisDetailEnable === 'isShow' ? 'analyze' : 'collect'
})
</script>

<style scoped>
.custom-component {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #fff;
}

.info-card {
  margin-bottom: 16px;
  border-radius: 4px;
}

.tab-container {
  flex: 1;
  background: #fff;
  border-radius: 4px;
  padding: 0 16px;
}

.tab-content {
  /* padding: 16px 0; */
  min-height: 200px;
}

.status-success {
  color: #52c41a;
}

.status-failed {
  color: #f5222d;
}

.topTitle :deep(.ant-btn) {
  padding: 4px 8px;
  border-radius: 5px;
  height: 30px;
}
.topTitle :deep(.ant-btn >.anticon+span) {
  margin-inline-start: 2px;
}
.topTitle {
  margin: 24px 0 0 16px
}
.descrite {
  background: linear-gradient(180deg, #F3F7FC 0%, #F8FBFF 100%);
  border: 1px solid #C4DAFF;
  border-radius: 4px;
  box-shadow: 0px 4px 10px 0px rgba(196, 208, 255, 0.31);
}
.descrite /deep/ .ant-descriptions .ant-descriptions-row >td {
  padding-bottom: 0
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