<script setup lang="ts">
import { defineProps, onMounted, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import type { UploadProps } from 'ant-design-vue'
import { getStatus, importPackage } from '@/api/inspection/collection'

const propsData = withDefaults(
  defineProps<{
    isLogin?: boolean
  }>(),
  {
    isLogin: false,
  },
)
const emits = defineEmits(['getMessage'])
const userStore = useUserStore()
const uploadLoading = ref<boolean>(false)
const uploadVisible = ref<boolean>(false)
const uploadForm = ref({
  file: '',
})
const rules: Record<string, Rule[]> = {
  file: [{ required: true, message: '请选择文件', trigger: ['change', 'blur'] }],
}
const fileList = ref([])
const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
const uploadRef = ref(null)
const uploadFileData = ref('')
const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  uploadForm.value.file = file.name
  // fileList.value = [...fileList.value, file];
  // console.log(fileList.value);

  return false
}

function uploadFile() {
  uploadVisible.value = true
  uploadForm.value.file = ''
  nextTick(() => {
    uploadRef.value.clearValidate()
  })
  fileList.value = []
}
function uploadFileChange(val) {
  const { file, fileList: currentFileList } = val

  // 检查文件类型是否为zip格式
  const isValidFileType = file.type === 'application/zip' || file.name.toLowerCase().endsWith('.zip')

  // 检查文件大小是否大于0字节
  const isLessThan10M = file.size > 0

  if (!isValidFileType || !isLessThan10M) {
    message.warning('请上传 .zip 格式的文件，并确保文件大于 0 字节')
    uploadForm.value.file = ''

    // 从文件列表中移除不符合条件的文件
    const index = currentFileList.findIndex(f => f.uid === file.uid)
    if (index !== -1) {
      currentFileList.splice(index, 1)
    }
  }

  // 更新文件列表和表单数据
  fileList.value = currentFileList
  uploadForm.value.file = currentFileList.length ? currentFileList[currentFileList.length - 1].name : ''

  // 如果有有效文件，清除验证错误
  if (uploadForm.value.file) {
    uploadRef.value.clearValidate()
  }

  // 保存上传的文件数据
  uploadFileData.value = val.file
}
let timer = null
async function sureSubmit() {
  try {
    await uploadRef.value.validate()
    const formData = new FormData()
    formData.append('file', uploadFileData.value)
    uploadLoading.value = true
    importPackage(formData).then(async (res) => {
      if (res.code === 0) {
        uploadVisible.value = false
        setIntervalFunc()
        message.success(res?.message)
      }
      else {
        message.error(res?.message)
      }
    }).finally(() => {
      uploadLoading.value = false
    })
  }
  catch (error) {
    console.error('验证失败:', error)
  }
}
const isUpdating = ref(false)
const updateMessage = ref('')
function getUploadStatus() {
  getStatus().then((res) => {
    if (res.code === 0) {
      isUpdating.value = res.data.isUpdating
      updateMessage.value = res.data.detail
      if (!isUpdating.value) {
        clearInterval(timer)
        if (updateMessage.value) {
          Modal.info({
            title: '更新结果',
            content: h('div', {}, [
              h('p', updateMessage.value),
            ]),
            onOk() {
              console.log('ok')
            },
          })
        }
      }
    }
  })
}
function setIntervalFunc() {
  if (timer) {
    clearInterval(timer)
  }
  getUploadStatus()
  timer = setInterval(() => {
    getUploadStatus()
  }, 3000)
}
function closeModal() {
  uploadVisible.value = false
}
watch(updateMessage, (newValue, oldValue) => {
  emits('getMessage', newValue, isUpdating.value)
})
onMounted(() => {
  // setIntervalFunc()
})
onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
  }
})
defineExpose({
  uploadFile,
})
</script>

<script lang="ts">
export default {
  name: 'UploadFileModal',
}
</script>

<template>
  <a-modal v-model:open="uploadVisible" title="导入离线分析包" class="uploadModal">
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
      <a-button key="back" @click="closeModal">
        关闭
      </a-button>
      <a-button
        key="submit"
        type="primary"
        :loading="uploadLoading"
        @click="sureSubmit"
      >
        确定
      </a-button>
    </template>
  </a-modal>
</template>

<style lang="less" scoped>
p {
  margin-bottom: 0px
}
.topContent {
  display: flex;
  justify-content: space-between;
  .left button {
    margin-right: 8px;
  }
}
.tableStyle {
  margin: 12px 0;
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
</style>
