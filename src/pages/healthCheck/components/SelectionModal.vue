<template>
  <a-modal
    :title="modalType === 'device' ? '选择设备' : '选择任务'"
    :visible="modelValue"
    width="60%"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <!-- 查询表单 -->
    <a-form layout="inline" :model="queryParams">
      

      <!-- 设备选择特有的查询条件 -->
      <template v-if="modalType === 'device'">
        <a-form-item :colon="false">
          <a-input
            v-model:value="queryParams.keyword"
            placeholder="请输入输入IP/设备管理"
            style="width: 200px"
          />
        </a-form-item>
        <a-form-item :colon="false">
          <div class="select-addon-container">
              <span class="selectLabel">设备连通性</span>
              <a-select
                v-model:value="queryParams.connectStatus"
                style="width: 120px"
                :options="connectStatusOptions"
                :allow-clear="true"
                size="small"
              />
            </div>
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

        <a-form-item :colon="false">
          <div class="select-addon-container">
              <span class="selectLabel">所属分组</span>
              <a-select
                v-model:value="queryParams.group"
                style="width: 120px"
                :options="groupOptions"
                :allow-clear="true"
                size="small"
              />
            </div>
        </a-form-item>
      </template>

      <!-- 任务选择特有的查询条件 -->
      <template v-else>
        <a-form-item :colon="false">
        <a-input
          v-model:value="queryParams.keyword"
          placeholder="请输入任务名称"
          style="width: 200px"
        />
      </a-form-item>
       <a-form-item :colon="false">
          <div class="select-addon-container">
              <span class="selectLabel">设备类型</span>
              <a-select
                v-model:value="queryParams.deviceType"
                style="width: 120px"
                :options="deviceTypeOptions"
                :allow-clear="true"
                size="small"
              />
            </div>
        </a-form-item> 
      </template>

      <a-form-item>
        <a-button type="primary" @click="handleSearch">查询</a-button>
        <a-button style="margin-left: 8px" @click="resetQuery">重置</a-button>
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
      >
        <!-- 设备连通性状态自定义渲染 -->
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'connectivity'">
            <a-tag :color="record.connectivity === 'connected' ? 'green' : 'red'">
              {{ record.connectivity === 'connected' ? '已连通' : '未连通' }}
            </a-tag>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleOk" :disabled="!selectedRowKeys.length">
        确定
      </a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  modalType: {
    type: String,
    validator: (value) => ['device', 'task'].includes(value),
    required: true
  }
})

const emit = defineEmits(['update:modelValue', 'submit'])

// 查询参数
const queryParams = ref({
  keyword: '',
  group: '',
  deviceType: '',
  connectivity: '',
  strategy: '',
  deviceType: 0
})

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true
})

// 选中的行
const selectedRowKeys = ref([])
const selecteDatadRows = ref([])

// 模拟数据选项
const groupOptions = [
  { value: 'group1', label: '分组1>H3C' },
  { value: 'group2', label: '接入网络组' },
  { value: 'group3', label: '安全设备组' }
]

const collectTypeOptions = [
  {label: '全量采集', value :1},
  {label: '基础采集', value :2},
  {label: '基础资产盘点', value :3},
  {label: '全量资产盘点', value :4},
  {label: 'Wi护航采集', value :5},
  {label: '专项采集', value :6},
  {label: '苏研移动云采集', value :7},
  {label: '中国移动核心网采集', value :8},
]

const deviceTypeOptions = [
  {label: '全部', value :0},
  {label: '路由器', value :1},
  {label: '交换机', value :2},
  {label: '无线', value :3},
  {label: '安全', value :4},
  {label: 'H3C服务器', value :5},
  {label: 'HPE服务器', value :6},
  {label: 'MVS服务器', value :7},
  {label: '3PAR', value :8},
  {label: 'SAN', value :9},
  {label: 'CAS', value :10},
  {label: 'ONEStor', value :11},
  {label: 'UIS', value :12},
]

const connectStatusOptions = [
   {
    value: 'NOT_PASS',
    label: '验证不通过',
  },
  {
    value: 'RUNNING',
    label: '验证中',
  },
  {
    value: 'PASS',
    label: '验证通过',
  },
  {
    value: 'UNVERIFIED',
    label: '未验证',
  },
]

