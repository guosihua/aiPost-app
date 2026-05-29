<template>
  <div class="taskDetail">
      <div style="margin-bottom: 10px">
        <a-button @click="goback" size="small" style="margin-right: 10px"><LeftOutlined style="font-size: 10px"/>返回</a-button>
        <span style="font-size: 18px;font-weight: 600;color: #333333">任务详情</span>
      </div>
      <div class="topDetail">
        <a-descriptions title="">
          <a-descriptions-item label="任务名称">{{ taskDetailObj.taskName }}</a-descriptions-item>
          <a-descriptions-item label="任务状态"><a-tag :color="dealStatus(taskDetailObj.taskStatus).tabColor"  :style="{color: dealStatus(taskDetailObj.taskStatus).textColor}">{{ dealStatus(taskDetailObj.taskStatus).text }}</a-tag></a-descriptions-item>
          <a-descriptions-item label="任务结果" >
            <a-tag v-if="dealResult(taskDetailObj.taskResult)?.label"  :color="dealResult(taskDetailObj.taskResult).tabColor"  :style="{color: dealResult(taskDetailObj.taskResult).textColor}">{{ dealResult(taskDetailObj.taskResult).text }}</a-tag>
            <span v-else>--</span>
          </a-descriptions-item>
        </a-descriptions>
      </div>
      <a-tabs v-model:activeKey="activeKey">
        <a-tab-pane key="excuteTask" tab="执行任务">
          <versionUpgradeTaskPage :taskDetailObj="taskDetailObj" v-if="activeKey === 'excuteTask'" @getTaskDetail="getTaskDetail"/>
        </a-tab-pane>
        <a-tab-pane key="editTask" tab="编辑任务" force-render>
          <createTaskPage useType="detailEdit" :taskStatus="taskDetailObj.taskStatus" v-if="activeKey === 'editTask'"/>
        </a-tab-pane>
      </a-tabs>
  </div>
</template>

