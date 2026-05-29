<script setup lang="ts">
import { reactive, ref } from 'vue'
import { downloadTask,exportProgress, downloadCollectFile, deleteFile } from '@/api/healthChcek/index'
import desensitizationRule from '../modules/desensitizationRule.vue'
const message = useMessage()
const visible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const modelTitle = ref<string>('导出采集结果')
const tip = ref<string>('')
const failMsg = ref<string>('')
const formState = reactive({
  timeRecords: 0,
  isDesensitization: true,
})
const formRef = ref()
const labelCol = { style: { width: '80px' } }

const taskId = ref<number>()
const percent = ref<number>(70)
const desensitizationRuleRef = ref()
function selectChange(value) {
  formState.timeRecords = value
}
function handleSubmit() {
  formRef.value
    .validate()
    .then(() => {
      confirmExport()
    })
    .catch((error) => {
      console.log('error', error)
    })
}

function confirmExport() {
  submitLoading.value = true
  const { isDesensitization } = formState
  const postData = {
    isDesensitization,
    taskId: taskId.value
  }
  downloadTask(postData)
    .then((res) => {
      console.log(12312, res)
      if (res.code === 0) {
        tip.value = res.data?.exportTime || ''
        failMsg.value = res.data?.msg || ''
        initInterval()
      }
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {
      console.log(111)
    })
}
function handleClose() {
  if (formRef.value)
    formRef.value.resetFields()
  submitLoading.value = false
  clearValue()
  visible.value = false
}
function clearValue() {
  percent.value = 0
  tip.value = ''
  failMsg.value = ''
}
function handleOpen() {
  // 打开脱敏规则弹窗
  desensitizationRuleRef.value.getDesensitizationRuleData()
}
// 获取当前下载进度
let timer = null
function getProgress() {
  exportProgress().then(async (res) => {
    const { progress, filePath } = res.data || {}
    percent.value = progress

    if (percent.value === 100) {
      clearInterval()
      if (filePath) {
        message.success(res.message)
        const result = await downloadCollectFile(filePath)
        downloadFile(result, filePath)
        handleClose()
      }
      else {
        message.error(res.message)
        submitLoading.value = false
        percent.value = 0
      }
    }
  })
}

function downloadFile(res, filePath) {
  const disposition = res.headers['content-disposition']
  const fileName = decodeURI(disposition.substring(disposition.indexOf('filename=') + 9, disposition.length))
  const blob = new Blob([res.data], {
    type: res.data.type,
  })
  if (window.navigator.msSaveBlob) {
    window.navigator.msSaveBlob(blob, fileName)
  }
  else {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.style.display = 'none'
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    deleteFile(filePath).then((res) => { })
  }
}
function initInterval() {
  clearInterval()

  timer = window.setInterval(() => {
    getProgress()
  }, 3000)
}

function clearInterval() {
  if (timer !== null) {
    window.clearInterval(timer)
  }
}
const lastCollectTime = ref('')
function getTimeRecords() {
  timeRecords(taskId.value)
    .then((res) => {
      const timeRecordArr = res?.data || []
      const timeOptions = timeRecordArr.map(m => ({ label: m.display, value: m.value }))
      lastCollectTime.value = timeOptions[0]?.label || ''
      formState.timeRecords = timeOptions[0]?.value || ''
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {})
}
defineExpose({
  open(id: number, timeId?: number) {
    taskId.value = id
    formState.timeRecords = timeId
    clearValue()
    visible.value = true
    // getTimeRecords()
  },
})
</script>

<script lang="ts">
export default {
  name: 'CollectResultExportModal',
}
</script>

<template>
  <a-modal v-model:open="visible" :title="modelTitle" centered :keyboard="false" :mask-closable="false" :closable="false" destroy-on-close>
    <!-- <a-empty v-if="!formState.timeRecords" :image="Empty.PRESENTED_IMAGE_SIMPLE" /> -->
    <a-form ref="formRef" :model="formState" class="result-export-form" :label-col="{ span: 5 }">
      <!-- <a-form-item label="采集时间" name="timeRecords">
        {{ lastCollectTime }}
      </a-form-item> -->
      <a-form-item label="脱敏导出" name="isDesensitization">
        <a-switch v-model:checked="formState.isDesensitization" style="margin-top: 8px"/>
        <div>
          <div>注：将对设备IP、名称等信息脱敏处理，会影响分析结果及报告中的对应内容。</div>
          <div>
            <a @click="handleOpen">点击查看</a>脱敏规则。
          </div>
          <div v-if="tip">
            {{ tip }}
          </div>
          <a-alert v-if="failMsg" :message="failMsg" type="warning" show-icon />
          <a-progress
            v-if="percent"
            :stroke-color="{
              from: '#108ee9',
              to: '#87d068',
            }"
            status="active"
            :percent="percent"
          />
        </div>
      </a-form-item>
    </a-form>

    <template #footer>
      <a-space>
        <a-button :disabled="submitLoading" @click="handleClose">
          取消
        </a-button>
        <a-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </a-button>
      </a-space>
    </template>
    <desensitization-rule ref="desensitizationRuleRef" />
  </a-modal>
</template>

<style scoped>
.result-export-form :deep(.ant-form-item) {
  margin-bottom: 12px;
}
.result-export-form :deep(.ant-form-item .ant-form-item-label) {
  white-space: normal;
}
</style>