// 表格列配置
const columns = computed(() => {
  if (props.modalType === 'device') {
    return [
      { title: '设备名称', dataIndex: 'name', key: 'name' },
      { title: 'IP地址', dataIndex: 'ip', key: 'ip' },
      { title: '所属分组', dataIndex: 'group', key: 'group' },
      { title: '设备类型', dataIndex: 'type', key: 'type' },
      { title: '设备子类', dataIndex: 'subType', key: 'subType' },
      { title: '设备型号', dataIndex: 'model', key: 'model' },
      {
        title: '设备连通性',
        dataIndex: 'connectivity',
        key: 'connectivity'
      }
    ]
  } else {
    return [
      { title: '任务名称', dataIndex: 'name', key: 'name' },
      { title: '设备数量', dataIndex: 'deviceCount', key: 'deviceCount' },
      { title: '设备类型', dataIndex: 'deviceType', key: 'deviceType' },
      { title: '采集策略', dataIndex: 'strategy', key: 'strategy' },
      {
        title: '最后一次采集时间',
        dataIndex: 'lastCollectTime',
        key: 'lastCollectTime'
      }
    ]
  }
})

// 模拟表格数据
const tableData = computed(() => {
  if (props.modalType === 'device') {
    return [
      {
        id: '1',
        name: '核心路由器-01',
        ip: '192.168.1.1',
        group: '核心网络组',
        type: '路由器',
        subType: '核心路由器',
        model: 'H3C SR8800',
        connectivity: 'connected'
      },
      {
        id: '2',
        name: '接入交换机-01',
        ip: '192.168.1.2',
        group: '接入网络组',
        type: '交换机',
        subType: '接入交换机',
        model: 'H3C S5120',
        connectivity: 'connected'
      },
      {
        id: '3',
        name: '防火墙-01',
        ip: '192.168.1.3',
        group: '安全设备组',
        type: '防火墙',
        subType: '下一代防火墙',
        model: 'Hillstone SG-6000',
        connectivity: 'disconnected'
      }
    ]
  } else {
    return [
      {
        id: 't1',
        name: '采集S68',
        deviceCount: 25,
        deviceType: '网络设备',
        strategy: '全量采集',
        lastCollectTime: '2023-05-15 14:30:22'
      },
      {
        id: 't2',
        name: '采集分析任务X',
        deviceCount: 18,
        deviceType: '网络设备',
        strategy: '全量采集',
        lastCollectTime: '2023-05-10 09:15:00'
      }
    ]
  }
})

// 行选择配置
const rowSelection = computed(() => {
  return {
    selectedRowKeys: selectedRowKeys.value,
    onChange: (selectedKeys, selectedRows) => {
      selectedRowKeys.value = selectedKeys
      selecteDatadRows.value = selectedRows
      console.log(123,selecteDatadRows)
    },
    // type: 'radio' // 单选模式
  }
})

// 搜索方法
const handleSearch = () => {
  pagination.value.current = 1
  fetchData()
}

// 重置查询
const resetQuery = () => {
  queryParams.value = {
    keyword: '',
    group: '',
    deviceType: '',
    connectivity: '',
    strategy: ''
  }
  handleSearch()
}

// 表格分页/排序变化
const handleTableChange = (pag) => {
  pagination.value = { ...pagination.value, ...pag }
  fetchData()
}

// 获取数据方法（实际使用时替换为API调用）
const fetchData = () => {
  console.log('Fetching data with params:', queryParams.value)
  // 这里应该是API调用，我们使用模拟数据所以跳过
  pagination.value.total = tableData.value.length
}

// 确定选择
const handleOk = () => {
  console.log(selectedRowKeys.value,selecteDatadRows.value)
  emit('submit', selecteDatadRows.value)
  handleCancel()
}

// 取消选择
const handleCancel = () => {
  selectedRowKeys.value = []
  selecteDatadRows.value = []
  emit('update:modelValue', false)
}

// 监听modal显示状态变化
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    // 每次打开modal时重置状态
    selectedRowKeys.value = []
    selecteDatadRows.value = []
    resetQuery()
  }
})
</script>

<style scoped>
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