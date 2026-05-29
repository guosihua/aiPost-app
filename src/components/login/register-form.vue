<script setup lang="ts">
import type { FormInstance } from 'ant-design-vue'
import { Form } from 'ant-design-vue'
import { sessionPubKeyApi } from '@/api/common/login'
import { registerUser } from '~/api/common/login'
import PrivacyPolicyModal from './PrivacyPolicyModal.vue'

defineOptions({
  name: 'RegisterForm',
})

const emits = defineEmits<{
  (e: 'trySubmit'): void
}>()

const { t, locale } = useI18nLocale()

const labelCol = { span: locale.value === 'zh-CN' ? 6 : 8 }
const wrapperCol = { span: locale.value === 'zh-CN' ? 16 : 15 }

const formRef = ref<FormInstance>()

// 登录表单参数
const useForm = Form.useForm
// 表单模型
const formModel = reactive({
  email: undefined,
  firstName: undefined,
  name: undefined,
  organization: undefined,
  country: undefined,
  smsCode: undefined,
  imgValidCode: undefined,
  password: undefined,
  confirmPassword: undefined,
  registerAgree: false,
})

// 密码校验
async function validatePassword(rule, value) {
  if (!value) {
    return Promise.reject(new Error(t('pages.register.inputPassword')))
  }
  else if (!/^[\w`~!@#$%^&*()+\-={}[\]:";'<>?.,/|\\]{10,16}$/.test(value)) {
    return Promise.reject(new Error(t('pages.register.password.wrong')))
  }
  else {
    // if (formModel.confirmPassword !== '') {
    //   validate('confirmPassword')
    // }

    return Promise.resolve()
  }
}

// 确认密码校验
async function validateConfirmPassword(rule, value) {
  if (!value) {
    return Promise.reject(new Error(t('pages.register.inputConfirmPassword')))
  }
  else if (value !== formModel.password) {
    return Promise.reject(new Error(t('pages.register.password.nosame')))
  }

  return Promise.resolve()
}

async function validateAgree(rule, value) {
  if (!value) {
    return Promise.reject(new Error(t('pages.register.select')))
  }

  return Promise.resolve()
}

// 表单校验规则
const formRule = reactive({
  email: [
    { required: true, message: t('pages.register.inputEmail.placeholder') },
    {
      pattern: /^([\w\-.\u4E00-\u9FA5])+@([\w\-.])+\.([A-Z]{2,8})$/i,
      message: t('pages.register.email.wrong'),
    },
  ],
  password: [{ required: true, validator: validatePassword }],
  confirmPassword: [{ required: true, validator: validateConfirmPassword }],
  registerAgree: [{ required: true, validator: validateAgree }],
})
const { resetFields, validate, validateInfos } = useForm(formModel, formRule)

const countryList = ref([])

const privacyPolicyModalRef = ref()
function toDetail() {
  privacyPolicyModalRef.value?.open()
}

/**
 * 重置校验规则
 */
function validatorCode() {
  validate('email')
}

function trySubmit() {
  emits('trySubmit')
}

async function getPassword(password: string) {
  const { data: sessionPubKey } = await sessionPubKeyApi()
  return useEncryptPassword(sessionPubKey, password)
}

defineExpose({
  validate,
  resetFields,
  resetFieldsSlider,
  async doRegister() {
    const password = await getPassword(formModel.password)
    const confirmPassword = await getPassword(formModel.confirmPassword)

    return registerUser({
      ...formModel,
      password,
      confirmPassword,
    })
  },
})

onMounted(() => { })
</script>

<template>
  <a-form ref="formRef" :model="formModel" :label-col="labelCol" :wrapper-col="wrapperCol">
    <a-form-item :label="t('pages.register.account')" v-bind="validateInfos.account">
      <a-input v-model:value="formModel.firstName" allow-clear autocomplete="off" :placeholder="t('pages.register.account.placeholder')" />
    </a-form-item>

    <a-form-item :label="t('pages.register.email')" v-bind="validateInfos.email">
      <a-input v-model:value="formModel.email" allow-clear autocomplete="off" :placeholder="t('pages.register.inputEmail.placeholder')" />
    </a-form-item>

    <a-form-item :label="t('pages.register.password')" v-bind="validateInfos.password">
      <a-input-password v-model:value="formModel.password" allow-clear autocomplete="new-password" :placeholder="t('pages.register.inputPassword')" />
    </a-form-item>

    <a-form-item :label="t('pages.register.confirmPassword')" v-bind="validateInfos.confirmPassword">
      <a-input-password v-model:value="formModel.confirmPassword" allow-clear autocomplete="new-password" :placeholder="t('pages.register.inputConfirmPassword')" />
    </a-form-item>

    <a-form-item label="" v-bind="validateInfos.registerAgree" :wrapper-col="{ offset: locale === 'zh-CN' ? 6 : 8, span: locale === 'zh-CN' ? 16 : 14 }" class="mb-0">
      <a-checkbox v-model:checked="formModel.registerAgree">
        {{ t('pages.register.read.agree') }}<a href="javascript:;" @click="toDetail">{{ t('pages.register.privacy.policy') }}</a>、<a href="javascript:;" @click="toDetail">{{ t('pages.register.privacy.service') }}</a>
      </a-checkbox>
    </a-form-item>
  </a-form>

  <PrivacyPolicyModal ref="privacyPolicyModalRef" />
</template>
