<script lang="ts" setup>
import { previewFrontendApi } from '@/api/versionUpgrade'

const props = defineProps<Props>()

const emits = defineEmits<{
  (e: 'submit-success'): void
}>()

interface Props {
}

const { title, visible, openModal, closeModal } = useAdminModal()

function handleCancel() {
  closeModal()
}

const loading = ref(false)
const dataSource = ref([])
defineExpose({
  open(record?: object, previewApi = previewFrontendApi) {
    openModal()

    loading.value = true
    previewApi(record).then((res) => {
      dataSource.value = res.data || []
    }).finally(() => {
      loading.value = false
    })
    title.value = '升级期间对设备操作预览'
  },
})
</script>

<template>
  <a-modal
    :title="title"
    :visible="visible"
    :mask-closable="false"
    :body-style="{ maxHeight: 'calc(100vh - 160px)', overflowY: 'auto' }"
    destroy-on-close
    centered
    :width="800"
    :footer="false"
    @cancel="handleCancel"
  >
    <a-spin :spinning="loading">
      <a-typography>
        <template v-for="item in dataSource" :key="item.stageOrder">
          <a-typography-title :level="5" style="margin-bottom: 0px;font-size: 15px;">
            步骤{{ item.stageOrder }}：{{ item.stageName }}
          </a-typography-title>
          <a-typography-paragraph>
            <pre style="margin-top: 5px; font-size: 14px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';">{{ item.stageInfo }}</pre>
          </a-typography-paragraph>
        </template>
      </a-typography>
    </a-spin>
  </a-modal>
</template>
