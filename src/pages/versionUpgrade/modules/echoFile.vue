<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { debounce } from 'lodash-es'
// import { editGroup, addGroup,moveDevice } from '@/api/newDevice/index.ts'
// import { createMaxLengthRule } from '@/pages/newDevice/config.js'
import {
  ExclamationCircleFilled,
} from '@ant-design/icons-vue'

const props = defineProps({
  backupPath: { type: String, default: '' },
  backupConfigFlag: { type: Boolean, default: false },
  backupVersionFlag: { type: Boolean, default: false },
  stepId: { type: Number },
  isEdit: {
    type: Boolean,
    default: true,
  },
})
const emit = defineEmits(['changeSuccess'])
const echoContent = ref([])

const echoFileForm = ref({
  echoContent: echoContent.value,
  echoPath: props.backupPath,
})
console.log(echoFileForm.value)
const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
const formRef = ref(null)

const upgradePolicyOptions = ref([
  { label: '备份配置文件', value: 'backupConfigFlag' },
  { label: '备份版本文件', value: 'backupVersionFlag' },
])
watch(echoFileForm.value, (newVal, oldVal) => {
  console.log(123, newVal)
  const obj = {}
  obj.backupPath = newVal.echoPath
  obj.backupConfigFlag = newVal.echoContent.includes('backupConfigFlag')
  obj.backupVersionFlag = newVal.echoContent.includes('backupVersionFlag')
  emit('changeSuccess', { ...obj, id: props.stepId })
}, { deep: true })
onMounted(() => {
  console.log(props)
  if (props.backupConfigFlag) {
    echoContent.value.push('backupConfigFlag')
  }
  if (props.backupVersionFlag) {
    echoContent.value.push('backupVersionFlag')
  }
})
</script>

<script lang="ts">
export default {
  name: 'EchoFile',
}
</script>

<template>
  <div style="width: 1000px">
    <a-form
      ref="formRef"
      name="custom-validation"
      :model="echoFileForm"
      class="templateModal"
    >
      <a-form-item label="备份内容" name="echoContent" :rules="[{ required: true, message: '请选择备份内容', trigger: 'change' }]">
        <a-checkbox-group v-model:value="echoFileForm.echoContent" :disabled="!isEdit" :options="upgradePolicyOptions" />
      </a-form-item>
      <a-form-item label="备份路径" name="echoPath" :rules="[{ required: true, message: '请输入备份路径', trigger: 'blur' }]">
        <a-input v-if="isEdit" v-model:value="echoFileForm.echoPath" readonly style="width: 400px"/>
        <span v-else>{{ echoFileForm.echoPath }}</span>
      </a-form-item>
      <!-- <a-alert type="info" style="margin-top: 20px">
        <template #message>
          <ExclamationCircleFilled style="color: #2487FF;margin-right: 6px" />说明：
          <div>执行版本升级任务时，会在该目录下创建任务子目录，名字为“任务名+开始执行时间戳”。版本备份文件位于其中的version子目录，配置备份文件位于其中的config子目录。如需恢复，请在对应子目录下找到备份文件。</div>
        </template>
      </a-alert> -->
    </a-form>
  </div>
</template>

<style lang="less" scoped>
.templateModal /deep/ .ant-alert-message {
  color: #999999 !important;
}
</style>
