<script setup lang="ts">
import { EditOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { Form, Input, InputNumber, Modal, Select, Table, Textarea } from 'ant-design-vue'
import { cloneDeep, isEqual } from 'lodash-es'
import { validStep } from '../config'
import TemplateOperate from './templateOperate.vue'
import PreviewModal from './preview-modal.vue'
import { overrideProperties } from '~/utils/tools'
import { cloneTemplateApi, getTemplateApi, getTemplateStateListApi, updateTemplateApi } from '@/api/versionUpgrade'
import { doRequest } from '@/utils/doRequest'

interface Props {
  templateId?: number
  isEdit: boolean
  isCreateForm: boolean
  // value: object
}

const props = withDefaults(defineProps<Props>(), {
  isCreateForm: false,
  isEdit: true,
})

// 定义事件
const emits = defineEmits<{
  (e: 'update:value', model): void
  (e: 'submit-success'): void
}>()

// 登录表单参数
const useForm = Form.useForm

// 表单模型
const formModel = reactive({
  id: undefined,
  templateName: undefined,
  templateDesc: undefined,
  stages: [],
})

// 表单校验规则
const formRule = reactive({
  templateName: [{ required: true, message: '请输入模板名称' }],
  templateContent: [{ required: true, message: '请输入模板内容' }],
  // stages: [{ validator: validatorTemplateCommandList }],
})
const { resetFields, validate, clearValidate, validateInfos } = useForm(formModel, formRule)

function validateForm() {
  return new Promise((resolve, reject) => {
    validate()
      .then((res) => {
        resolve(res)
      })
      .catch((err) => {
        reject(err)
      })
  })
}

const loading = ref(false)

function handleChange() {
  emits('update:value', formModel)
}

function changeStages(data) {
  formModel.stages = cloneDeep(data)
}

const loadingSubmit = ref(false)
function handleSubmit() {
  validateForm()
    .then((res) => {
      loadingSubmit.value = true

      let submitFunc
      const postData = cloneDeep(formModel)
      if (props.isCreateForm && props.templateId) {
        submitFunc = cloneTemplateApi

        delete postData.id
        for (const item of postData.stages ?? []) {
          delete item.id
          delete item.templateId
        }
      }
      else {
        submitFunc = updateTemplateApi
      }

      doRequest(submitFunc(postData), {
        successMessage: true,
        onSuccess: () => {
          setTimeout(() => {
            emits('submit-success')
          }, 600)
        },
        onFinally: () => {
          loadingSubmit.value = false
        },
      })
    })
    .catch((err) => {
      reject(err)
    })
}

function handleCancel() {
  emits('submit-success')
}

const stageList = ref()
onBeforeMount(async () => {
  if (props.templateId) {
    loading.value = true
    try {
      const result1 = await getTemplateApi(props.templateId)
      const result2 = await getTemplateStateListApi(props.templateId)

      loading.value = false
      overrideProperties(formModel, {
        ...(result1.data || {}),
      })

      stageList.value = result2.data || []

      formModel.stages = cloneDeep(stageList.value)
    }
    catch (err) {
      loading.value = false
    }
  }
})

const previewModalRef = ref()
function handlePreview() {
  previewModalRef.value?.open(formModel.stages)
}
// watch(
//   () => props.value,
//   (newValue, oldValue) => {
//     if (!isEqual(newValue, formModel)) {
//       overrideProperties(formModel, {
//         ...(newValue || {}),
//       })
//     }
//   },
//   { deep: true, immediate: true },
// )

defineExpose({
  formModel,
  validate: validateForm,
  resetFields,
})
</script>

<template>
  <a-spin :spinning="loading">
    <!-- <a-card :bordered="false" class="cardContent" style="height: calc(100vh - 56px);overflow-y: auto"> -->

    <div style="z-index: 1; position: absolute; right: 0">
      <a-button type="primary" @click="handlePreview">
        升级期间对设备操作预览
      </a-button>
    </div>
    <a-form :model="formModel">
      <a-form-item label="模板名称" v-bind="validateInfos.templateName">
        <a-input
          v-if="isEdit"
          v-model:value.trim="formModel.templateName"
          allow-clear
          show-count
          :maxlength="50"
          placeholder="请输入"
          style="width: 70%"
          @change="handleChange"
        />
        <template v-else>
          {{ formModel.templateName }}
        </template>
      </a-form-item>

      <a-form-item label="&nbsp;&nbsp;&nbsp;模板描述" v-bind="validateInfos.templateDesc">
        <a-textarea
          v-if="isEdit"
          v-model:value="formModel.templateDesc"
          allow-clear
          show-count
          :maxlength="500"
          :auto-size="{ minRows: 2, maxRows: 5 }"
          placeholder="请输入"
          style="width: 70%"
          @change="handleChange"
        />
        <template v-else>
          {{ formModel.templateName }}
        </template>
      </a-form-item>
      <a-form-item label="&nbsp;&nbsp;&nbsp;阶段列表" v-bind="validateInfos.stages">
        <TemplateOperate v-model:value="formModel.stages" :is-show-step-switch="true" :is-edit="isEdit" page-type="template" />
      </a-form-item>
    </a-form>

    <div v-if="isEdit" style="display: flex;justify-content: center;padding: 12px;position: absolute;bottom: -56px;box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);background: #fff;width: 100%">
      <a-button type="primary" :loading="loadingSubmit" @click="handleSubmit">
        {{ isCreateForm ? '创建' : '保存' }}
      </a-button>
      <a-button style="margin-left: 10px" @click="handleCancel">
        取消
      </a-button>
    </div>
    <!-- </a-card> -->

    <PreviewModal ref="previewModalRef" />
  </a-spin>
</template>

<style scoped>
.cardContent :deep(.ant-card) {
  background-color: #f7f7f7;
}
.cardContent :deep(.ant-card .ant-card-head) {
  background-color: #f7f7f7;
  border-bottom: 1px solid #e8e8e8;
  min-height: 40px;
  font-size: 14px;
  font-weight: 600
}
.cardContent :deep(.ant-form-item.execCycleCom) {
  margin-bottom: 0px;
}
.cardContent /deep/ .specialItem.ant-form-item {
  margin-bottom: 0
}
.cardContent .fileTable .ant-form-item {
  margin-bottom: 0px !important;
}
.cardContent /deep/ .fileTypeClass .ant-form-item-required  {
  margin-left: -8px !important;
}
</style>
