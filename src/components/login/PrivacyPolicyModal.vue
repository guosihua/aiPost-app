<script setup lang="ts">
import PolicyCn from './PolicyCn.vue'
import PolicyEn from './PolicyEn.vue'

defineOptions({
  name: 'PrivacyPolicyModal',
})
const emits = defineEmits<{
  (e: 'submit-success'): void
}>()

const { t, locale } = useI18nLocale()

const isShowCn = computed(() => locale.value === 'zh-CN')

const title = ref('')
const visible = ref(false)
function openModal() {
  visible.value = true
}
function closeModal() {
  visible.value = false
}
defineExpose({
  open() {
    openModal()
    title.value = t('pages.register.privacy.policy2')
  },
})
</script>

<template>
  <a-modal :title="title" :visible="visible" :width="1200" centered :body-style="{ padding: '24px 24px', maxHeight: 'calc(-140px + 100vh)', overflow: 'auto' }" :mask-closable="false" destroy-on-close :footer="null" @cancel="closeModal">
    <PolicyCn v-if="isShowCn" />
    <PolicyEn v-else />
  </a-modal>
</template>
