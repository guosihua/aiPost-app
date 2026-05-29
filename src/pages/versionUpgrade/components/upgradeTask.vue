<script lang="ts" setup>
import {
  DesktopOutlined,
  ExclamationCircleOutlined,
  FormOutlined,
  StopFilled,
  DeleteOutlined,
  PlusCircleOutlined
} from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { computed, createVNode, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SelectProps, UploadProps } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { Modal, message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import * as CONFIG from '../config.ts'
import emitter from '@/utils/mitt.ts'
import { deleteUpgradeTask, getUpgradeTaskList,deleteTask } from '@/api/versionUpgrade/index.ts'
import newPagination from '@/components/newpagination/index.vue'
// import updateDeviceModal from './updateDeviceModal.vue'
const { currentTreeData } = defineProps({
  currentTreeData: {
    type: Array,
  },
})
const formState = reactive({
  taskName: '',
  status: ''
})
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)


// const emit = defineEmits(['updateTreeData'])
// const { toggleOrg } = useAppStore()
// const { SOLUTION, SERVER } = CONFIG
// const route = useRoute()
const router = useRouter()
// const selectedRowKeys = ref([])
// const currentTreeId = ref('')
// const currentNodeType = ref('')
// const secondLevelNodeName = ref('')
// const secondParentId = ref('') // 用来新增时树节点为分组类型的，要areaUuid和groupUuid都传
// // const selectTableData = ref([])
const tableLoading = ref(false)
const taskStatusFunc = (status)=> {
  return taskStatusOptions.value?.find(item=> item.value === status)?.label
}
const taskResultFunc = (result)=> {
  return CONFIG.resultOptions?.find(item=> item.value === result)?.label
}
// const loading = ref<boolean>(false)
// const uploadLoading = ref<boolean>(false)
// const uploadVisible = ref<boolean>(false)
// const nameOrIp = ref<string>('')
// const type = ref('')
// const connectStatus = ref('')
// const uploadRef = ref()
// const pageSize = ref(10)
// const currentPage = ref(1)
// const total = ref(0)
// const layout = {
//   labelCol: { span: 4 },
//   wrapperCol: { span: 20 },
// }
// const rules: Record<string, Rule[]> = {
//   file: [{ required: true, message: '请选择文件', trigger: 'change' }],
// }
// const uploadForm = ref({
//   file: '',
// })

const columns = ref([
  {
    title: '任务名称',
    dataIndex: 'taskName',
    key: 'taskName',
    width: 240
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    customRender: ({ value }) =>
      value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--',
    width: 200,
  },
  {
    title: '执行状态',
    dataIndex: 'taskStatus',
    key: 'taskStatus',
    width: 120
  },
  {
    title: '执行结果',
    dataIndex: 'taskResult',
    key: 'taskResult',
    width: 120
  },
  {
    title: '设备总数',
    dataIndex: 'deviceNum',
    key: 'deviceNum',
    width: 100
  },
  {
    title: '执行成功设备数量',
    dataIndex: 'successNum',
    key: 'successNum',
    width: 100
  },
  {
    title: '最后一次执行时间',
    dataIndex: 'lastTime',
    key: 'lastTime',
    customRender: ({ value }) =>
      value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--',
    width: 200,
  },
  {
    title: '操作',
    dataIndex: 'action',
    key: 'action',
    width: 100,
  },
])

const search = ()=> {
  currentPage.value = 1;
  getTableData()
}

function reset() {
  currentPage.value = 1;
  Object.assign(formState, {taskName: '',status: '' })
  getTableData()
}

const taskStatusOptions = ref(CONFIG.statusOptions);
const data = ref([])
function getTableData() {
  let { taskName, status } = formState;
  let postData = {
    name: taskName,
    status,
    pageModel: {
      pageNum: currentPage.value - 1,
      size: pageSize.value,
    }
  }
  // 获取设备表格数据
  getUpgradeTaskList(postData).then(res=> {
    tableLoading.value = true
    if(res.code === 0) {
      data.value = res?.data?.content || [];
      total.value = res?.data?.totalElements || 0;
    } else {
      data.value = [];
      total.value = 0
    }
    tableLoading.value = false;
  })
  // data.value = [
  //   { id: 1, taskName: '版本升级2025-01-01', createTime: '2025-06-27 13:00:00',taskStatus: 1,deviceNum: 100, successNum: 100, lastTime: '2025-06-27 13:00:00' },
  //   { id: 2, taskName: '版本升级2025-01-01', createTime: '2025-06-27 13:00:00',taskStatus: 2,deviceNum: 100, successNum: 100, lastTime: '2025-06-27 13:00:00' },
  //   { id: 3, taskName: '版本升级2025-01-01', createTime: '2025-06-27 13:00:00',taskStatus: 3,deviceNum: 100, successNum: 100, lastTime: '2025-06-27 13:00:00' },
  //   { id: 4, taskName: '版本升级2025-01-01', createTime: '2025-06-27 13:00:00',taskStatus: 4,deviceNum: 100, successNum: 100, lastTime: '2025-06-27 13:00:00' },
  // ]
  // deviceList(paramData).then((res) => {
  //   data.value = res.data.deviceList.content || []
  //   total.value = res.data?.deviceList?.totalElements
  //   isVerifying.value = res.data.isVerifying
  //   tableLoading.value = false
  //   if (funcType === 'search') {
  //     loading.value = false
  //   }
  // }).catch(() => {
  //   if (funcType === 'search') {
  //     loading.value = false
  //   }
  // }).finally(() => {
  //   loading.value = false
    
  // })
}

