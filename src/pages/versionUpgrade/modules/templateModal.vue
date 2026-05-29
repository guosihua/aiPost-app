<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { debounce } from 'lodash-es'
// import { editGroup, addGroup,moveDevice } from '@/api/newDevice/index.ts'
// import { createMaxLengthRule } from '@/pages/newDevice/config.js'
const emit = defineEmits(['select-success'])

const templateVisible = ref(false)
const templateTitle = ref('')
const templateForm = ref({
  templateName: undefined,
  templateDesc: '',
  templateId: ''
})
const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
const formRef = ref(null)
const openType = ref('')
const templateList = ref([])
function openModal(type, templateData = [], formObj) {
  console.log(templateData)
  templateTitle.value = type === 'select' ? '选择模板' :'克隆模板';
  templateList.value = [...templateData].map(item=> ({label: item.templateName, value: item.templateName, desc: item.templateDesc, templateId: item.id}));
  openType.value = type;
  templateVisible.value = true;
  console.log(formObj, 'formObj')
  templateForm.value = formObj
}
const loading = ref(false)
function closeModal() {
  nextTick(() => {
    formRef.value.resetFields()
    Object.assign(templateForm.value, {name: '', parentUuid: ''})
    templateVisible.value = false
    console.log(123,templateForm.value)
  })
}
async function sureSubmit() {
  try {
    await formRef.value.validate()
    // const params = openType.value === 'addGroup' ? createParam : openType.value === 'editGroup' ? editParam : moveParam
    // console.log(params)
    // apiFunc(params).then((res) => {
    //   if (res.code === 0) {
    //     message.success(res.message)
        emit('select-success', templateForm.value)
    //     closeModal()
    //     loading.value = false
        templateVisible.value = false
    //   }
    //   else {
    //     message.error(res.data)
    //   }
    // })
  }
  catch (err) {
    console.log(err)
  }
}
function cancelModal() {
  closeModal()
}
function selectTemplate(val) {
  console.log(val,'val')
  templateForm.value.templateName = templateList.value.find(item=> item.value === val)?.label;
  templateForm.value.templateDesc = templateList.value.find(item=> item.value === val)?.desc;
  templateForm.value.templateId = templateList.value.find(item=> item.value === val)?.templateId;;
}
onMounted(() => {})
defineExpose({
  openModal,
})
</script>

<script lang="ts">
export default {
  name: 'templateModal',
}
</script>

<template>
  <div>
    <a-modal v-model:open="templateVisible" :title="templateTitle" @cancel="cancelModal" :maskClosable="false">
        <a-form
          ref="formRef"
          name="custom-validation"
          :model="templateForm"
          v-bind="layout"
           class="templateModal"
        >
          <a-alert message="注意：选择模板后，在任务中对模板的配置会丢失。" type="info" show-icon style="margin-bottom: 12px"/>
          <!-- <a-form-item label="新模板名称" name="templateName" :rules="[{ required: true, message: '请输入模板名称', trigger: 'blur' }]" v-if="openType === 'clone'">
            <a-input v-model:value="templateForm.templateName" placeholder="请输入分组名称" />
          </a-form-item> -->
          <a-form-item label="模板名称" name="templateName" :rules="[{ required: true, message: '请选择模板名称', trigger: 'change' }]" v-if="openType === 'select'">
            <a-select
            v-model:value="templateForm.templateName"
            :options="templateList"
            placeholder="请选择模板"
            @select="selectTemplate"
            />
          </a-form-item>
          <!-- <a-form-item label="模板描述" name="templateDesc">
            <a-textarea v-model:value="templateForm.templateDesc" placeholder="请输入分组描述" allow-clear show-count :maxlength="200"/>
          </a-form-item> -->
        </a-form>
        <template #footer>
          <a-button key="submit" type="primary" :loading="loading" @click="sureSubmit">
            确定
          </a-button>
          <a-button key="back" @click="closeModal">
            关闭
          </a-button>
        </template>
      </a-modal>
  </div>
</template>

<style lang="less" scoped>
.templateModal /deep/ .ant-alert-message {
  color: #999999 !important;
}
</style>