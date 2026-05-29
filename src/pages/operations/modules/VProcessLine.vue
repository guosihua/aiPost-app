我来帮你修改 `VProcessLine.vue` 组件，为当前步骤的文字添加加粗和增大字号的效果：

```vue
<script setup lang="ts">
import { useMessageStore } from "@/stores/messageStore";
const messageStore = useMessageStore();
// 主要响应式数据
const data = reactive({
  processNumber: 1,
});
// 流程步骤接口定义
interface ProcessStep {
  id: number;
  name: string;
}

// 流程步骤数据
const processSteps = ref<ProcessStep[]>([
  {
    id: 1,
    name: "变更方案加载",
  },
]);
// 监听流程变化
watch(
  () => messageStore.process,
  (newFlag) => {
    data.processNumber = newFlag;
    setTimeout(() => {
      switch (newFlag) {
        case 2:
          processSteps.value.push({
            id: 2,
            name: "授权审批",
          });
          break;
        case 3:
          processSteps.value.push({
            id: 3,
            name: "变更步骤执行",
          });
          break;
        case 4:
          processSteps.value.push({
            id: 4,
            name: "变更结果验证",
          });
          break;
      }
    }, 1000);
  }
);

// 判断步骤是否已完成
const isStepCompleted = (index: number) => {
  return index < data.processNumber-1;
};

// 判断是否为当前步骤
const isCurrentStep = (index: number) => {
  return index === data.processNumber - 1;
};
</script>

<template>
  <div class="fully-custom-timeline">
    <div
      v-for="(item, index) in processSteps"
      :key="item.id"
      class="timeline-step"
      :class="{
        completed: isStepCompleted(index),
        current: isCurrentStep(index),
      }"
    >
      <div class="step-label">{{ item.name }}</div>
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
  width: 100%;
  padding: 10px 0;
  box-sizing: border-box;

  .timeline-step {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    position: relative;
    color: #fff;

    .step-indicator {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
      border: 2px solid #1677ff;
    }

    .step-label {
      font-size: 12px;
      text-align: center;
      white-space: nowrap;
      margin-top: 5px;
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
        content: '';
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
