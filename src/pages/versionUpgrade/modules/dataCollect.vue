<script setup>
import { computed, ref } from 'vue'
import { StopFilled } from '@ant-design/icons-vue'
import { cloneDeep } from 'lodash-es'
// import { createMaxLengthRule } from '../config.ts'

const props = defineProps({
  // 表单数据
  modelValue: {
    type: Array,
    required: true,
    default: () => [],
  },
  // 验证规则
  rules: {
    type: Object,
    required: true,
  },
  collectData: {
    type: Array,
    default: () => [],
  },
  stepId: {
    type: Number,
  },
  // 是否编辑
  isEdit: {
    type: Boolean,
    default: true,
  },
})
const emit = defineEmits([
  'update:modelValue',
  'delete',
  'validate',
  'add',
  'protocol-change',
  'password-change',
  'changeSuccess',
])

const rules = {
  command: [{ required: true, message: '请输入' }],
  intervalTime: [{ required: true, message: '请输入' }],
  confirmFlag: [{ required: true, message: '请选择' }],
}
const columns = [
  {
    title: '命令',
    dataIndex: 'command',
    key: 'command',
    width: 240,
  },
  {
    title: '延迟时间',
    dataIndex: 'intervalTime',
    key: 'intervalTime',
    width: 120,
  },
  {
    title: '需要确认',
    dataIndex: 'confirmFlag',
    key: 'confirmFlag',
    width: 100,
  },
  {
    title: '回显信息',
    dataIndex: 'echoPrompt',
    key: 'echoPrompt',
  },
  {
    title: '确认输入信息',
    dataIndex: 'enterInformation',
    key: 'enterInformation',
    width: 240,
  },
  {
    title: '备注',
    dataIndex: 'note',
    key: 'note',
    width: 240,
  },
  {
    title: '操作',
    key: 'action',
    width: 80,
  },
].filter(item => item.key === 'action' ? props.isEdit : true)

const confirmFlagOptions = ref([
  { label: '是', value: true },
  { label: '否', value: false },
])
const commandData = ref(props.collectData)
const echoData = ref(cloneDeep(props.collectData))
function addData() {
  commandData.value.push({
    command: undefined,
    intervalTime: undefined,
    confirmFlag: true,
    enterInformation: undefined,
    echoPrompt: undefined,
    note: undefined,
    isEdit: true,
  })
}
async function sureAddData(index) {
  try {
    // 只校验当前行
    await formRef.value?.validateFields([
      [index, 'command'],
      [index, 'intervalTime'],
      [index, 'enterInformation'],
      [index, 'echoPrompt'],
    ])

    // 校验通过后，取消编辑状态
    delete commandData.value[index].isEdit
    emit('changeSuccess', { data: commandData.value, id: props.stepId })
    echoData.value = cloneDeep(commandData.value)
  }
  catch (error) {
    console.error('校验失败:', error)
  }
}
function cancelAddData(index, isEdit) {
  commandData.value = cloneDeep(echoData.value)
}

// 处理删除
function handleDelete(index) {
  delete commandData.value[index]

  emit('changeSuccess', { data: commandData.value, id: props.stepId })
  emit('delete', index)
}
// 处理编辑
function handleEdit(index) {
  emit('edit', index)
  commandData.value[index].isEdit = true
}

function handleChangeConfirmFlag({ column, index, record, text }) {
  if (record.confirmFlag === false) {
    commandData.value[index].echoPrompt = undefined
    commandData.value[index].enterInformation = undefined
  }
}

const formRef = ref()
function validate() {
  return formRef.value?.validate()
}

defineExpose({
  validate,
})
</script>