// onBeforeUnmount(() => {
//   if (timer) {
//     clearInterval(timer)
//   }
//   emitter.off('current-TreeId')
// })
function clearSelect() {
  // selectedRowKeys.value = []
  // selectedRows.value = []
}

const viewDetail = (record)=> {
  router.push({ name: 'CreateTask',params: { taskId: record.id },query: {operateType: CONFIG.detailFlag}})
}
const editDetail = (record)=> {
  router.push({ name: 'CreateTask',params: { taskId: record.id },query: {operateType: CONFIG.editFlag, taskStatus: record.taskStatus}})
}
const executeTask = (record)=> {
  router.push({ name: 'TaskDetail', params: {taskId: record.id}})
}
const cloneTask = (record)=> {
  router.push({ name: 'CreateTask',params: { taskId: record.id },query: {operateType: CONFIG.cloneFlag}})
}
const deleteUpgradeTask = (record)=> {
  Modal.confirm({
    title: '是否确认删除该任务?',
    closable: true,
    centered: true,
    cancelText: '取消',
    okText: '确认',
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      deleteTask(record.id).then(res=> {
        if(res.code === 0) {
          getTableData();
          message.success(res?.message);
        } else {
          message.error(res?.message);
        }
      })
    },
  })
}
const createVersionUpgradeTask = ()=> {
  router.push({ name: 'CreateTask',query: { operateType: CONFIG.createFlag }})
}

onMounted(() => {
  getTableData()
})
</script>

