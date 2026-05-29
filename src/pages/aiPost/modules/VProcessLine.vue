<script setup lang="ts">
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import { ref, reactive, watch } from "vue";

const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 主要响应式数据
const data = reactive({
  processNumber: 0,
});

// 流程步骤接口定义
interface ProcessStep {
  id: number;
  name: any;
}

// 流程步骤数据
const processSteps = ref<ProcessStep[]>([]);

watch(
  () => aiDataStore.latestSteptNameData,
  (newStepData: any) => {
    if (newStepData) {
      const stepExists = processSteps.value.some(
        (step) => step.name === newStepData.message
      );

      // 如果步骤已存在，则不添加
      if (stepExists) {
        return;
      }
      if (newStepData?.message) {
        data.processNumber = newStepData?.currentStep;
        processSteps.value.push({
          id: newStepData?.currentStep,
          name: newStepData?.message,
        });
      } 
    }
    
  },
  { deep: true }
);

// 重置组件函数
const resetComponent = () => {
  // 重置流程步骤到初始状态
  processSteps.value = [];

  // 重置流程编号
  data.processNumber = 0;
};

// 监听流程变化
watch(
  () => messageStore.process,
  (val) => {
    aiDataStore.setCurrentStep(null);
    switch (val) {
      case 0:
        resetComponent();
        break;
    }
    nextTick(() => {
      scrollToRight();
    })
  }
);

watch(
  () => aiDataStore.latestSummaryData,
  async (val) => {
    if (val && val.message) {
      setTimeout(() => {
        data.processNumber += 1;
      }, 2000);
    }
  },
  { deep: true }
);

watch(
  () => aiDataStore.latestResultDocumentData,
  () => {
    setTimeout(() => {
      data.processNumber += 1;
    }, 2000);
  }
);

// 判断步骤是否已完成
const isStepCompleted = (index: number) => {
  return index < data.processNumber - 1;
};

// 判断是否为当前步骤
const isCurrentStep = (index: number) => {
  if (aiDataStore.selectCurrentStep !== null) {
    return processSteps.value[index]?.id === aiDataStore.selectCurrentStep;
  }
  // 否则显示最新步骤
  return index === data.processNumber - 1;
};
// 切换到某一步信息
const selectStep = (val: any) => {
  aiDataStore.setCurrentStep(val.id);
};
let timelineRef = ref()
const scrollToRight = () => {
  if (timelineRef.value) {
    timelineRef.value.scrollLeft = timelineRef.value.scrollWidth;
  }
};
</script>

<template>
  <div class="fully-custom-timeline" style="width: 100%;" ref="timelineRef">
    <div
      v-for="(item, index) in processSteps"
      :key="item.id"
      class="timeline-step"
      :class="{
        completed: isStepCompleted(index),
        current: isCurrentStep(index),
      }"
    >
      <div class="step-label" @click="selectStep(item)">{{ item.name }}</div>
      <div class="step-indicator"></div>
      <div
        v-if="index < processSteps.length - 1"
        class="step-connector"
        :class="{
          completed: isStepCompleted(index),
        }"
      ></div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.fully-custom-timeline {
  display: flex;
  // justify-content: center;
  max-width: 1000px;
  padding: 10px 0;
  box-sizing: border-box;
  overflow-x: auto;

  .timeline-step {
    display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  color: #fff;
  min-width: 300px; /* 根据内容自动调整最小宽度 */
  padding: 0 10px; /* 增加左右内边距，防止文字贴边 */
  box-sizing: border-box;

    .step-indicator {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
      border: 2px solid #1677ff;
      flex-shrink: 0;
    }

    .step-label {
      font-size: 12px;
      text-align: center;
      white-space: nowrap;
      margin-top: 5px;
      cursor: pointer;
    }

    .step-connector {
      position: absolute;
      top: 33px;
      left: 50%;
      width: calc(100% - 20px);
      height: 3px;
      background-color: #447096;
      z-index: 1;
      transform: translateX(10px);

      // 使用伪元素创建连接线，更好的控制位置
      &:before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 100%;
        background-color: #447096;
      }
    }

    // 当前步骤样式
    &.completed {
      .step-indicator {
        background-color: #1677ff;
        border: 2px solid #1677ff;

        &:after {
          content: "";
          width: 9px;
          height: 7px;
          background: url("../img/dui.png") no-repeat;
          background-size: 100% 100%;
        }
      }

      .step-connector {
        &:before {
          background-color: #1677ff;
        }
      }
    }

    // 当前进行中的步骤样式
    &.current {
      .step-label {
        font-size: 14px;
        font-weight: bold;
      }

      .step-indicator {
        border: 2px solid #1677ff;
      }
    }

    // 最后一个步骤不需要连接线
    &:last-child {
      .step-connector {
        display: none;
      }
    }
  }
}
</style>
