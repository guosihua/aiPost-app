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
import { useRoute, useRouter } from 'vue-router'
import { TemplateTypeEnum, TemplateTypeMap, deleteTemplateApi, getTemplateListApi } from '@/api/versionUpgrade/index.ts'
import newPagination from '@/components/newpagination/index.vue'
import { doRequest } from '@/utils/doRequest'
import ProTable from '#/table'

const formModel = reactive({
  name: undefined,
})

const formRef = ref()
function handleSearch() {
  reloadTable(true)
}

function handleReset() {
  formRef.value?.resetFields()
  reloadTable(true)
}

const router = useRouter()
const columns = ref([
  {
    title: '模板名称',
    dataIndex: 'templateName',
    key: 'templateName',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '80px' } }),
    customCell: () => ({ style: { minWidth: '80px', maxWidth: '400px' } }),
  },
  {
    title: '模版类型',
    dataIndex: 'templateType',
    key: 'templateType',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '100px' } }),
    customCell: () => ({ style: { minWidth: '100px' } }),
    customRender: ({ text }) => TemplateTypeMap[text] || text,
  },
  {
    title: '模板描述',
    dataIndex: 'templateDesc',
    key: 'templateDesc',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '80px' } }),
    customCell: () => ({ style: { minWidth: '80px', maxWidth: '500px' } }),
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '80px' } }),
    customCell: () => ({ style: { minWidth: '80px' } }),
    customRender: ({ value }) =>
      value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--',
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '80px' } }),
    customCell: () => ({ style: { minWidth: '80px' } }),
    width: 100,
  },
])

const tableRef = ref<ProTableInstanceExpose>()

/* 刷新表格 */
function reloadTable(resetPageIndex?: boolean) {
  tableRef.value?.actionRef?.reload(resetPageIndex)
}

/* 远程加载表格数据 */
const tableRequest: TableRequest = async (params: DeviceDTO, sorter, filter) => {
  const { current, size, ...restParams } = params

  const postData = {
    pageModel: {
      pageNum: current - 1,
      size,
    },
    ...restParams,
    ...formModel, // 搜索框参数
  }

  const { pageModel, ...restPost } = postData
  // searchData.value = { ...restPost }

  const res = await getTemplateListApi(postData)

  if (res?.data) {
    const data = (res.data && res.data.content) || []
    const total = (res.data && res.data.totalElements) || 0

    return {
      data: { records: data, total },
    }
  }

  return []
}

function handleView(record) {
  router.push({ name: 'VersionUpgradeTemplateDetail', params: { templateId: record.id } })
}
function handleEdit(record) {
  router.push({ name: 'VersionUpgradeTemplateEdit', params: { templateId: record.id } })
}
function handleClone(record) {
  router.push({ name: 'VersionUpgradeTemplateClone', params: { templateId: record.id } })
}
function handleDelete(record) {
  doRequest(deleteTemplateApi(record.id), {
    successMessage: true,
    onSuccess: () => {
      reloadTable()
    },
    onFinally() {},
  })
}
</script>

<template>
  <div style="height: calc(100vh - 252px)">
    <a-row :gutter="0" style="margin-bottom: 10px">
      <a-col flex="none">
        <a-space>
          <template #split>
            <a-divider type="vertical" style="margin-left: 4px;margin-right: 4px;" />
          </template>
        </a-space>
      </a-col>
      <a-col flex="auto">
        <a-form
          ref="formRef"
          class="my-form"
          layout="inline"
          :model="formModel"
          style="float: right"
        >
          <FormItem name="name">
            <Input
              v-model:value="formModel.name"
              placeholder="请输入模板名称"
              allow-clear
              style="width: 180px"
            />
          </FormItem>
          <FormItem>
            <a-space>
              <a-button type="primary" @click="handleSearch">
                查询
              </a-button>
              <a-button @click="handleReset">
                重置
              </a-button>
            </a-space>
          </FormItem>
        </a-form>
      </a-col>
    </a-row>

    <ProTable
      ref="tableRef"
      class="mycare-table"
      :request="tableRequest"
      :columns="columns"
      :row-key="record => record.id"
      :card-props="{ bodyStyle: { padding: 0 } }"
      :scroll="{ x: 'max-content', y: 'calc(100vh - 160px)' }"
      :tool-bar-render="false"
    >
      <!-- 操作按钮区域 -->
      <template #headerTitle />

      <template #toolBarRender />

      <template #bodyCell="{ column, record, text }">
        <template
          v-if="
            ['templateName', 'templateDesc'].includes(
              column.key,
            )
          "
        >
          <a-typography-paragraph
            v-if="text"
            :key="text"
            :ellipsis="{ rows: 1, tooltip: true }"
            :content="text"
            style="margin-bottom: 0"
          />
        </template>

        <template v-if="column.key === 'operation'">
          <a-space>
            <template #split>
              <a-divider type="vertical" />
            </template>
            <a-tooltip v-if="record.templateType === TemplateTypeEnum.GENERAL" placement="top" title="查看">
              <a-typography-link @click="handleView(record)">
                <SvgIcon name="查看" style="width: 18px;height: 18px" />
              </a-typography-link>
            </a-tooltip>
            <a-tooltip v-if="record.templateType === TemplateTypeEnum.CUSTOM" placement="top" title="编辑">
              <a-typography-link @click="handleEdit(record)">
                <SvgIcon name="编辑" style="width: 18px;height: 18px" />
              </a-typography-link>
            </a-tooltip>
            <a-tooltip placement="top" title="克隆">
              <a-typography-link @click="handleClone(record)">
                <SvgIcon name="克隆" style="width: 18px;height: 18px;" />
              </a-typography-link>
            </a-tooltip>
            <a-popconfirm v-if="record.templateType === TemplateTypeEnum.CUSTOM" title="确认要删除吗？" placement="topRight" @confirm="handleDelete(record)">
              <a-tooltip placement="left" title="删除">
                <a-typography-link type="danger">
                  <SvgIcon name="删除" style="width: 18px;height: 18px;" />
                </a-typography-link>
              </a-tooltip>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </ProTable>
  </div>
</template>

<style scoped lang="less">
.mycare-table /deep/ .ant-table-body {
  overflow-y: auto !important
}
.my-form :deep(.ant-form-item:last-child) {
margin-inline-end: 0
}
</style>
