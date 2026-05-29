<script setup lang="ts">
import success from "../img/success.png";
import { ref, reactive, watch } from "vue";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import { sendTask } from "@/api/AiPost/index.ts";
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 响应式数据
const data = reactive({
  process: 0,
  message: "",
  loading: false,
  visibleFlag: true,
  visible: false,
});

// 添加响应式数据用于控制详情项的显示
const visibleDetailItems = ref<Record<number, number[]>>({}); // 记录每个结果的可见详情项
const animatedDetailItems = ref<Record<number, number[]>>({}); // 记录每个结果的动画详情项
const resultCompleted = ref<Record<number, boolean>>({});

// 诊断结果数据接口
interface DiagnosticResult {
  id: number;
  title: string;
  details: string[];
}

// 诊断结果数据
const diagnosticResults = ref<DiagnosticResult[]>([
  {
    id: 1,
    title: "",
    details: [],
  },
  {
    id: 2,
    title: "",
    details: [],
  },
]);

// 重置组件状态函数
const resetComponent = () => {
  // 重置主要数据
  data.process = 0;
  data.loading = false;
  data.visibleFlag = true;
  data.visible = false;

  // 重置详情项显示控制数据
  visibleDetailItems.value = {};
  animatedDetailItems.value = {};
  resultCompleted.value = {};
  const diagnosticResults = ref<DiagnosticResult[]>([
    {
      id: 1,
      title: "",
      details: [],
    },
    {
      id: 2,
      title: "",
      details: [],
    },
  ]);

  // 重置诊断结果数据到初始状态
  diagnosticResults.value = [
    {
      id: 1,
      title: t('ai.diagnostic.one.title'),
      details: [t('ai.diagnostic.one.detail')],
    },
    {
      id: 2,
      title: t('ai.diagnostic.two.title'),
      details: [
        t('ai.diagnostic.two.detail.one'),
        t('ai.diagnostic.two.detail.two'),
      ],
    },
  ];
};

// 监听流程变化
watch(
  () => messageStore.process,
  (val) => {
    data.process = Number(val);
    switch (val) {
      case 0:
        resetComponent();
        break;
    }
    if (data.process >= aiDataStore.latestConfigData?.currentStep && aiDataStore.latestHardwareData) {
      data.visible = true;
    } else {
      data.visible = false;
    }
  }
);
watch(
  () => aiDataStore.latestHardwareData,
  (val) => {
    if (val && val.message) {
      if (!data.visible) {
        data.visibleFlag = true;
        data.visible = true;
      }
    }
  },
  { deep: true }
);
watch(
  () => aiDataStore.selectCurrentStep,
  (val) => {
    let configData = aiDataStore.latestHardwareData;
    if (val) {
      if (val >= configData?.currentStep) {
        data.visible = true;
      } else {
        data.visible = false;
      }
    }
  }
);

watch(
  () => aiDataStore.latestHardwareData,
  (val) => {
    data.message = val?.message;
  }
);

const showDetailsSequentially = () => {
  // 只处理第二个诊断结果（派单结果）
  const Result = diagnosticResults.value[1]; // 索引为1的是派单结果

  // 初始化派单结果的可见项和动画项数组
  visibleDetailItems.value[Result.id] = [];
  animatedDetailItems.value[Result.id] = [];
  resultCompleted.value[Result.id] = false;

  let detailIndex = 0;

  const showNextDetail = () => {
    if (detailIndex < Result.details.length) {
      visibleDetailItems.value[Result.id].push(detailIndex);
      setTimeout(() => {
        animatedDetailItems.value[Result.id].push(detailIndex);
        detailIndex++;
        setTimeout(showNextDetail, 500); // 每500ms显示一项详情
      }, 50);
    } else {
      // 所有详情项都显示完成后，标记该结果为完成
      setTimeout(() => {
        resultCompleted.value[Result.id] = true;
      }, 500);
    }
  };

  // 开始显示派单详情项
  setTimeout(showNextDetail, 1000);
};

// 确认处理
const sure = async () => {
  data.loading = true;
 const res = await sendTask({
    sessionId: aiDataStore.latestHardwareData.sessionId,
    consoleCmd: null,
    questionNo: aiDataStore.latestHardwareData.questionNo,
    status: true,
    isCorrect: true,
    currentStep: aiDataStore.latestHardwareData.currentStep,
    uuid: aiDataStore.latestHardwareData.uuid,
  });
  console.log(666,res);
  
    let message = res.message;
    if (message) {
      const parts = message.split('<br/>');
      diagnosticResults.value[0].title = parts[0];
      diagnosticResults.value[0].details = [parts[1]];
      diagnosticResults.value[1].title = parts[2];
      diagnosticResults.value[1].details.push(parts[3]);
      diagnosticResults.value[1].details.push(parts[4]);
      data.visibleFlag = false;
      data.loading = false;
      showDetailsSequentially();
    }
};

// 取消处理
const cancel = () => {
  data.loading = false;
};

// 检查详情项是否可见
const isDetailVisible = (resultId: number, index: number) => {
  return (
    visibleDetailItems.value[resultId] &&
    visibleDetailItems.value[resultId].includes(index)
  );
};

