<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import scriptUpdateModal from './scriptUpdateModal.vue'
import uploadFileModal from './uploadFileModal.vue'

const props = defineProps({
  formData: { type: Object, default: () => {} },
  tableSelect: { type: Array, default: () => [] },
})
const emits = defineEmits<{ (e: 'handleDelete'): void, (e: 'handleSearch'): void }>()
const { t } = useI18n()
const router = useRouter()
const formState = reactive(props.formData)
function handleCreated() {
  router.push({ name: 'CollectTask', params: { isTaskList: 'create' } })
}
function batchDelete() {
  emits('handleDelete')
}
// const loading = ref<boolean>(false)
const typeOptions = ref<SelectProps['options']>([
  {
    value: 'all',
    label: t('inspection.collection.All'),
  },
])
function handleSelect() {
  emits('handleSearch', formState)
}
function search() {
  // loading.value = true
  // setTimeout(() => {
    emits('handleSearch', formState)
    // loading.value = false
  // }, 2000)
}
function reset() {
  emits('handleSearch', {taskName: '', taskType: 'all'})
}

const scriptUpdateModalRef = ref(null)
function openScriptUpdateModal() {
  scriptUpdateModalRef.value.open()
}
const uploadFileModalRef = ref(null)
function uploadFile() {
  uploadFileModalRef.value.uploadFile()
}
const uploadMessag = ref()
const uploadStatus = ref(false)
function getUploadMessage(message, isUpdating) {
  console.log(message, isUpdating)
  uploadMessag.value = message
  uploadStatus.value = isUpdating
}
const options1 = [
  { name: '全部',code: 'all' },
  { name: '采集',code: '0' },
  { name: '分析',code: '2' },
  { name: '采集+分析',code: '1' },
]
onMounted(() => {
  // getCategoryList()
})
</script>

<script lang="ts">
export default {
  name: 'CollectTaskHeader',
}
</script>

<template>
  <a-row>
    <a-col :span="6">
      <a-button type="primary"  @click="handleCreated">
        <IconFont type="icon-plus" />创建任务
      </a-button>
    </a-col>
    <a-col  :span="18" style="display: flex; justify-content: flex-end">
      <!-- <a-row> -->
        <!-- <a-col :span="12" class="device-col">
          <span class="device-type">{{ `${t('inspection.collection.collectType')}：` }}</span>
          <a-select v-model:value="formState.collectType" size="small" :options="typeOptions" style="flex-grow: 1" @change="handleSelect" class="selectForm"/>
        </a-col> -->
        <!-- <a-col :span="24" style="text-align: right"> -->
          <div style="display: flex;align-items: center">
            <div class="right input-addon-container" style="margin-right: 12px">
              <a-input v-model:value="formState.taskName" placeholder="请输入任务名称" style="width: 300px"/>
            </div>
            <div class="select-addon-container">
              <span class="selectLabel">任务类型:</span>
              <a-select
                v-model:value="formState.taskType"
                style="width: 120px"
                :options="options1"
                :field-names="{ label: 'name', value: 'code' }"
                :allow-clear="true"
                size="small"
              />
            </div>
             <a-button type="primary" @click="search">
                查询
              </a-button>
              <a-button
                style="margin-left: 10px;margin-right: 10px;"
                @click="reset('resetBtn')"
              >
                重置
              </a-button>
          </div>
        </a-col>
      <!-- </a-row>
    </a-col> -->
  </a-row>
  <scriptUpdateModal ref="scriptUpdateModalRef" />
  <uploadFileModal ref="uploadFileModalRef" @get-message="getUploadMessage" />
</template>

<style scoped>
.device-col {
  display: flex;
  align-items: center;
}
/* .device-type {
  background: #f3f3f3;
  border: 1px solid #d9d9d9;
  border-right:unset;
  display: inline-block;
  padding: 0 6px;
  color: #6d6a6a;
  border-radius: 4px;
  margin-right:-6px;
} */
.input-addon-container :deep(.ant-input-affix-wrapper),
.input-addon-container :deep(.ant-input-group-addon .ant-btn) {
  height: 27px;
}
.selectForm.ant-select :deep(.ant-select-selector) {
  height: 27px
}
.selectLabel {
  line-height: 30px;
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
