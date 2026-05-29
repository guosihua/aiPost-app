<template>
  <a-modal
    title="选择设备"
    :visible="modelValue"
    width="1200px"
    @cancel="handleCancel"
    :bodyStyle="{ maxHeight: '580px', display: 'flex', flexDirection: 'column' }"
    wrapClassName="selectDeviceModal"
    style="top: 20px"
  >
    <!-- 查询表单 -->
    <div style="flex-shrink: 0">
      <a-form layout="inline" :model="queryParams">
        <a-form-item :colon="false">
          <a-input
            v-model:value="queryParams.nameOrIp"
            placeholder="请输入输入IP/设备名称"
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
          <a-cascader
            v-model:value="queryParams.deviceType"
            show-search
            expand-trigger="hover"
            style="width: 200px"
            placeholder="请选择设备类型"
            tree-default-expand-all
            :options="devTypeOptions"
            :dropdown-match-select-width="false"
            tree-node-filter-prop="name"
            :field-names="{ label: 'name', value: 'code', children: 'children' }"
            @change="handleSearch"
          />
          </a-form-item>

        <!-- <a-form-item :colon="false">
          <div class="select-addon-container">
            <span class="selectLabel">所属分组</span>
            <a-tree-select
              :key="queryParams.groupUuid"
              v-model:value="queryParams.groupUuid"
              show-search
              style="width: 200px"
              :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
              placeholder="请选择"
              allow-clear
              tree-default-expand-all
              :tree-data="groupOptions"
              tree-node-filter-prop="name"
              :field-names="{ label: 'name', value: 'uuid', children: 'children' }"
              @change="handleSearch(true)"
            />
          </div>
        </a-form-item> -->

        <a-form-item>
          <a-button type="primary" @click="handleSearch">查询</a-button>
          <a-button style="margin-left: 8px" @click="resetForm">重置</a-button>
        </a-form-item>
      </a-form>
    </div>

    <!-- 表格区域 - 添加滚动条 -->
    <div style="flex: 1; overflow-y: auto">
      <a-table
        :columns="columns"
        :data-source="tableData"
        :pagination="pagination"
        :row-selection="rowSelection"
        row-key="uuid"
        @change="handleTableChange"
        :loading="loading"
        :scroll="{ y: '400px' }"
        class="tableStyle"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'connectivityStatus'">
            <a-tag :color="getConnectivityStatusInfo(record.connectivityStatus, 'color')">
            <span :style="{color: getConnectivityStatusInfo(record.connectivityStatus, 'textColor')}">
              {{ getConnectivityStatusInfo(record.connectivityStatus, 'label') }}
            </span>
            </a-tag>
          </template>
        </template>
      </a-table>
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
import { getDeviceList,getHealthStrategy, getAllGroupList, getAllCollectType,selectDeviceList, deviceTypeCascade } from '@/api/versionUpgrade/index.ts'
import { handlePostData } from '../config'
import { message } from 'ant-design-vue'
// const props = defineProps({
//   modelValue: Boolean
// })
const emits = defineEmits(['submitSuccess'])
const modelValue = ref(false)
const tableData = ref([])

const selectedRowKeys = ref([])
const tableSelect = ref([])
const echoSelectedRowKeys = ref([]) // 备份使用，选择设备后点击确定进行备份，再次选择后取消的话就使用备份数据
const echoTableSelect = ref([])
// 查询参数
const queryParams = ref({
  nameOrIp: '',
  groupUuid: undefined,
  connectStatus: '',
  deviceType: undefined
})
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  size: 'small'
})
const loading = ref(false)
const submitLoading = ref(false)

// 选项数据
const groupOptions = ref([])


async function getGroup() {
  const result = await getAllGroupList()
  try {
    groupOptions.value = result.data || [];
    queryParams.value.groupUuid = groupOptions.value[0].uuid;
    getTableData(true)
  }
  catch {
    groupOptions.value = []
  }
}

const devTypeOptions = ref([])
function getCollectList() {
  deviceTypeCascade()
    .then((res) => {
      devTypeOptions.value = res?.data || []
    })
    .catch((error) => {
      console.log('error', error)
    })
}

