<script setup lang="ts">
import type { FormInstance } from 'ant-design-vue'
import { Form } from 'ant-design-vue'
import { loginApi } from '~/api/common/login'
import type { LoginParams } from '~/api/common/login'
import { AxiosError } from 'axios'

const userStore = useUserStore()

interface LoginFormProp {
  model: LoginParams
}
defineOptions({
  name: 'LoginForm',
})

const props = withDefaults(defineProps<LoginFormProp>(), {})

// 定义事件
const emits = defineEmits<{
  (e: 'success-submit'): void
}>()

const { t, locale } = useI18nLocale()

const formRef = ref<FormInstance>()

// 表单模型
const formModel = reactive<LoginParams>({
  account: undefined,
  password: undefined,
})

const submitLoading = ref(false)
const errorAlert = shallowRef(false)
const errorAlertMsg = shallowRef()
// 尝试提交表单
async function submit() {
  try {
    await formRef.value?.validate()
    const params = { ...formModel }

    submitLoading.value = true
    try {
      await userStore.login(params)
      
      submitLoading.value = false 
      emits('success-submit')
    }
    catch (e) {
      errorAlert.value = true
      errorAlertMsg.value = e?.message || t('pages.login.accountLogin.errorMessage')
      submitLoading.value = false
    }
  }
  catch (e) {
    if (e instanceof AxiosError)
      errorAlert.value = true
    errorAlertMsg.value = t('pages.login.accountLogin.errorMessage')
  }
}

watch(
  () => props.model,
  (newVal) => {
    Object.assign(formModel, newVal || {})
  },
)

defineExpose({
  // validate,
  // resetFields,
  // doModify(params: any) {
  //   return personalModify({
  //     ...(params || {}),
  //     ...formModel,
  //   })
  // },
})
</script>

<template>
  <a-form ref="formRef" :model="formModel" layout="vertical">
    <a-alert v-if="errorAlert" mb-24px :message="errorAlertMsg" type="error" show-icon style="width: 100%" />
    <a-form-item name="account" :label="t('pages.login.username')" :rules="[{ required: true, message: t('pages.login.username.required') }]">
      <a-input v-model:value="formModel.account" allow-clear autocomplete="off" :placeholder="t('pages.login.username.placeholder')" size="large" @press-enter="submit" />
    </a-form-item>

    <a-form-item name="password" :label="t('pages.login.password')" :rules="[{ required: true, message: t('pages.login.password.required') }]">
      <a-input-password v-model:value="formModel.password" allow-clear :placeholder="t('pages.login.password.placeholder')" size="large" @press-enter="submit" />
    </a-form-item>

    <a-form-item name="action">
      <a-button type="primary" size="large" block :loading="submitLoading" @click="submit">
        {{ t('pages.login.submit') }}
      </a-button>
    </a-form-item>
  </a-form>
</template>
