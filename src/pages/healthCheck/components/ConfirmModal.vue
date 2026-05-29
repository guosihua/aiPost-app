<script setup lang="ts">
import { reactive, ref } from 'vue'
import { CollectStatusMap, StatusEnum } from '@/api/inspection/collection/types'
// import { ExclamationCircleOutlined } from '@ant-design/icons-vue'

const emits = defineEmits<{ (e: 'submitSuccess'): void }>()
const { t } = useI18n()
const message = useMessage()
const visible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const modelTitle = ref<string>(t('inspection.collection.tip'))
const htmlText = ref<string>(t('inspection.collection.no-collect-result'))
const formState = reactive({
  remark: '',
})
const formRef = ref()
const statusType = ref<number>()
const taskData = ref()
// const isReCollect = computed(() => statusType.value === StatusEnum.RECOLLECT)
const isStartCollect = computed(() => statusType.value === StatusEnum.STARTCOLLECT)
const isDeleteCollect = computed(() => statusType.value === StatusEnum.DELETECOLLECT)
const isReQuarterCollect = computed(() => statusType.value === StatusEnum.REQUARTERCOLLECT)

function handleSubmit() {
  const { taskId } = taskData.value
  const postData = { taskId, remark: formState.remark }
  confirmCollect(isStartCollect.value ? postData : isReQuarterCollect.value ? taskData.value : taskId)
}

function confirmCollect(postData) {
  submitLoading.value = true
  const requestFunc = CollectStatusMap[statusType.value]?.requestFun
  requestFunc(postData)
    .then((res) => {
      if (res.code === 0) {
        message.success(res.message)
        handleClose()
        emits('submitSuccess')
      }
      else {
        message.error(res.message)
      }
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {
      submitLoading.value = false
    })
}
function handleClose() {
  formState.remark = ''
  visible.value = false
}

defineExpose({
  open(optType: number, postData: any) {
    statusType.value = optType
    taskData.value = postData
    const { title, content } = CollectStatusMap[optType]
    modelTitle.value = `${t('inspection.collection.sure')}${title}？`
    htmlText.value = isDeleteCollect.value ? `${content}<span>${postData.taskId.length}</span>` : content
    visible.value = true
  },
})
</script>

<script lang="ts">
export default {
  name: 'ConfirmModal',
}
</script>

<template>
  <a-modal v-model:open="visible" centered :keyboard="false" :closable="false" :mask-closable="false" destroy-on-close @cancel="handleCancel">
    <template #title>
      <!-- <ExclamationCircleOutlined class="anticon anticon-exclamation-circle" /> -->
      <span class="ant-modal-confirm-title">{{ modelTitle }}</span>
    </template>
    <!-- <div> -->
    <a-form v-if="isStartCollect" ref="formRef" :model="formState">
      <a-form-item :label="t('inspection.collection.remarks')" name="remark">
        <a-textarea v-model:value="formState.remark" :placeholder="t('inspection.collection.remarks-tip')" auto-size show-count :maxlength="50" />
      </a-form-item>
    </a-form>
    <div v-else v-html="htmlText" />
    <!-- </div> -->
    <template #footer>
      <a-space>
        <a-alert v-if="isDeleteCollect" message="进行中的任务不会被删除" banner />
        <a-button :disabled="submitLoading" @click="handleClose">
          {{ t('inspection.collection.cancel') }}
        </a-button>
        <a-button type="primary" :loading="submitLoading" @click="handleSubmit">
          {{ t('inspection.collection.confirm') }}
        </a-button>
      </a-space>
    </template>
  </a-modal>
</template>

<style scoped></style>