const connectStatusOptions = [
  { value: 'all', label: '全部' },
  { value: 'NOT_PASS', label: '验证不通过',color: '#feecec', textColor: '#fa4545' },
  { value: 'RUNNING', label: '验证中', color: '#108ee9' },
  { value: 'PASS', label: '验证通过', color: '#ebfaed',textColor: '#3fcd52' },
  { value: 'UNVERIFIED', label: '未验证', color: '#f2f2f2', textColor: '#999999' }
]
const getConnectivityStatusInfo = (connectivityStatus, property) => {
  const option = connectStatusOptions.find(item => connectivityStatus === item.value);
  return option?.[property];
};
// 表格列配置
const columns = computed(() => [
  { title: '设备名称', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: 'IP地址', dataIndex: 'ip', key: 'ip' },
  { title: '所属分组', dataIndex: 'groupName', key: 'groupName' },
  { title: '设备类型', dataIndex: 'type1', key: 'type1' },
  { title: '设备子类', dataIndex: 'type2', key: 'type2' },
  { title: '设备型号', dataIndex: 'model', key: 'model' },
  { title: '设备连通性', dataIndex: 'connectivityStatus', key: 'connectivityStatus' }
])

function resetForm() {
  resetFormFunc()
  handleSearch()
}
function resetFormFunc() {
   Object.assign(queryParams.value, {
    groupUuid: groupOptions.value[0]?.uuid,
    type: 'all',
    connectStatus: 'all',
    nameOrIp: '',
    deviceType: undefined,
  })
}
// 行选择配置
const rowSelection = computed(() => {
  return {
    fixed: true,
    selectedRowKeys: tableSelect.value.map(item => item.uuid), // 使用uuid作为选中标识
    // getCheckboxProps: (record) => ({
    //   disabled: props.isAnalyze ? record.startTimes?.every(item => !item) : false, // 采集时间为空的话，不让选择
    // }),
    onSelect: (record, selected) => {
      if (selected) {
        if (!tableSelect.value.some(item => item.uuid === record.uuid)) {
          tableSelect.value.push(record)
        }
      } else {
        const index = tableSelect.value.findIndex(item => item.uuid === record.uuid)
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
            if (!tableSelect.value.some(item => item.uuid === row.uuid)) {
              tableSelect.value.push(row)
            }
          })
      } else {
        // 移除当前页所有记录
        changeRows.forEach(row => {
          const index = tableSelect.value.findIndex(item => item.uuid === row.uuid)
          if (index > -1) {
            tableSelect.value.splice(index, 1)
          }
        })
      }
    },
  }
})

// 搜索方法
const handleSearch = () => {
  pagination.value.current = 1
  getTableData()
}
// 表格分页/排序变化
const handleTableChange = (pag) => {
  pagination.value.current = pag.current;
  pagination.value.pageSize = pag.pageSize;
  console.log(pag)
  getTableData()
}
/**
 * 合并两个数组并标记删除项
 * @param {Array} arr1 - 第一个数组（可能包含已删除项）
 * @param {Array} arr2 - 第二个数组（当前有效项）
 * @returns {Array} - 合并后的数组，已删除项标记 deleteFlag: true
 */
function mergeAndMarkDeleted(arr1, arr2) {
  // 1. 提取所有唯一的 uuid
  const uuidsFromArr1 = arr1.map(item => item.uuid);
  const uuidsFromArr2 = arr2.map(item => item.uuid);
  const allUniqueUuids = [...new Set([...uuidsFromArr1, ...uuidsFromArr2])];

  // 2. 构建合并后的数组
  const mergedArray = allUniqueUuids.map(uuid => {
    // 检查是否在 arr2 中存在（未删除）
    const itemInArr2 = arr2.find(item => item.uuid === uuid);
    if (itemInArr2) {
      return { ...itemInArr2 }; // 明确标记未删除
    }

    // 检查是否仅在 arr1 中存在（已删除）
    const itemInArr1 = arr1.find(item => item.uuid === uuid);
    if (itemInArr1) {
      return { ...itemInArr1, deleteFlag: true }; // 标记为已删除
    }

  }).filter(Boolean); // 过滤掉可能的 null（安全措施）

  return mergedArray;
}

