<script setup lang="ts">
import { useMessageStore } from "@/stores/messageStore";
import { computed } from "vue";
import AiPostMessage from "./components/AiPostMessage.vue";
// 诊断
import AiPostContent from "./components/AiPostContent.vue";
import AiPostHandle from "./components/AiPostHandle.vue";
// 开局
import AiPostContentPlan from "../planGeneration/components/AiPostContent.vue";
import AiPostHandlePlan from "../planGeneration/components/AiPostHandle.vue";

const messageStore = useMessageStore();


const component = computed(() => messageStore.component);

// 使用计算属性来确定应该显示哪些组件
const shouldShowDiagnosis = computed(() => {
  return component.value === "诊断";
});

const shouldShowPlan = computed(() => {
  return  component.value === "开局";
});
</script>

<template>
  <div class="ai-post-box">
    <AiPostMessage />
    <!-- 诊断相关组件 -->
    <template v-if="shouldShowDiagnosis">
      <AiPostContent />
      <AiPostHandle />
    </template>
    <!-- 开局相关组件 -->
    <template v-else-if="shouldShowPlan">
      <AiPostContentPlan />
      <AiPostHandlePlan />
    </template>
  </div>
</template>
<style lang="less" scoped>
.ai-post-box {
  width: 100%;
  height: 100%;
  display: flex;
  background: url("./img/bgc.png") no-repeat;
  background-size: 100% 100%;
  font-size: 16px;
  overflow-y: auto;
  & > div {
    height: 100%;
  }
  & > div:nth-child(1) {
    width: 460px;
  }
  & > div:nth-child(2) {
    flex: 1;
    margin: 0 23px;
    padding: 20px 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
  }
  & > div:nth-child(3) {
    width: 330px;
    display: flex;
    flex-direction: column;
  }
}
</style>
<style>
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 30, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg,#2563eb,#2563eb);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #2563eb, #3b82f6);
}

::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
