<script setup lang="ts">
import { ref } from 'vue'
import dayJS from 'dayjs'
import { getUC20ManualCheckItems, submitUC20ManualCheckItems } from '@/api/inspection/collection'

const emits = defineEmits<{ (e: 'submitSuccess'): void }>()
const uc20CheckResultMap = [
  { label: '通过', value: '0' },
  { label: '不通过', value: '1' },
]
const visible = ref<boolean>(false)
const submitLoading = ref<boolean>(false)
const loading = ref<boolean>(false)
const title = ref<string>('人工检查')
const operateCode = ref('')

const reasonOpen = ref<boolean>(false)
const formData = ref({
  reason: '',
})
function getResult(record, event, column) {
  record[column] = event.target.value
  operateCode.value = record.itemCode // 用来判断操作哪行的数据
  if (event.target.value === '0') {
    reasonOpen.value = true
  }
  else {
    tableData.value.forEach((item) => {
      if (operateCode.value === item.itemCode) {
        delete item.changeReason
        delete item.changeTime
      }
    })
  }
}
const columns = ref([
  {
    title: '名称',
    dataIndex: 'itemName',
    width: 200,
  },
  {
    title: '检查类',
    dataIndex: 'itemCategory',
    width: 100,
  },
  {
    title: '描述',
    dataIndex: 'description',
  },
  {
    title: '建议',
    dataIndex: 'suggestion',
  },
  {
    title: '检查方法',
    dataIndex: 'requirement',
  },
  {
    title: '操作',
    dataIndex: 'pass',
    width: 100,
  },
])
const tableData = ref([])
const inspectRecord = ref({})

function getTableData() {
  loading.value = true
  const { id } = inspectRecord.value
  getUC20ManualCheckItems({ taskRecordDeviceId: id })
    .then((res) => {
      tableData.value = res?.data || []
    })
    .catch(() => {
      tableData.value = []
    })
    .finally(() => {
      loading.value = false
    })
}

function handleSubmit() {
  submitLoading.value = true
  const { id } = inspectRecord.value
  const postData = {
    taskRecordDeviceId: id,
    alarmList: tableData.value,
  }
  submitUC20ManualCheckItems(postData)
    .then((res) => {
      if (res.code === 0) {
        emits('submitSuccess')
        handleClose()
        message.success(res.message)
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
  visible.value = false
}

const formRef = ref(null)
async function sureSubmit() {
  try {
    await formRef.value.validate()
    reasonOpen.value = false
    tableData.value.forEach((item) => {
      if (operateCode.value === item.itemCode) {
        item.changeReason = formData.value.reason
        item.changeTime = dayJS(+new Date()).format('YYYY-MM-DD HH:mm:ss')
      }
    })
  }
  catch (err) {
  }
}
function closeModal() {
  reasonOpen.value = false
  nextTick(() => {
    formRef.value.resetFields()
  })
}

defineExpose({
  open(record: any) {
    visible.value = true
    Object.assign(inspectRecord.value, record)
    getTableData()
  },
})
</script>

<script lang="ts">
export default {
  name: 'Uc20ChecktItemModal',
}
</script>

<template>
  <div>
    <a-modal v-model:open="visible" :title="title" :mask-closable="false" destroy-on-close :width="1040" :body-style="{ height: '440px' }" :confirm-loading="submitLoading" @ok="handleSubmit" @cancel="handleClose">
      <a-row :gutter="16">
        <a-col :span="18">
          <a-form-item>
            <span>说明：可以在任务列表点击采集结果按钮重新打开本窗口</span>
          </a-form-item>
        </a-col>
      </a-row>

      <a-table row-key="itemCode" sticky :columns="columns" bordered :data-source="tableData" :scroll="{ x: '100%' }" size="small" :loading="loading" :pagination="false">
        <template #bodyCell="{ text, column, record }">
          <template v-if="column.dataIndex === 'pass'">
            <a-radio-group :value="text" name="radioGroup" @change="e => getResult(record, e, column.dataIndex)">
              <a-radio v-for="(item) in uc20CheckResultMap" :key="item.value" :value="item.value" class="block-radio">
                {{ item.label }}
              </a-radio>
            </a-radio-group>
          </template>
        </template>
      </a-table>
    </a-modal>
    <a-modal v-model:open="reasonOpen" title="变更原因" width="600px" :z-index="9999" @cancel="closeModal">
      <a-form
        ref="formRef"
        :model="formData"
        :label-col="{ span: 4 }"
      >
        <a-form-item
          label="变更原因"
          name="reason"
          :rules="[{ required: true, message: '请输入变更原因', trigger: 'blur' }]"
        >
          <a-textarea v-model:value="formData.reason" placeholder="请填写'已手动检查通过''" allow-clear show-count :maxlength="100" />
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button key="back" @click="closeModal">
          关闭
        </a-button>
        <a-button
          key="submit"
          type="primary"
          @click="sureSubmit"
        >
          确定
        </a-button>
      </template>
    </a-modal>
  </div>
</template>

<style scoped>
.block-radio {
  display: block;
}
</style>
