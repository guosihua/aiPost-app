<template>
  <a-modal
    v-model:visible="visible"
    title="查看全部执行结果"
    :width="modalWidth"
    :bodyStyle="{ 
      paddingBottom:'8px',
      display: 'flex', 
      flexDirection: 'column',
      height: '100%',
      minHeight: '300px',
      maxHeight: 'calc(100vh - 150px)',
    }"
    :style="{ top: '20px' }"
    @cancel="handleCancel"
    wrapClassName="checkItemModal"
  >
    <div class="modal-content">
      <div class="table-container">
        <a-table
          :dataSource="deviceData"
          :columns="columns"
          :pagination="false"
          size="small"
        >
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key !== 'deviceName' && column.key !== 'deviceIp'">
               <template v-if="text">
                <span v-if="[3,4].includes(text)" :style="{color: dealStageStatus(text).textColor,'text-decoration': 'underline',cursor: 'pointer'}" @click="viewResult(record, column.key)">{{ dealStageStatus(text).label }}</span>
                <span v-else :style="{color: dealStageStatus(text).textColor}">{{ dealStageStatus(text).label }}</span>
              </template>
              <template v-else>
                --
              </template>
            </template>
            <template v-if="column.key === 'deviceName'">
              <span v-if="record.isUnmanagedFlag"
                >{{ text }}
                <a-tooltip title="该设备已取消纳管，无法备份配置" placement="right">
                  <WarningFilled style="color: red; margin-left: 6px" />
                </a-tooltip>
              </span>
              <span v-else>{{ text }}</span>
            </template>
          </template>
        </a-table>
      </div>
      
      <div class="pagination-container">
         <new-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @get-data="getTableData"
          :isShowSelect="false"
        />
      </div>
    </div>
    <template #footer>
        <a-button key="back" @click="handleCancel">关闭</a-button>
      </template>
  </a-modal>
  <executeLogModal ref="executeLogModalRef" />
  <viewCheckItemModal ref="viewCheckItemModalRef" />
</template>

<script setup>
import { ref, computed } from 'vue';
import { ToolOutlined } from '@ant-design/icons-vue'
import newPagination from '@/components/newpagination/index.vue'
import executeLogModal from "./executeLogModal.vue";
import viewCheckItemModal from "./viewCheckItemModal.vue";
import { executeStatusOptions, preCollect, sufCollect, preBusinessCheck, sufBusinessCheck } from '../config.ts'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
// 响应式数据
const visible = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const levelOption = ref([
  {label: '严重',value: 1, color: '#bb0000'},
  {label: '重要',value: 2, color: '#ff5613'},
  {label: '一般',value: 3, color: '#ffb60c'},
  {label: '提示',value: 4, color: '#13b3fd'},
])
const resultCodeOption = ref([
  {label: '通过',value: 1},
  {label: '不通过',value: 0},
])
const dealLevel = (text)=> {
  return levelOption.value.find(item=> item.value === text)
}
const dealResultCode = (text)=> {
  return resultCodeOption.value.find(item=> item.value === text)?.label
}
const dealStageStatus = (text)=> {
  return executeStatusOptions.find(item=> item.value === text)
}
// 模拟数据
const dataSource = ref([
  {
    key: '1',
    itemCategory: '硬件',
    itemGroup: '设备状态检查',
    itemName: '实时告警检查',
    source: '系统',
    content: 'dsfadfds',
    level: 0,
    resultCode: 1
  },
  {
    key: '2',
    itemCategory: '协议',
    itemGroup: '协议状态检查',
    itemName: '聚合组成员端口选中状态检查',
    source: '系统',
    content: 'dsfadfds',
    level: 2,
    resultCode: 1
  },
  {
    key: '3',
    itemCategory: '软件',
    itemGroup: '软件状态检查',
    itemName: '设备did文件检查',
    source: '系统',
    content: 'dsfadfds',
    level: 3,
    resultCode: 1
  },
  {
    key: '4',
    itemCategory: '配置',
    itemGroup: '配置规范检查',
    itemName: '启动配置文件信息检查',
    source: '系统',
    content: 'dsfadfds启动配置文件信息检查dsfadfds启动配置文件信息检查',
    level: 4,
    resultCode: 1
  },
]);


const baseColumns = ref([
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    key: 'deviceName',
    width: 120,
  },
  {
    title: 'IP地址',
    dataIndex: 'deviceIp',
    key: 'deviceIp',
    width: 150,
  },
]);
const columns = ref([])
// 方法
const handlePageChange = (page, pageSize) => {
  currentPage.value = page;
  console.log('页码改变:', page, '每页大小:', pageSize);
};

const handleSizeChange = (current, size) => {
  pageSize.value = size;
  console.log('每页大小改变:', size, '当前页:', current);
};

const handleCancel = () => {
  visible.value = false;
};
const viewCheckItemModalRef = ref()
const executeLogModalRef = ref()
const viewResult = (record, key)=> {
  console.log(record, key)
  // let currentStepType = stageData.value.find(item=> item.stageNameEn === key)?.executeAction;
  // if(currentStepType === '数据采集') {
  //   executeLogModalRef.value.open(record.id, key)
  // } else {
  //   viewCheckItemModalRef.value.open(record.id, key);
  // }

  if(key === preBusinessCheck || key === sufBusinessCheck) {
    viewCheckItemModalRef.value.open(record.id, key);
  } else {
    executeLogModalRef.value.open({deviceId:record.id, stageNameEn:key, taskId:route.params.taskId }, 'one')
  }
}

const deviceData = ref([])
const stageData = ref([])
const modalWidth = ref(0)
defineExpose({
  open: (stage, device) => {
    visible.value = true;
    deviceData.value = device;
    total.value = deviceData.value.length
    stageData.value = stage;
    const stageColumn = stageData.value.map(item=> {
      return { title: item.stageName, key: item.stageNameEn, dataIndex: item.stageNameEn, width: item.stageName.length * 30 }
    });
    columns.value = [...baseColumns.value, ...stageColumn];
    modalWidth.value = 1600
    console.log(columns.value)
  },
  close: () => {
    visible.value = false;
  }
});
</script>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 300px;
  max-height: calc(100vh - 150px);
}

.table-container {
  flex: 1;
  overflow: hidden;
}

.pagination-container {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  background: #fff;
  margin: 0 auto;
}

/* 确保表格内容居中 */
:deep(.ant-table-thead > tr > th) {
  text-align: center;
}

:deep(.ant-table-tbody > tr > td) {
  text-align: center;
}

/* 表头统计数字样式 */
:deep(.ant-table-thead > tr > th .stat-number) {
  font-weight: bold;
  color: #1890ff;
}
</style>
<style>
  .checkItemModal .ant-modal-content .ant-modal-footer {
    text-align: center !important;
  }
</style>