<template>
  <div v-if="isVisible" class="window-container" :class="{ minimized: isMinimized }">
    <div class="window-title-bar">
      <span class="title">{{ title }}</span>
      <div class="window-controls">
        <a-button 
          type="text" 
          @click="toggleMinimize"
          class="control-btn"
        >
          <template #icon>
            <MinusOutlined />
          </template>
        </a-button>
        <a-button 
          type="text" 
          @click="closeWindow"
          class="control-btn"
        >
          <template #icon>
            <CloseOutlined />
          </template>
        </a-button>
      </div>
    </div>
    <div v-show="!isMinimized" class="window-content">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Button } from 'ant-design-vue';
import { MinusOutlined, CloseOutlined } from '@ant-design/icons-vue';

const props = defineProps({
  title: {
    type: String,
    default: 'Window Title'
  }
});

const emit = defineEmits(['close']);

const isMinimized = ref(false);
const isVisible = ref(true);

const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value;
};

const closeWindow = () => {
  isVisible.value = false;
  emit('close');
};
</script>

<style type="less" scoped>
.window-container {
  position: fixed;
  top: 90px;
  left: 20px;
  right: 20px;
  bottom: 20px;
  background: #FFFFFF;
  border-radius: 5px 5px 0px 0px;
  transition: all 0.3s ease;
}

.window-container.minimized {
  display: none;
  /* width: 250px;
  height: 36px;
  top: auto;
  bottom: 10px;
  left: 10px;
  cursor: pointer; */
}

.window-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  border-radius: 5px 5px 0px 0px;
  box-sizing: border-box;
  border-width: 0px 0px 1px 0px;
  border-style: solid;
  border-color: rgba(0, 0, 0, 0.1);
  user-select: none;
}

.title {
  font-size: 14px;
  font-weight: bold;
}

.window-controls {
  display: flex;
  gap: 4px;
}

.control-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: #e5e5e5;
  border-radius: 3px;
}

.window-content {
  padding: 16px;
  min-height: 200px;
}
</style>