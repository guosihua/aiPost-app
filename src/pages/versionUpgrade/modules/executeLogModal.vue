<template>
  <a-modal
    v-model:visible="visible"
    title="查看执行日志"
    :width="800"
    :bodyStyle="{ 
      display: 'flex', 
      flexDirection: 'column',
      height: '100%',
      minHeight: '300px',
      maxHeight: 'calc(100vh - 150px)',
    }"
    :style="{ top: '20px' }"
    @cancel="handleCancel"
    wrapClassName="checkItemModal"
  >
    <div class="modal-content">
      <pre>{{ commandContent }}</pre>
    </div>
    <template #footer>
        <a-button key="back" @click="handleCancel">关闭</a-button>
      </template>
  </a-modal>
</template>

<script setup>
import { ref, computed } from 'vue';
import { executeLogResult, getDeviceResult } from '@/api/versionUpgrade/index.ts'
import { useRoute, useRouter } from "vue-router";
const route = useRoute();
const router = useRouter();
const visible = ref(false);
const handleCancel = () => {
  visible.value = false;
};

const commandContent = ref('')
defineExpose({
  open: (apiParam, modalType) => {
    visible.value = true;
    if(modalType === 'all') {
      let { deviceId, taskId } = apiParam;
      executeLogResult(deviceId, taskId).then(res=> {
        if(res.code === 0) {
            Object.keys(res?.data || {}).sort((a, b)=> a-b).forEach(item=> {
              commandContent.value += res?.data[item]
            })
          console.log(commandContent.value)
        } else {
          commandContent.value = ''
        }
      })
    } else {
      console.log(apiParam)
      let { deviceId, taskId, stageNameEn } = apiParam;
      getDeviceResult(deviceId,stageNameEn, taskId).then(res=> {
        if(res.code === 0) {
            commandContent.value = res?.data?.cmdResults || ''
        } else {
          commandContent.value = ''
        }
      })
    }
  },
  close: () => {
    visible.value = false;
  }
});
</script>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 300px;
  overflow: auto;
  background: #F6F5FA;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

</style>
<style>
  .checkItemModal .ant-modal-content .ant-modal-footer {
    text-align: center !important;
  }
</style>