<template>
  <div style="height: calc(100vh - 100px)">
    <div class="topContent">
      <div class="left">
        <!-- <a-button type="link" @click="syncDevData">
          <template #icon>
            <IconFont type="icon-synchronization" />
          </template>同步
        </a-button> -->
        <!-- //后续修改  validLicense || true-->
        <a-button type="primary"   @click="createVersionUpgradeTask">  
          <PlusCircleOutlined />
          创建版本升级任务
        </a-button>
      </div>
       <div style="display: flex;align-items: center">
          <div class="right input-addon-container" style="margin-right: 12px">
            <a-input v-model:value="formState.taskName" placeholder="请输入任务名称" style="width: 300px"/>
          </div>
          <div class="select-addon-container">
            <span class="selectLabel">执行状态:</span>
            <a-select
              v-model:value="formState.status"
              style="width: 120px"
              :options="taskStatusOptions"
              :allow-clear="true"
              size="small"
            />
          </div>
            <a-button type="primary" @click="search">
              查询
            </a-button>
            <a-button
              style="margin-left: 10px;margin-right: 10px;"
              @click="reset"
            >
              重置
            </a-button>
        </div>
    </div>
    <a-spin :spinning="tableLoading" size="large">
      <a-table
        :columns="columns"
        :data-source="data"
        size="small"
        class="tableStyle"
        row-key="uuid"
        :pagination="false"
        :scroll="{ y: 'calc(100vh - 240px)' }"
      >
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.key === 'action'">
            <div class="tableBtn">
              <a-tooltip  placement="top" title="查看" v-if="record.taskStatus === 2">
                <a-button type="link"  @click="viewDetail(record)" style="color: #1777ff">
                  <SvgIcon name="查看"  style="width: 18px;height: 18px;margin-right: 2px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip  placement="top" title="编辑" v-else>
                <a-button type="link"  @click="editDetail(record)" style="color: #1777ff">
                  <SvgIcon name="编辑"  style="width: 18px;height: 18px;margin-right: 2px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip  placement="top" title="执行">
                <a-button type="link"  @click="executeTask(record)">
                  <SvgIcon name="执行"  style="width: 18px;height: 18px;margin-right: 2px"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="克隆">
                <a-button type="link"  @click="cloneTask(record)">
                  <SvgIcon name="克隆"  style="width: 18px;height: 18px;margin-right: 2px;"/>
                </a-button>
              </a-tooltip>
              <a-tooltip placement="top" title="删除">
                <a-button type="link"  @click="deleteUpgradeTask(record)">
                  <!-- <IconFont type="icon-delete" style="color:red"/> -->
                    <SvgIcon name="删除"  style="width: 18px;height: 18px;margin-right: 2px;"/>
                </a-button>
              </a-tooltip>
              <!-- <a-tooltip placement="top" title="控制台">
                <a-button type="link"  @click="jumpConsole(record)">
                    <SvgIcon name="删除"  style="width: 18px;height: 18px;margin-right: 2px;"/>
                </a-button>
              </a-tooltip> -->
            </div>
          </template>
          <template v-if="column.key === 'taskStatus'">
                <a-tag color="#f5f5f5" v-if="text === 2"><span style="color: #9E9E9E">{{taskStatusFunc(text)}}</span></a-tag>
                <a-tag  v-else-if="text === 0" color="#fff4e9"><span style="color: #FF9829">{{taskStatusFunc(text)}}</span></a-tag>
                <a-tag  v-else-if="text === 1" color="#e9f3ff"><span style="color: #2487FF">{{taskStatusFunc(text)}}</span></a-tag>
          </template>
          <template v-if="column.key === 'taskResult'">
                <a-tag color="#ebfaed" v-if="text === 1"><span style="color: #3FCD52">{{taskResultFunc(text)}}</span></a-tag>
                <a-tag  v-else-if="text === 2" color="#fff4e9"><span style="color: #FF9829">{{taskResultFunc(text)}}</span></a-tag>
          </template>
        </template>
      </a-table>
      <!-- <new-pagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :selected-num="selectedRows.length"
        @get-data="getTableData"
        @clear-select="clearSelect"
      /> -->
    </a-spin>
    <a-modal v-model:open="uploadVisible" title="导入" class="uploadModal" :mask-closable="false" :closable="!uploadLoading" :keyboard="!uploadLoading">
      <a-form
        ref="uploadRef"
        name="custom-validation"
        :model="uploadForm"
        :rules="rules"
        v-bind="layout"
      >
        <a-form-item label="选择文件" name="file">
          <a-input
            v-model:value="uploadForm.file"
            style="width: 80%"
            class="input-container"
            disabled
          />
          <a-form-item-rest>
            <a-upload
              name="file"
              :auto-upload="false"
              action="#"
              :show-upload-list="false"
              :before-upload="beforeUpload"
              :file-list="fileList"
              @change="uploadFileChange"
            >
              <span style="margin-left: 10px;cursor: pointer">浏览</span>
            </a-upload>
          </a-form-item-rest>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button key="back" @click="closeModal" v-if="!uploadLoading">
          关闭
        </a-button>
        <a-button key="template" type="primary" @click="getFileTemplate">
          获取模板
        </a-button>
        <a-button
          key="submit"
          type="primary"
          :loading="uploadLoading"
          @click="sureSubmit"
        >
          导入
        </a-button>
      </template>
    </a-modal>
    <a-modal v-model:open="openValidConnect" title="提示" :mask-closable="false" :keyboard="false">
      <h2 style="text-align: center;font-weight: 700">请确认</h2>
      <p style="text-align: center">是否验证所有设备？共{{validNum}}台</p>
      <template #footer>
          <a-button key="submit" type="primary" danger :loading="validConnectLoading" @click="sureValid">
            确定
          </a-button>
          <a-button key="back" @click="closeValid">
            关闭
          </a-button>
        </template>
    </a-modal>
      <!-- <updateDeviceModal ref="updateDeviceModalRef" @success-submit="successSubmit"/> -->
  </div>
  <div style="position: absolute;bottom: 0;width: 100%">
    <new-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @get-data="getTableData"
          :isShowSelect="false"
        />
  </div>
</template>

<style scoped lang="less">
.tableStyle /deep/ .ant-table-body {
  overflow-y: auto !important
}
.left button {
    margin-right: 8px;
    padding: 4px 6px;
}
:deep(.ant-btn >.anticon+span) {
  margin-inline-start: 2px
}
:deep(.left .ant-btn) {
    position: relative;
  }

:deep(.left .ant-btn::after) {
  content: '|';
  color: #f1f1f0;
  position: absolute;
  right: -8px;
  top: 50%;
  transform: translateY(-50%);
}

.left .ant-btn:last-child::after {
  content: '';
}

.topContent {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
}
.input-container .ant-form-item-feedback {
  margin-left: -20%; /* 调整图标的位置，具体值可以根据需要调整 */
}
.uploadModal .ant-form-item-has-feedback .ant-form-item-children-icon {
  right: 20% !important;
}
.tableStyle {
  margin: 12px 0;
}
.tableBtn span {
  // margin-left: 6px;
  // color: #0052d9;
  font-size: 16px;
}
.tableBtn .ant-btn {
  padding: 4px 3px;
}

.selectLabel {
  line-height: 24px;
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
.input-addon-container :deep(.ant-input-affix-wrapper),
.input-addon-container :deep(.ant-input-group-addon .ant-btn) {
  height: 27px;
}

[data-theme='dark'] {
  .selectLabel {
    background: #454e61;
    border-color: rgba(204,204,204,0.12);
    color: rgba(191,209,239,0.90);
  }
  .select-addon-container {
    border-color: rgba(204,204,204,0.12);
  }
}
</style>
