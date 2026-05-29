<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SelectProps, TableProps } from 'ant-design-vue'
import {
  BarsOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'

const columns = ref([
  {
    title: '任务名称',
    dataIndex: 'taskName',
  },
  {
    title: '设备类型',
    dataIndex: 'deviceType',
  },
  {
    title: '设备数量',
    dataIndex: 'deviceNum',
  },
  {
    title: '采集策略',
    dataIndex: 'inspectStrategy',
  },

  {
    title: '最近一次采集时间',
    dataIndex: 'lastInspectionTime',
  },
  {
    title: '采集进度',
    dataIndex: 'inspectProgress',
  },
  {
    title: '操作',
    dataIndex: 'action',
  },
])
const data = ref([
  {
    id: '1',
    taskName: '季度巡检',
    ip: '0.0.0.0',
    deviceType: '路由器',
    inspectStrategy: '全量采集；诊...',
    deviceNum: 1,
    lastInspectionTime: '2024-06-30 14:20:33',
    inspectProgress: 30,
  },
  {
    id: '2',
    taskName: '季度巡检',
    ip: '1.1.1.1',
    deviceType: '交换机',
    inspectStrategy: '部分采集',
    deviceNum: 2,
    lastInspectionTime: '2024-05-02 10:40:20',
    inspectProgress: 50,
  },
  {
    id: '3',
    taskName: '月度巡检',
    ip: '10.7.113.217',
    deviceType: '交换机',
    inspectStrategy: '部分采集',
    deviceNum: 3,
    lastInspectionTime: '2024-04-30 12:20:33',
    inspectProgress: 70,
  },
])

const options1 = ref<SelectProps['options']>([
  {
    value: '全部',
    label: '全部',
  },
  {
    value: '路由器',
    label: '路由器',
  },
])
const loading = ref<boolean>(false)
const value1 = ref<string>(options1.value[0]?.value || '')
const value = ref<string>('')
function handleChange() {}
function search(value, event) {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 2000)
}

const selectedRowKeys = ref([])
const selectTableData = ref([])
const rowSelection = computed<TableProps['rowSelection']>(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (newSelectedRowKeys: string[], selectedRows) => {
    selectedRowKeys.value = newSelectedRowKeys
    selectTableData.value = selectedRows
  },
}))
const router = useRouter()
function handleCreated() {
  router.push({ name: 'DeviceInspection', query: { isCreated: true } })
}
</script>

<script lang="ts">
export default {
  name: 'InspectionTaskList',
}
</script>

<template>
  <div>
    <a-row justify="space-around" align="middle" style="margin: 15px 0px">
      <a-col :span="8">
        <a-button type="primary" @click="handleCreated">
          创建
        </a-button>
        <a-button type="primary" style="margin-left: 6px">
          删除
        </a-button>
      </a-col>
      <a-col :span="8" />
      <a-col :span="8" style="text-align: right">
        <span>设备类型：</span>
        <a-select
          v-model:value="value1"
          style="width: 120px; margin-right: 12px"
          :options="options1"
          @change="handleChange"
        />
        <a-input-search
          v-model:value="value"
          v-model:loading="loading"
          style="width: 200px"
          placeholder="搜索任务名称"
          @search="search"
        />
      </a-col>
    </a-row>

    <a-table
      :row-selection="rowSelection"
      :columns="columns"
      :data-source="data"
      size="small"
      row-key="id"
    >
      <template #bodyCell="{ column, text }">
        <template v-if="column.dataIndex === 'inspectProgress'">
          <div class="inspectProgress">
            <a-progress :percent="text" />
          </div>
        </template>
        <template v-if="column.dataIndex === 'action'">
          <div class="tableBtn">
            <a-tooltip placement="top" title="停止采集">
              <PauseCircleOutlined />
            </a-tooltip>
            <a-tooltip placement="top" title="重新开始采集">
              <PlayCircleOutlined />
            </a-tooltip>
            <a-tooltip placement="top" title="重新采集">
              <SyncOutlined />
            </a-tooltip>
            <a-tooltip placement="top" title="导出">
              <ExportOutlined />
            </a-tooltip>
            <a-tooltip placement="top" title="编辑">
              <EditOutlined @click="editData(column)" />
            </a-tooltip>
            <a-tooltip placement="top" title="删除">
              <DeleteOutlined />
            </a-tooltip>
            <a-tooltip placement="top" title="人工检查">
              <BarsOutlined />
            </a-tooltip>
          </div>
        </template>
      </template>
    </a-table>
  </div>
</template>

<style scoped>
.tableBtn span {
  margin-left: 6px;
  color: #0052d9;
  font-size: 16px;
}
</style>