// 检查详情项是否已应用动画
const isDetailAnimated = (resultId: number, index: number) => {
  return (
    animatedDetailItems.value[resultId] &&
    animatedDetailItems.value[resultId].includes(index)
  );
};

// 检查结果是否已完成显示
const isResultCompleted = (resultId: number) => {
  return resultCompleted.value[resultId] || false;
};
</script>

<template>
  <div class="diagnostic-system" v-if="data.visibleFlag && data.visible">
    <div class="diagnostic-system-title"></div>
    <div class="diagnostic-system-message">
      <div v-if="!data.loading" v-html="data.message"></div>
      <div v-else class="loading-container">
        <div class="antv-loading-spinner"></div>
        <span>{{ $t('ai.button.handle') }}</span>
      </div>
    </div>
    <div class="diagnostic-system-button">
      <div @click="cancel" class="cancel-button">{{ $t('ai.button.no') }}</div>
      <div @click="sure" class="confirm-button">{{$t('ai.button.ok')}}</div>
    </div>
  </div>

  <div class="diagnostic-system-two" v-if="!data.visibleFlag && data.visible">
    <div class="diagnostic-system-two-title"></div>
    <div class="diagnostic-system-two-content">
      <div
        v-for="(result, index) in diagnosticResults"
        :key="result.id"
        class="diagnostic-system-two-content-item"
      >
        <!-- <div v-if="messageStore.process == 6">
          <div v-if="index == 0">
            <div class="result-title">
              <img :src="success" alt="成功" class="success-icon" />
              {{ result.title }}
            </div>
            <div
              v-for="(detail, detailIndex) in result.details"
              :key="detailIndex"
              class="result-detail"
            >
              {{ detail }}
            </div>
          </div>
          <div v-else>
            <div class="loading-container" style="justify-content: start">
              <div class="antv-loading-spinner"></div>
              <span>派单处理中，请稍等</span>
            </div>
          </div>
        </div> -->
        <div>
          <div
            class="result-title"
            v-if="isResultCompleted(result.id) || index == 0"
          >
            <img :src="success" alt="成功" class="success-icon" />
            {{ result.title }}
          </div>
          <div v-if="index === 0">
            <div
              v-for="(detail, detailIndex) in result.details"
              :key="detailIndex"
              style="margin-left: 20px"
            >
              {{ detail }}
            </div>
          </div>
          <div v-else>
            <!-- 第二条数据（派单）使用动画显示 -->
            <div
              v-for="(detail, detailIndex) in result.details"
              :key="detailIndex"
              class="result-detail"
              v-show="isDetailVisible(result.id, detailIndex)"
              :class="{ 'fade-in': isDetailAnimated(result.id, detailIndex) }"
            >
              {{ detail }}
            </div>
            <!-- <div v-else>
              <div class="loading-container" style="justify-content: start">
                <div class="antv-loading-spinner"></div>
                <span>派单处理中，请稍等</span>
              </div>
            </div> -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;

  .antv-loading-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid transparent;
    border-top-color: #1890ff;
    border-radius: 50%;
    animation: antvLoadingSpinner 1s ease infinite;
    margin-right: 10px;
  }

  @keyframes antvLoadingSpinner {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
}

.diagnostic-system {
  width: 100%;
  height: 190px;
  background: url("../img/handleOne.png") no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;

  .diagnostic-system-title {
    width: 100%;
    height: 40px;
    background: url("../img/handleOneTitle2.png") no-repeat;
    background-size: 100% 100%;
  }

  .diagnostic-system-message {
    flex: 1;
    padding: 15px 10px;
    box-sizing: border-box;
    overflow-y: auto;
  }

  .diagnostic-system-button {
    width: 100%;
    height: 30px;
    padding: 15px 10px;
    box-sizing: border-box;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-bottom: 10px;

    div {
      cursor: pointer;
      margin-left: 10px;
      width: 48px;
      height: 30px;
      border-radius: 5px;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.3s ease;

      &:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }
    }

    .cancel-button {
      width: 70px;
      background: rgba(255, 255, 255, 0.15);
    }

    .confirm-button {
      background: #1677ff;
    }
  }
}

.diagnostic-system-two {
  width: 100%;
  height: 286px;
  background: url("../img/handleThree.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;

  .diagnostic-system-two-title {
    width: 100%;
    height: 40px;
    background: url("../img/handleOneTitle2.png") no-repeat;
    background-size: 100% 100%;
  }

  .diagnostic-system-two-content {
    flex: 1;
    overflow-y: auto;
    padding: 20px 15px;
    color: #fff;

    .diagnostic-system-two-content-item {
      margin-bottom: 30px;
      font-size: 14px;

      &:last-child {
        margin-bottom: 0;
      }

      .result-title {
        font-weight: bold;
        display: flex;
        align-items: center;
        margin-bottom: 10px;

        .success-icon {
          width: 16px;
          height: 16px;
          margin-right: 5px;
        }
      }

      .result-detail {
        margin-left: 21px;
        margin-bottom: 8px;
        line-height: 1.5;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.3s ease;

        &.fade-in {
          opacity: 1;
          transform: translateY(0);
        }

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}
</style>
