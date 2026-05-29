<template>
  <a-modal
    v-model:visible="visible"
    title="提示"
    :width="400"
    @cancel="handleCancel"
    wrapClassName="checkItemModal"
  >
    <div v-if="modalType === 'validConnect'" style="text-align: center;">
      <div style="font-size: 24px;font-weight: 600;">请确认</div>
      <div style="font-size: 14px;">是否验证所有设备？共{{ deviceTotal }}台</div>
    </div>
    <div v-if="modalType === 'closeTask'">
      即将关闭当前任务。任务关闭后，只能查看，无法再执行操作。
    </div>
    <template #footer>
        <a-button type="primary" danger @click="sureSubmit" :loading="submitLoading">确定</a-button>
        <a-button  @click="handleCancel">取消</a-button>
      </template>
  </a-modal>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ToolOutlined } from '@ant-design/icons-vue'
const emit = defineEmits([
  'sureSubmit'
]);
const visible = ref(false);
// 模拟数据
const handleCancel = () => {
  visible.value = false;
};
const submitLoading = ref(false)
const sureSubmit = ()=> {
  submitLoading.value = true;
  emit('sureSubmit', modalType.value)
}
const modalType = ref('')
const deviceTotal = ref(0)
defineExpose({
  open: (type, deviceNum = 0) => {
    modalType.value = type;
    deviceTotal.value = deviceNum;
    visible.value = true;
  },
  close: () => {
    submitLoading.value = false;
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
  max-height: calc(100vh - 150px);
}

.table-container {
  flex: 1;
  overflow: hidden;
}

.pagination-container {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  background: #fff;
  margin: 0 auto;
}

/* 确保表格内容居中 */
:deep(.ant-table-thead > tr > th) {
  text-align: center;
}

:deep(.ant-table-tbody > tr > td) {
  text-align: center;
}

/* 表头统计数字样式 */
:deep(.ant-table-thead > tr > th .stat-number) {
  font-weight: bold;
  color: #1890ff;
}
</style>
<style>
  .checkItemModal .ant-modal-content .ant-modal-footer {
    text-align: center !important;
  }
</style>