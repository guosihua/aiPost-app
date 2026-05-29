<script lang="ts" setup>
import {
  DeleteOutlined,
  DesktopOutlined,
  ExclamationCircleOutlined,
  FormOutlined,
  PlusCircleOutlined,
  StopFilled,
} from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { computed, createVNode, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SelectProps, UploadProps } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { Modal, message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import * as CONFIG from '../config.ts'
import addCheckItemModal from './addCheckItemModal.vue'
import emitter from '@/utils/mitt.ts'
import { allCheckItemList } from '@/api/versionUpgrade/index.ts'
import newPagination from '@/components/newpagination/index.vue'

const { checkItemData, stepId, isEdit } = defineProps({
  checkItemData: {
    type: Array,
  },
  stepId: {
    type: Number,
  },
  isEdit: {
    type: Boolean,
    default: true,
  },
})
const emit = defineEmits(['changeSuccess'])
const formState = reactive({
  itemName: '',
  itemGroup: '',
  itemLevel: '',
  itemCategory: '',
  // source: '',
})
// const emit = defineEmits(['updateTreeData'])
// const { toggleOrg } = useAppStore()
// const { SOLUTION, SERVER } = CONFIG
// const route = useRoute()
const router = useRouter()
// const selectedRowKeys = ref([])
// const currentTreeId = ref('')
// const currentNodeType = ref('')
// const secondLevelNodeName = ref('')
// const secondParentId = ref('') // 用来新增时树节点为分组类型的，要areaid和groupid都传
// // const selectTableData = ref([])
const tableLoading = ref(false)

function levelStatusFunc(status) {
  return alarmLevelOptions.value?.find(item => item.value === status)?.label
}
function sourceFunc(source) {
  return sourceOptions.value?.find(item => item.value === source)?.label
}
// const loading = ref<boolean>(false)
// const uploadLoading = ref<boolean>(false)
// const uploadVisible = ref<boolean>(false)
// const nameOrIp = ref<string>('')
// const type = ref('')
// const connectStatus = ref('')
// const uploadRef = ref()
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

const columns = [
  {
    title: '检查项分类',
    dataIndex: 'itemCategory',
    key: 'itemCategory',
    width: 140,
  },
  {
    title: '检查项分组',
    dataIndex: 'itemGroup',
    key: 'itemGroup',
    width: 180,
  },
  {
    title: '检查项名称',
    dataIndex: 'itemName',
    key: 'itemName',
    width: 240,
  },
  {
    title: '检查项要求',
    dataIndex: 'itemRequirement',
    key: 'itemRequirement',
  },
  {
    title: '告警级别',
    dataIndex: 'itemLevel',
    key: 'itemLevel',
    width: 100,
  },
  {
    title: '来源',
    dataIndex: 'source',
    key: 'source',
    width: 100,
  },

  {
    title: '操作',
    dataIndex: 'action',
    key: 'action',
    width: 50,
  },
].filter(item => item.key === 'action' ? isEdit : true)

const executeStatusOptions = ref([
  { label: '全部', value: '' },
  { label: '未开始', value: 1 },
  { label: '部分成功', value: 2 },
  { label: '执行成功', value: 3 },
  { label: '执行中', value: 4 },
])
const sourceOptions = ref([
  { label: '全部', value: '' },
  { label: '系统内置', value: 0 },
  { label: '自定义', value: 1 },
])
const alarmLevelOptions = ref([
  { label: '全部', value: '' },
  { label: '严重', value: 1 },
  { label: '重要', value: 2 },
  { label: '一般', value: 3 },
  { label: '提示', value: 4 },
])

const itemGroupOptions = computed(() => {
  const uniqueGroups = [...new Set(data.value?.map(item => item.itemGroup))]
  const options = uniqueGroups.map(group => ({ label: group, value: group }))
  return [{ label: '全部', value: '' }, ...options]
})

const itemCategoryOptions = computed(() => {
  const uniqueCategories = [...new Set(data.value?.map(item => item.itemCategory))]
  const options = uniqueCategories.map(category => ({ label: category, value: category }))
  return [{ label: '全部', value: '' }, ...options]
})

const selectedRows = ref<object[]>([]) // 存储选中行的数组
const rowSelection = computed(() => isEdit
  ? {
      // 根据 `selectedRows的id属性自动生成选中状态的selectedRowKeys
      selectedRowKeys: selectedRows.value.map(item => item.id),
      // 当选中状态发生变化时触发
      onChange: (selectedRowKeys: string[], selectedRowsList: any[]) => {
        console.log(selectedRowKeys, selectedRowsList)
        // 同步选中行数据
        // selectedRows.value = selectedRowsList
      },
      // 单行勾选事件
      onSelect: (record: any, selected: boolean) => {
        if (selected) {
          // 添加选中的行
          selectedRows.value.push(record)
        }
        else {
          // 取消选中的行
          const index = selectedRows.value.findIndex(row => row.id === record.id)
          if (index > -1) {
            selectedRows.value.splice(index, 1)
          }
        }
        console.log('Current Selected Rows:', selectedRows.value)
      },
      // 全选或全不选事件
      onSelectAll: (selected: boolean, selectedRowsList: any[], changeRows: any[]) => {
        console.log(selectedRows.value)
        console.log(changeRows.filter(row => !selectedRows.value.some(item => item.id === row.id)))

        if (selected) {
          // 将当前页未选中的行添加到selectedRows中
          selectedRows.value = selectedRows.value.concat(
            changeRows.filter(row => !selectedRows.value.some(item => item.id === row.id)),
          )
        }
        else {
          // 从selectedRows中移除当前页的行
          selectedRows.value = selectedRows.value.filter(
            item => !changeRows.some(row => row.id === item.id),
          )
        }
        console.log('Current Selected Rows:', selectedRows.value)
      },
    }
  : false)
const data = ref(checkItemData)
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(data.value.length || 0)

const filteredData = ref<any[]>([]) // 存储过滤后的数据
const isFiltered = ref(false) // 标记是否已点击查询

// 手动执行过滤
function handleSearch() {
  filteredData.value = data.value.filter((item) => {
    return (
      (!formState.itemName || item.itemName?.toLowerCase().includes(formState.itemName.toLowerCase()))
      && (!formState.itemGroup || item.itemGroup === formState.itemGroup)
      && (!formState.itemLevel || item.itemLevel === formState.itemLevel)
      && (!formState.itemCategory || item.itemCategory === formState.itemCategory)
    )
  })
  isFiltered.value = true // 标记已过滤
  currentPage.value = 1 // 重置到第一页
}

// 重置筛选条件
function handleReset() {
  formState.itemName = ''
  formState.itemGroup = ''
  formState.itemLevel = ''
  formState.itemCategory = ''
  filteredData.value = []
  isFiltered.value = false
  currentPage.value = 1
}

const currentPageData = computed(() => {
  const source = isFiltered.value ? filteredData.value : data.value
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return source.slice(start, end)
})

function search() {
  data.value = data.value.filter((item) => {
    return Object.entries(formState).every(([key, value]) => {
      // 如果字段值为空（''），则跳过过滤（表示“全部”）
      if (value === '')
        return true

      // 对 itemName 进行模糊匹配（includes）
      if (key === 'itemName') {
        return item.itemName.includes(value)
      }

      // 对其他字段（下拉框）进行精确匹配
      return item[key] === value
    })
  })
}
function reset() {
  Object.assign(formState, {
    itemName: '',
    itemGroup: '',
    itemLevel: '',
    itemCategory: '',
    source: '',
  })
  currentPage.value = 1
}
function getTableData() {
  // 获取设备表格数据

  tableLoading.value = true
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
  tableLoading.value = false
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

function deleteTask(record) {
  if (!record && !selectedRows.value.length) {
    message.error('请先勾选检查项')
  }
  else {
    Modal.confirm({
      title: '是否确认删除所选择的数据?',
      closable: true,
      centered: true,
      cancelText: '取消',
      okText: '确认',
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        if (record.id) {
          data.value = data.value.filter(item => item.id !== record.id)
        }
        else {
          console.log(selectedRows.value)
          data.value = data.value.filter(item => !selectedRows.value.find(el => el.id === item.id))
        }
        emit('changeSuccess', { data: data.value, id: stepId })
        // 如果当前页无数据且不是第一页，则跳转上一页
        const maxPage = Math.ceil(data.value.length / pageSize.value)
        if (currentPage.value > maxPage && maxPage > 0) {
          currentPage.value = maxPage
        }
      },
    })
  }
}

const addCheckItemModalRef = ref()
async function addData() {
  const res = await allCheckItemList({ pageModel: { pageNum: 0, size: 10 } })
  addCheckItemModalRef.value.openModal(res?.data || [], currentPageData.value.map(item => item.id))
}
function selectSuccess(selectData) {
  data.value = [...selectData]
  total.value = data.value.length
  emit('changeSuccess', { data: data.value, id: stepId })
}
onMounted(() => {
  getTableData()
})
</script>

<template>
  <div style="height: calc(100vh - 252px)">
    <div class="topContent">
      <div class="left">
        <a-space v-if="isEdit" :size="0">
          <template #split>
            <a-divider type="vertical" />
          </template>
          <a-button type="primary" style="margin-right:4px" @click="addData">
            <a-space :size="4">
              <PlusCircleOutlined />
              添加
            </a-space>
          </a-button>
          <a-button danger type="link" @click="deleteTask()">
            <a-space :size="4">
              <SvgIcon name="删除" style="width: 16px;height: 16px;" />
              批量删除
            </a-space>
          </a-button>
        </a-space>
      </div>
      <div style="display: flex;align-items: center">
        <div class="right input-addon-container" style="margin-right: 12px">
          <a-input v-model:value="formState.itemName" placeholder="请输入检查项名称" style="width: 160px" />
        </div>
        <div class="select-addon-container">
          <span class="selectLabel">检查项分类:</span>
          <a-select
            v-model:value="formState.itemCategory"
            style="width: 120px"
            :options="itemCategoryOptions"
            :allow-clear="true"
            size="small"
          />
        </div>
        <div class="select-addon-container">
          <span class="selectLabel">检查项分组:</span>
          <a-select
            v-model:value="formState.itemGroup"
            style="width: 120px"
            :options="itemGroupOptions"
            :allow-clear="true"
            size="small"
          />
        </div>
        <div class="select-addon-container">
          <span class="selectLabel">告警级别:</span>
          <a-select
            v-model:value="formState.itemLevel"
            style="width: 120px"
            :options="alarmLevelOptions"
            :allow-clear="true"
            size="small"
          />
        </div>
        <!-- <div class="select-addon-container">
            <span class="selectLabel">来源:</span>
            <a-select
              v-model:value="formState.source"
              style="width: 120px"
              :options="sourceOptions"
              :allow-clear="true"
              size="small"
            />
          </div> -->
        <a-button type="primary" @click="handleSearch">
          查询
        </a-button>
        <a-button
          style="margin-left: 10px;margin-right: 10px;"
          @click="handleReset"
        >
          重置
        </a-button>
      </div>
    </div>
    <a-spin :spinning="tableLoading" size="large">
      <a-table
        :row-selection="rowSelection"
        :columns="columns"
        :data-source="currentPageData"
        size="small"
        class="tableStyle"
        row-key="id"
        :pagination="false"
        :scroll="{ y: 'calc(100vh - 160px)' }"
      >
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.key === 'action'">
            <div class="tableBtn">
              <a-tooltip placement="top" title="删除">
                <a-typography-link type="danger" @click="deleteTask(record)">
                  <SvgIcon name="删除" style="width: 18px;height: 18px;" />
                </a-typography-link>
              </a-tooltip>
            </div>
          </template>
          <template v-if="column.key === 'itemLevel'">
            <a-tag v-if="text === 1" color="#bb0000">
              <span>{{ levelStatusFunc(text) }}</span>
            </a-tag>
            <a-tag v-else-if="text === 2" color="#ff5613">
              <span>{{ levelStatusFunc(text) }}</span>
            </a-tag>
            <a-tag v-else-if="text === 3" color="#ffb60c">
              <span>{{ levelStatusFunc(text) }}</span>
            </a-tag>
            <a-tag v-else-if="text === 4" color="#13B3FD">
              <span>{{ levelStatusFunc(text) }}</span>
            </a-tag>
          </template>
          <template v-if="column.key === 'source'">
            <span>{{ sourceFunc(text) }}</span>
          </template>
        </template>
      </a-table>
      <new-pagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :selected-num="selectedRows.length"
        @get-data="getTableData"
        @clear-select="clearSelect"
      />
      <!-- <new-pagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :selected-num="selectedRows.length"
        @get-data="getTableData"
        @clear-select="clearSelect"
      /> -->
    </a-spin>
    <addCheckItemModal ref="addCheckItemModalRef" @select-success="selectSuccess" />
  </div>
  <!-- <div > -->
  <!-- </div> -->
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
</style>
