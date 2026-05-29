<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  CloudUploadOutlined,
  ReloadOutlined,
} from '@ant-design/icons-vue'
import { getScriptList, importScript, updateScriptList } from '@/api/inspection/collection'

const visible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const loading = ref<boolean>(false)
const title = ref<string>('脚本更新')
const errorMessage = ref('')
const columns = ref([
  {
    title: '',
    dataIndex: 'scriptCategory',
    width: 120,
    customCell: (record, index) => {
      return { rowSpan: record.rowSpan }
    },
  },
  {
    title: '类型',
    dataIndex: 'scriptTypeName',
    width: 120,
  },
  {
    title: '当前版本',
    dataIndex: 'currentVersion',
  },
  {
    title: '最新版本',
    dataIndex: 'cloudVersion',
  },
  {
    title: '操作',
    dataIndex: 'operate',
    width: 120,
  },
])
const tableData = ref([])

const isDisabled = ref(false)
const isAllDisabled = ref(false)
function refreshFunc(record) {
  if (record.scriptTypeCode) {
    isDisabled.value = true
    currentDataInfo.value = { ...record }
  }
  else {
    isAllDisabled.value = true // 全部点击后所有操作按钮禁用
  }
  loading.value = true
  updateScriptList(record?.scriptTypeCode || '').then((res) => {
    if (res.code === 0) {
      updateTableData(res.data)
      message.success(res.message)
      isDisabled.value = false
      isAllDisabled.value = false
      loading.value = false
    }
    else {
      message.error(res.message)
      isDisabled.value = false
      isAllDisabled.value = false
      loading.value = false
    }
  })
}
let currentDataInfo = ref({})
function importFunc(record) {
  uploadVisible.value = true
  errorMessage.value = ''
  nextTick(() => {
    uploadRef.value.clearValidate()
  })
  currentDataInfo.value = { ...record }
  uploadForm.value.file = ''
  fileList.value = []
}
const importLoading = ref(false)
const uploadFileData = ref()
const uploadVisible = ref<boolean>(false)
const uploadRef = ref()
const fileList = ref([])
const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
const rules: Record<string, Rule[]> = {
  file: [{ required: true, message: '请选择文件', trigger: ['change', 'blur'] }],
}
const uploadForm = ref({
  file: '',
})
const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  uploadForm.value.file = file.name
  // fileList.value = [...fileList.value, file];
  // console.log(fileList.value);

  return false
}
function uploadFileChange(val) {
  const { file, fileList: currentFileList } = val
  const isValidFileExtension
    = file.name.endsWith('.tar.gz') || file.name.endsWith('.tar')
  errorMessage.value = ''
  // 校验文件 MIME 类型
  const isValidFileType
    = [
      'application/x-gzip', // .tar.gz
      'application/gzip', // .tar.gz
      'application/x-tar', // .tar
    ].includes(file.type)
  const isLessThan10M = file.size > 0

  if (!isValidFileType || !isValidFileExtension || !isLessThan10M) {
    message.warning('请上传 .tar.gz 格式的文件，并确保文件大于 0 字节')
    uploadForm.value.file = ''
    const index = currentFileList.findIndex(f => f.uid === file.uid)
    if (index !== -1) {
      currentFileList.splice(index, 1)
    }
  }

  fileList.value = currentFileList
  uploadForm.value.file = currentFileList.length ? currentFileList[currentFileList.length - 1].name : ''
  if (uploadForm.value.file) {
    uploadRef.value.clearValidate()
  }
  uploadFileData.value = val.file
}
function closeModal() {
  uploadVisible.value = false
  errorMessage.value = ''
}
function updateTableData(data) {
  tableData.value.forEach((item) => {
    data.forEach((el) => {
      if (el.scriptTypeCode === item.scriptTypeCode) {
        item.cloudVersion = el.cloudVersion
        item.currentVersion = el.currentVersion
        item.needUpdate = el.needUpdate
        item.scriptTypeName = el.scriptTypeName
      }
    })
  })
  console.log(tableData.value)
}
async function sureSubmit() {
  try {
    await uploadRef.value.validate()
    const formData = new FormData()
    formData.append('file', uploadFileData.value)
    // 该局点id后期要换
    importLoading.value = true
    // 导入设备即使在分组下导入，也是导入到该分组所在的局点下
    importScript(currentDataInfo.value.scriptTypeCode, false, formData).then((res) => {
      console.log(res)
      if (res.code === 0) {
        message.success(res.message)
        updateTableData([res.data])
        uploadVisible.value = false
      }
      else {
        // 其他不可预知原因导致导入错误,提示错误信息即可
        // uploadVisible.value = false
        errorMessage.value = res.message
      }
    }).finally(() => {
      importLoading.value = false
    })
    console.log('验证通过，准备提交数据:', uploadForm.value)
    // 提交逻辑
  }
  catch (error) {
    console.error('验证失败:', error)
  }
}

