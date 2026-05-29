<script setup lang="ts">
import { personalCenter } from '~/api/common/login'
import { getQueryParam } from '~/utils/tools'

interface Prop {
  tabKey: 'login' | 'register'
}

defineOptions({
  name: 'LoginRegisterModal',
})

const emits = defineEmits<{
  (e: 'submit-success'): void
}>()

const props = withDefaults(defineProps<Prop>(), {
  tabKey: 'login'
})

const { t } = useI18nLocale()

const title = ref('')
const visible = ref(false)

function openModal() {
  visible.value = true
}
function closeModal() {
  visible.value = false
}

function handleClose() {
  closeModal()
}

const router = useRouter()
function loginSuccess () {
  // 获取当前是否存在重定向的链接，如果存在就走重定向的地址
  const redirect = getQueryParam('redirect', '/')
  if (redirect) {
    router.push({
      path: redirect,
      replace: true,
    })
  } else {
    // 解决不同角色登录，出现报错 Uncaught (in promise) Error: Ho match for
    // 所以强制刷新页面
    setTimeout(() => {
      window.location.href = '/home'
    }, 200)
  }
}

function registerSuccess () {
  const message = useMessage()
  message.warning(`请用新用户登录！`)

  activeKey.value = 'login'
}

const activeKey = ref(props.tabKey)

defineExpose({
  open(tabKey?: string) {
    if (['login', 'register'].includes(tabKey)) {
      activeKey.value = tabKey
    }
    
    openModal()
  },
})
</script>

<template>
  <a-modal :title="title" :visible="visible" :width="440" centered :mask-closable="false" :body-style="{ paddingBottom: '8px', paddingTop: '4px' }" :footer="false" destroy-on-close @cancel="handleClose">
    <a-tabs v-model:active-key="activeKey" size="large" class="my-tab">
      <a-tab-pane key="login" :tab="t('pages.login.submit')">
        <LoginForm v-if="activeKey === 'login'" ref="loginFormRef" @success-submit="loginSuccess" />
      </a-tab-pane>
      <a-tab-pane key="register" :tab="t('pages.register.user')">
        <RegisterForm v-if="activeKey === 'register'" ref="registerFormRef" @success-submit="registerSuccess" />
      </a-tab-pane>
    </a-tabs>
  </a-modal>
</template>

<style lang="less" scoped>
.my-tab {
  padding-top: 12px;
}
.my-tab :deep(>.ant-tabs-nav::before) {
  border-bottom: 0;
}
.my-tab :deep(>.ant-tabs-nav .ant-tabs-tab) {
  padding-top: 6px;
  padding-bottom: 6px;
}
.my-tab :deep(.ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn) {
  font-size: 20px;
}
</style>