<script lang="ts" setup>
  import { PlusCircleOutlined, EditOutlined, DeleteOutlined, ToolOutlined, DesktopOutlined, CheckCircleFilled, CloseCircleFilled, LeftOutlined,ExclamationCircleOutlined } from '@ant-design/icons-vue'
  import { ref,createVNode, computed, onMounted  } from 'vue'
  import type { SelectProps, UploadProps, TableProps } from 'ant-design-vue'
  import { message } from 'ant-design-vue';
  import type { Rule } from 'ant-design-vue/es/form'
  import { Modal } from 'ant-design-vue';
  import {useRoute,useRouter} from 'vue-router'
  import newPagination from '../../components/newPagination.vue';
  import versionUpgradeTaskPage from './versionUpgradeTaskPage.vue';
  import createTaskPage from '../createTaskPage.vue';
  import { upgradeTaskDetail } from '@/api/versionUpgrade/index.ts'
  import dayjs from 'dayjs';
  const route = useRoute()
  const router = useRouter()
  const activeKey = ref('excuteTask')
  const taskDetailObj = ref({})
  onMounted(()=> {
    getTableData()
    getTaskDetail()
  });

  function getTaskDetail() {
    upgradeTaskDetail(route.params.taskId).then(res=> {
      taskDetailObj.value = res?.data || {}
    })
  }
  const dealStatus = (status)=> {
    let statusMap = [
      {tabColor: '#e1eefe', textColor: '#2487FF', status: 1, text: '执行中'},
      {tabColor: '#f6eee7', textColor: '#FF9829', status: 0, text: '待执行'},
      {tabColor: '#f4f4f4', textColor: '#999', status: 2, text: '已关闭'}
    ];
    return statusMap.find(item=> item.status === status) || {}
  }
  const dealResult = (result)=> {
    let statusMap = [
      {tabColor: '#ebfaed', textColor: '#3FCD52', status: 0, text: '全部成功'},
      {tabColor: '#f6eee7', textColor: '#FF9829', status: 1, text: '部分成功'},
    ];
    return statusMap.find(item=> item.status === result) || {}
  }
  const options1 = ref([
      {
          value: '',
          label: '全部',
      },
      {
          value: '执行中',
          label: '执行中',
      },
      {
          value: '执行成功',
          label: '执行成功',
      },
      {
          value: '未开始',
          label: '未开始',
      },
      {
          value: '部分成功',
          label: '部分成功',
      },
  ])
  const formValue = ref({
    status: '',
    taskName: ''
  })
  const loading = ref<boolean>(false)
  const uploadLoading = ref<boolean>(false)
  const uploadVisible = ref<boolean>(false)
  const value = ref<string>('')
  const deviceNum = ref<number>(0)
  const selectTableData = ref([])
  const value1 = ref<string>(options1.value[0]?.value || '')
  const uploadRef = ref()
  const selectedRowKeys = ref([]);
  console.log(selectedRowKeys.value, selectedRowKeys.value);
  const search = (value, event) => {
      console.log(value)
      loading.value = true
      setTimeout(() => {
          loading.value = false
      }, 2000)
  }
  const handleChange = () => {}

  const columns = ref([
      {
          title: '任务名称',
          dataIndex: 'taskName',
          key: 'taskName',
      },
      {
          title: '创建时间',
          dataIndex: 'createTime',
          key: 'createTime',
          customRender: ({ text }) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
          width: 180
      },
      {
          title: '执行状态',
          dataIndex: 'status',
          key: 'status',
      },
      {
          title: '设备总数',
          key: 'devNum',
          dataIndex: 'devNum',
      },

      {
          title: '执行成功设备数量',
          key: 'successDevice',
          dataIndex: 'successDevice',
          customRender: ({ record, text }) => record.status === '未开始' ? '--' : text,
      },
      {
          title: '最后一次执行时间',
          key: 'lastTime',
          dataIndex: 'lastTime',
          customRender: ({ text }) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
          width: 180
      },
      {
          title: '操作',
          key: 'action',
          align: 'center',
      },
  ])
  const data = ref([])
  const editData = (column) => {
      console.log(column)
  }
  const delDataFunc = (record) => {
      Modal.confirm({
        title: '是否确认删除所选择的数据?',
        closable: true,
        icon: createVNode(ExclamationCircleOutlined ),
        onOk() {
          console.log('OK');
        },
        onCancel() {
          console.log('Cancel');
        },
      });
  }
  const addUpgradeTask = ()=> {
    router.push({path:'/setup/index', query:{id:'12' }});
  }

  const pageSize = ref(10);
  const currentPage = ref(1)

  const getTableData = ()=> {
    data.value = [   {
          id: '16',
          taskName: 'F1-MSR3020-3',
          createTime: '2024-02-05 09:00:00',
          status: '执行中',
          devNum: '100',
          successDevice: '60',
          lastTime: '2025-06-27 13:00:00',
      },
      {
          id: '17',
          taskName: 'F1-MSR3020-3',
          createTime: '2024-02-05 09:00:00',
          status: '执行成功',
          devNum: '100',
          successDevice: '50',
          lastTime: '2025-06-27 13:00:00',
      },
      {
          id: '18',
          taskName: 'F1-MSR3020-3',
          createTime: '2024-02-05 09:00:00',
          status: '部分成功',
          devNum: '100',
          successDevice: '90',
          lastTime: '2025-06-27 13:00:00',
      },
      {
          id: '19',
          taskName: 'F1-MSR3020-3',
          createTime: '2024-02-05 09:00:00',
          status: '未开始',
          devNum: '100',
          successDevice: '70',
          lastTime: null,
      }]
  }
  function goback() {
    router.push({ name: 'VersionUpgrade', query: { tabKey: 'upgradeTask' } })
  }
</script>
<style lang="less" scoped>
  .taskDetail {
      // background-color: yellow;
      padding: 24px 24px 0;
  }
  .right button {
      margin-right: 8px;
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
      margin: 12px;
  }
  .tableBtn span {
      margin-left: 6px;
      color: #0052d9;
      font-size: 16px;
  }


  .topDetail {
    background: linear-gradient(180deg, #F3F7FC 0%, #F8FBFF 100%);
    box-sizing: border-box;
    border: 1px solid #C4DAFF;
    border-radius: 4px;
    width: 100%;
    height: 40px;
    padding-left:20px
  }
  .topDetail /deep/ .ant-descriptions-row > td {
    padding: 8px 0 !important;
  }
  .taskDetail :deep(.ant-tabs >.ant-tabs-nav .ant-tabs-nav-wrap) {
    z-index: 999
  }
</style>
