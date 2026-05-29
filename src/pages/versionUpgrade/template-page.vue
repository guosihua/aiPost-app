<script setup lang="ts">
import TemplateEdit from './modules/template-edit.vue'

interface Props {
  templateId?: number
  clonedTemplateId?: number
  isEdit: boolean
}
const props = withDefaults(defineProps<Props>(), {})

const router = useRouter()
function handleBack() {
  // if (router.options?.history?.state?.back) {
  //   router.back()
  // }
  // else {
  // 没有上一页，就返回主页
  router.push({ name: 'VersionUpgrade', query: { tabKey: 'template' } })
  // }
}
</script>

<template>
  <div style="padding: 16px;">
    <div style="margin-bottom: 20px;">
      <a-space align="center">
        <a-button size="small" @click="handleBack">
          < 返回
        </a-button>
        <a-typography-title :level="4" style="margin-bottom: 0;">
          {{ isEdit ? (templateId ? `编辑模板` : (clonedTemplateId ? `克隆模板` : `创建模板`)) : `模板详情` }}
        </a-typography-title>
      </a-space>
    </div>
    <TemplateEdit :is-create-form="!templateId" :template-id="templateId || clonedTemplateId" :is-edit="isEdit" @submit-success="handleBack" />
  </div>
</template>

<style lang="less" scoped>
</style>