function getUpdateScriptList() {
  loading.value = true
  getScriptList().then((res) => {
    tableData.value = res.data || []
    const nameMap = {}
    tableData.value.forEach((item) => {
      if (nameMap[item.scriptCategory]) {
        nameMap[item.scriptCategory]++
      }
      else {
        nameMap[item.scriptCategory] = 1
      }
    })
    // 设置 rowSpan 和 colSpan
    tableData.value.forEach((item, index) => {
      if (nameMap[item.scriptCategory] > 1) {
        if (index === 0 || item.scriptCategory !== tableData.value[index - 1].scriptCategory) {
          item.rowSpan = nameMap[item.scriptCategory]
          item.colSpan = 1
        }
        else {
          item.rowSpan = 0
          item.colSpan = 0
        }
      }
      else {
        item.rowSpan = 1
        item.colSpan = 1
      }
    })
    console.log(tableData.value)
    loading.value = false
  }).catch((error) => {
    console.log(error)
    tableData.value = []
    loading.value = false
  })
}
const token = useAuthorization()
function linkToIservice() {
  const session = token.value
  window.open(`https://iservice.h3c.com/#/collect?SESSION=${session}`, '_blank')
}

defineExpose({
  open() {
    tableData.value = []
    visible.value = true
    loading.value = false
    getUpdateScriptList()
  },
})
</script>

<script lang="ts">
export default {
  name: 'Uc20ChecktItemModal',
}
</script>

<template>
  <div class="updatePage">
    <a-modal v-model:open="visible" :title="title" :mask-closable="false" destroy-on-close :width="1040" :confirm-loading="submitLoading" :footer="null">
      <div style="margin-bottom: 10px;text-align: right;">
        <a-button type="primary" :disabled="loading || isAllDisabled" size="small" style="margin-right: 10px;" @click="getUpdateScriptList">
          获取最新版本
        </a-button>
        <a-button type="primary" :disabled="loading || isAllDisabled" size="small" @click="refreshFunc">
          全部更新
        </a-button>
      </div>
      <!-- style="height: 500px;overflow-y: auto;" -->
      <div class="scriptTable">
        <a-table row-key="scriptTypeCode" sticky :columns="columns" bordered :data-source="tableData" size="small" :loading="loading" :pagination="false">
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'operate'">
              <a-tooltip placement="top" title="导入">
                <a-button type="link" @click="importFunc(record)">
                  <CloudUploadOutlined style="font-size: 16px;" />
                </a-button>
              </a-tooltip>
              <a-tooltip v-if="record.needUpdate" placement="top" title="更新">
                <a-button type="link" :disabled="isDisabled && (currentDataInfo.scriptTypeCode === record.scriptTypeCode)" @click="refreshFunc(record)">
                  <ReloadOutlined />
                </a-button>
              </a-tooltip>
            </template>
            <template v-if="column.key === 'scriptCategory'">
              <span
                v-if="record.rowSpan > 0"
                :rowspan="record.rowSpan"
                :colspan="record.colSpan"
              >
                {{ record.name }}
              </span>
            </template>
          </template>
        </a-table>
      </div>
      <a-row :gutter="16" style="margin-top: 8px;">
        <a-col>
          <div style="color: red;">
            联网时，请点击全部更新或更新按钮进行更新；
          </div>
          <div style="color: red;">
            离线时，请先下载最新脚本，再点击导入进行更新;
          </div>
          <div>脚本下载地址: 请访问iService网站(<a @click="linkToIservice">https://iservice.h3c.com/</a>)，进入到我的工作台，点击“下载采集工具”按钮下载最新脚本!</div>
        </a-col>
      </a-row>
    </a-modal>
    <a-modal v-model:open="uploadVisible" title="导入" :z-index="1001" :closable="!importLoading" :keyboard="!importLoading">
      <a-form
        ref="uploadRef"
        name="custom-validation"
        :model="uploadForm"
        :rules="rules"
        v-bind="layout"
        class="uploadModal"
      >
        <a-form-item label="选择文件" name="file" class="uploadFileFormIten">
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
        <a-form-item v-if="errorMessage" label=" " :colon="false" class="uploadFileFormIten">
          <a-typography-text type="danger">
            {{ errorMessage }}
          </a-typography-text>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button v-if="!importLoading" key="back" @click="closeModal">
          关闭
        </a-button>
        <a-button
          key="submit"
          type="primary"
          :loading="importLoading"
          @click="sureSubmit"
        >
          导入
        </a-button>
      </template>
    </a-modal>
  </div>
</template>

<style scoped>
.block-radio {
  display: block;
}
.scriptTable :deep(.ant-table-wrapper .ant-table.ant-table-small .ant-table-tbody>tr>td) {
  padding: 2px 8px !important;
}
</style>

<style>
.uploadFileFormIten.ant-form-item {
  margin-bottom: 0px !important;
}
</style>