<template>
  <a-form ref="formRef" :model="commandData" class="dataCollect">
    <div style="overflow-y: auto; max-height: 500px">
      <a-table
        :data-source="commandData"
        :pagination="false"
        :columns="columns"
        size="small"
        bordered
      >
        <template #bodyCell="{ column, index, record, text }">
          <template v-if="column.key === 'action'">
            <a-space v-if="isEdit && !record?.innerCommand">
              <a-tooltip v-if="!record?.isEdit" placement="top" title="编辑">
                <a-typography-link @click="handleEdit(index, record)">
                  <SvgIcon name="编辑" style="width: 18px; height: 18px" />
                </a-typography-link>
              </a-tooltip>
              <a-tooltip v-if="!record?.isEdit" placement="top" title="删除">
                <a-typography-link @click="handleDelete(index)">
                  <SvgIcon name="删除" style="width: 18px; height: 18px" />
                </a-typography-link>
              </a-tooltip>
              <a-tooltip v-if="record?.isEdit" placement="top" title="确认">
                <a-typography-link @click="sureAddData(index)">
                  <SvgIcon name="确认" style="width: 20px; height: 20px" />
                </a-typography-link>
              </a-tooltip>
              <a-tooltip v-if="record?.isEdit" placement="top" title="取消">
                <a-typography-link @click="cancelAddData(index, record?.isEdit)">
                  <SvgIcon name="取消" style="width: 20px; height: 20px" />
                </a-typography-link>
              </a-tooltip>
            </a-space>
          </template>

          <template v-if="column.key !== 'action'">
            <template v-if="column.key === 'confirmFlag'">
              <a-form-item
                :key="record?.key"
                :name="[index, column.key]"
                :rules="rules[column.key]"
              >
                <a-select
                  v-if="record?.isEdit"
                  v-model:value="record[column.key]"
                  :options="confirmFlagOptions"
                  placeholder="请选择"
                  @change="handleChangeConfirmFlag({ column, index, record, text })"
                />
                <span v-else>{{ confirmFlagOptions.find(item => item.value === text)?.label }}</span>
              </a-form-item>
            </template>

            <template v-else-if="column.key === 'command'">
              <a-form-item
                :key="record?.key"
                :name="[index, column.key]"
                :rules="rules[column.key]"
              >
                <a-input
                  v-if="record?.isEdit"
                  v-model:value="record[column.key]"
                  placeholder="请输入命令"
                  :maxlength="100"
                  :show-count="true"
                />
                <span v-else>{{ text }}</span>
              </a-form-item>
            </template>
            <template v-else-if="['enterInformation', 'echoPrompt'].includes(column.key)">
              <a-form-item
                :key="record?.key"
                :name="[index, column.key]"
                :rules="[{ required: record?.confirmFlag === true, message: '请输入' }]"
              >
                <a-input
                  v-if="record?.isEdit"
                  v-model:value="record[column.key]"
                  placeholder="请输入"
                  :maxlength="500"
                  :show-count="true"
                  :disabled="!record.confirmFlag"
                />
                <span v-else>{{ text || '--' }}</span>
              </a-form-item>
            </template>
            <template v-else-if="['note'].includes(column.key)">
              <a-form-item
                :key="record?.key"
                :name="[index, column.key]"
                :rules="rules[column.key]"
              >
                <a-textarea
                  v-if="record?.isEdit"
                  v-model:value="record[column.key]"
                  placeholder="请输入"
                  :maxlength="500"
                  :show-count="true"
                />
                <span v-else>{{ text || '--' }}</span>
              </a-form-item>
            </template>
            <template v-else-if="column.key === 'intervalTime'">
              <a-form-item
                :key="record?.key"
                :name="[index, column.key]"
                :rules="rules[column.key]"
              >
                <a-input-number
                  v-if="record?.isEdit"
                  v-model:value="record[column.key]"
                  placeholder="请输入"
                  addon-after="秒"
                  :min="0"
                />
                <span v-else-if="text">{{ text }}秒</span>
                <span v-else>无</span>
              </a-form-item>
            </template>
          </template>
        </template>
      </a-table>

      <a-button v-if="isEdit" type="primary" ghost style="width: 100%;margin-top: 12px" @click="addData">
        <IconFont type="icon-plus" />添加
      </a-button>
    </div>
  </a-form>
</template>

<style scoped>
.dataCollect {
  width: 100%;
}
.dataCollect /deep/ .ant-btn-primary {
  border: 1px dashed #2487FF
}
.dataCollect /deep/ .ant-form-item {
  margin-bottom: 0
}

.tableBtn {
  display: flex;
  gap: 8px;
}
.tableBtn .tableIcon {
  width: 18px;
  height: 18px;
}

.connectivityIcon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