// 确定选择
let firstScene = '';
let secondScene = ''
const initSelectDevice = ref([])
const handleSubmit = () => {
   if (!tableSelect.value.length) {
    return message.warning('请勾设备数据！')
  }
  echoSelectedRowKeys.value = JSON.parse(JSON.stringify(selectedRowKeys.value))
  echoTableSelect.value = JSON.parse(JSON.stringify(tableSelect.value));
  handleClose();
  emits('submitSuccess', { count: tableSelect.value.length, deviceList: mergeAndMarkDeleted(initSelectDevice.value, tableSelect.value)})
}

// 取消选择
const handleCancel = () => {
  modelValue.value = false
  selectedRowKeys.value = JSON.parse(JSON.stringify(echoSelectedRowKeys.value))
  tableSelect.value = JSON.parse(JSON.stringify(echoTableSelect.value))
}

function onCleanSelected() {
  selectedRowKeys.value = []
  tableSelect.value = []
}
function getTableData(resetPageIndex) {
  loading.value = true
  if (resetPageIndex) {
    pagination.value.current = 1
  }
  const { current: pageNum, pageSize: size } = pagination.value
  // 获取设备表格数据
  let { deviceType } = queryParams.value;
  queryParams.value.vendor = deviceType ? deviceType[0] : undefined;
  queryParams.value.category = deviceType ? deviceType[1] : undefined;
  queryParams.value.type = deviceType ? deviceType[2] : undefined;
  console.log(deviceType, 'deviceType')
  const postData = {
    ...queryParams.value,
    // account: 'fys45269',
    pageModel: {
      pageNum,
      size,
    },
  }
  const parameter = handlePostData(postData)
  selectDeviceList(parameter)
    .then((res) => {
      const result = res.data || {}
      tableData.value = result.content || []
      pagination.value.total = result.totalElements || 0
    })
    .catch(() => {
      tableData.value = []
      pagination.value.total = 0
    })
    .finally(() => {
      loading.value = false
    })
}

function handleClose() {
  submitLoading.value = false
  // if (props.isDownLoad) {
  //   onCleanSelected()
  // }
  // else {
    selectedRowKeys.value = JSON.parse(JSON.stringify(echoSelectedRowKeys.value))
    tableSelect.value = JSON.parse(JSON.stringify(echoTableSelect.value))
  // }
  modelValue.value = false
}

defineExpose({
  open(taskId, devices) {
    // areaUuid.value = uuids
    if (taskId) {
      // 为编辑情况，需要回显勾选的设备数据  再次情况下devType的值为所勾选的设备的uuid
      nextTick(() => {
        tableSelect.value = JSON.parse(JSON.stringify(devices))
        initSelectDevice.value = JSON.parse(JSON.stringify(devices))
        console.log(123, tableSelect.value);
      })
    }
    // else {
    //   title.value = t('inspection.collection.SelectDevice')
    //   isEdit.value = ''
    // }
    // deviceType.value = devType
    modelValue.value = true
    resetFormFunc()
    // if (props.isDownLoad) {
    //   onCleanSelected()
    // }
    // // 获取设备类型
    // getCategoryList()
    // // 获取采集类型
    // getCollectList()
    // getGroup()
    // if (props.isAnalyze) {
    //   // 创建分析任务执行
    //   getAnalyzeDevTableList()
    // }
    // else {
      // 获取所有分组
      // getGroup()
      getTableData(true)
      // 获取采集类型
      getCollectList()
    // }
  },
})
</script>

<style scoped>
/* 保持原有样式不变 */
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
<style>
.ant-select-tree-treenode.ant-select-tree-treenode-switcher-open {
  width: 100%;
}

.ant-select-tree-treenode .ant-select-tree-indent-unit {
  width: 12px !important; /* 设置缩进宽度 */
}

/* 确保图标和文字对齐 */
.ant-select-tree-treenode .ant-select-tree-switcher {
  width: 16px !important;
}

.selectDeviceModal .ant-modal-body {
  padding: 10px 16px 0
}

.tableStyle /deep/ .ant-table-body {
  overflow-y: auto !important
}
</style>
<style>
ul.ant-pagination li {
  margin: 0 2px !important
}
</style>
