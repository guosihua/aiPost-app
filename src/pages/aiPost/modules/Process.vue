<script setup lang="ts">
import {
  ref,
  reactive,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import * as echarts from "echarts";
import VProcessLine from "../modules/VProcessLine.vue";
import ProcessOne from "../img/processOne.png";
import error from "../img/error.png";
import { message } from "ant-design-vue";
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


import { mavonEditor } from "mavon-editor";
import "mavon-editor/dist/css/index.css";

// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();
const processLineChart = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

// 主要响应式数据
const data = reactive({
  processPic: ProcessOne,
  sixMessage: "",
  process: 0,
  openModel: "one",
});

const activeTimeouts = ref<number[]>([]);

// 创建一个包装函数来管理定时器
const managedTimeout = (callback: Function, delay: number) => {
  const timeoutId = setTimeout(() => {
    callback();
    // 从活动定时器列表中移除已完成的定时器
    const index = activeTimeouts.value.indexOf(timeoutId as unknown as number);
    if (index > -1) {
      activeTimeouts.value.splice(index, 1);
    }
  }, delay) as unknown as number;

  activeTimeouts.value.push(timeoutId);
  return timeoutId;
};

// 创建清除所有定时器的函数
const clearAllTimeouts = () => {
  activeTimeouts.value.forEach((id) => clearTimeout(id));
  activeTimeouts.value = [];
};

// 创建重置整个组件的函数
const resetComponent = () => {
  // 清除所有定时器
  clearAllTimeouts();

  // 重置主要数据
  data.process = 0;
  data.processPic = ProcessOne;
  data.sixMessage = "";

  // 重置图表
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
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
    data.openModel = "one";
    displayedSummaryTexts.value = {};
    let obj = {
      message: t('ai.message.analysis'),
      dataType: "stepContent",
    };
    handleProcessData(obj, "stepContent");
  }
);

const handleProcessData = (val: any, dataType: any) => {
  if (!val || !val.message) return;

  if (dataType === "stepContent") {
    // 处理步骤内容数据
    if (data.openModel != "two") {
      data.openModel = "one";
    }
    summaryItems.value = val.message;

    nextTick(() => {
      displayedSummaryItems.value = ["summary-content"];
      displayedSummaryTexts.value = {};
      // 使用 val.message 而不是 summaryItems.value
      showSummaryTextByLines(val.message, 300);
    });
  } else if (dataType === "curveData") {
    // 处理曲线数据（仅当位置为 up 时）
    if (val.message && val.message.curveData?.location == "up") {
      data.openModel = "two";
      setTimeout(() => {
        initChart(val.message.curveData);
      }, 10);
    }
  }
};

watch(
  () => aiDataStore.latestStepContentData,
  (val) => handleProcessData(val, "stepContent"),
  { deep: true }
);

watch(
  () => aiDataStore.latestCurveDataData,
  (val) => handleProcessData(val, "curveData"),
  { deep: true }
);
const isSwitchingStep = ref(false);
watch(
  () => aiDataStore.selectCurrentStep,
  () => {
    data.openModel = "one";
    displayedSummaryTexts.value["summary-content"] = "";
    isSwitchingStep.value = true; // 标记为切换步骤
    let currentMsg = aiDataStore.getCurrentData(["curveData", "stepContent"]);
    if (currentMsg.length > 0) {
      currentMsg.forEach((item) => {
        handleProcessData(item, item.answerType);
      });
    } 
    // else {
    //   let obj = {
    //     message: "暂无数据",
    //     dataType: "stepContent",
    //   };
    //   handleProcessData(obj, "stepContent");
    // }
    nextTick(() => {
      isSwitchingStep.value = false;
    });
  }
);

const displayedSummaryItems = ref<string[]>([]);
let displayedSummaryTexts = ref<any>({});
let summaryInterval: any = null;

const showSummaryTextByLines = (fullText: string, delay: number = 300) => {
  // 清除之前的定时器
  if (summaryInterval) {
    clearInterval(summaryInterval);
    summaryInterval = null;
  }

  // 如果是切换步骤，直接显示全部内容
  if (isSwitchingStep.value) {
    displayedSummaryItems.value = ["summary-content"];
    displayedSummaryTexts.value["summary-content"] = fullText
      .replace(/<br\s*\/?>/gi, "\r\n")
      .replace(/<\/?span[^>]*>/gi, "");
    return;
  }

  const lines = fullText.split("<br/>");
  let currentLineIndex = 0;

  // 确保元素已显示
  if (!displayedSummaryItems.value.includes("summary-content")) {
    displayedSummaryItems.value = ["summary-content"];
  }

  // 初始化为空内容
  displayedSummaryTexts.value["summary-content"] = "";

  summaryInterval = setInterval(() => {
    if (currentLineIndex < lines.length) {
      const currentContent =
        displayedSummaryTexts.value["summary-content"] || "";
      const newLine = lines[currentLineIndex];

      // 逐行添加内容
      if (currentLineIndex === 0) {
        displayedSummaryTexts.value["summary-content"] = newLine;
      } else {
        displayedSummaryTexts.value["summary-content"] =
          currentContent + "<br />" + newLine;
      }

      displayedSummaryTexts.value["summary-content"] =
        displayedSummaryTexts.value["summary-content"]
          .replace(/<br\s*\/?>/gi, "\r\n")
          .replace(/<\/span>/gi, "");

      currentLineIndex++;
      scrollToBottom();
    } else {
      clearInterval(summaryInterval);
      summaryInterval = null;
    }
  }, delay);
};

// 总结项数据
const summaryItems = ref<any>(null);

// 初始化图表
const initChart = (data: any) => {
  if (processLineChart.value) {
    chartInstance = echarts.init(processLineChart.value);

    // 动态生成系列数据
    const seriesData = [];
    const colors = ['#00ff00', '#1890ff', '#f5222d', '#faad14', '#13c2c2', '#7466f1']; // 预定义颜色列表
    
    // 遍历所有系列数据
    for (let i = 0; i < data.series.length; i++) {
      seriesData.push({
        name: data.seriesNames ? data.seriesNames[i] : `系列${i + 1}`, // 如果有系列名称则使用，否则使用默认名称
        data: data.series[i],
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: {
          width: 3,
          color: colors[i % colors.length], // 循环使用颜色
        },
        itemStyle: {
          color: colors[i % colors.length],
        },
        areaStyle: i === 0 ? { // 只有第一条线保留面积图效果
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: "rgba(0, 255, 0, 0.3)",
              },
              {
                offset: 1,
                color: "rgba(0, 255, 0, 0)",
              },
            ],
          },
        } : undefined,
      });
    }

    const option = {
      tooltip: {
        trigger: "axis",
      },
      legend: {
        show: data.seriesNames ? true : false, // 如果有系列名称则显示图例
        textStyle: {
          color: "#fff"
        },
        top: "top"
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: data.xAxis,
        axisLine: {
          lineStyle: {
            color: "#788594",
          },
        },
        axisLabel: {
          color: "#788594",
        },
      },
      yAxis: {
        type: "value",
        axisLine: {
          lineStyle: {
            color: "#788594",
          },
        },
        axisLabel: {
          color: "#788594",
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: "#21364f",
            type: "solid",
          },
        },
      },
      series: seriesData,
      grid: {
        left: "0%",
        right: "3.5%",
        top: data.seriesNames ? "20%" : "10%", // 如果有图例，调整顶部间距
        bottom: "5%",
        containLabel: true,
      },
    };
    chartInstance.setOption(option);
  }
};

// 图表重绘处理
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize();
  }
};

// 生命周期钩子
onMounted(() => {
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  clearAllTimeouts();

  // 清理逐行显示的定时器
  if (summaryInterval) {
    clearInterval(summaryInterval);
    summaryInterval = null;
  }
  window.removeEventListener("resize", handleResize);
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});

// 添加响应式引用用于获取消息容器
const MessageRef = ref<HTMLDivElement | null>(null);
// 滚动到容器底部
const scrollToBottom = () => {
  nextTick(() => {
    if (MessageRef.value) {
      MessageRef.value.scrollTop = MessageRef.value.scrollHeight;
    }
  });
};
onBeforeUnmount(() => {
  clearAllTimeouts();

  window.removeEventListener("resize", handleResize);
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
const customizedAttrs = computed(() => {
  // 默认属性
  const defaultAttrs = {
    subfield: false, // 单栏(编辑预览分屏)
    boxShadow: false, // 关闭边框阴影
  };
  return {
    ...defaultAttrs,
    toolbarsFlag: false,
    defaultOpen: "preview",
    code: true,
    html: true,
    codeStyle: "github",
    ishljs: true,
    // xssOptions: false,
    fontSize: "12px",
  };
});
</script>

<template>
  <div class="process" v-show="data.process > 0">
    <div class="process-title"></div>
    <VProcessLine />
    <div
      class="process-message"
      v-if="data.openModel == 'one'"
      ref="MessageRef"
    >
      <div
        v-show="displayedSummaryItems.includes('summary-content')"
        class="summary-item hui fade-in"
      >
        <mavon-editor
          v-model="displayedSummaryTexts['summary-content']"
          v-bind="customizedAttrs"
          class="smart-mavon-editor"
        />
        <!-- <div
          v-if="displayedSummaryTexts['summary-content']"
          v-html="displayedSummaryTexts['summary-content']"
        ></div> -->
        <!-- <div v-else></div> -->
      </div>
    </div>

    <!-- 阶段2: 显示图表 -->
    <div class="process-line" v-if="data.openModel == 'two'">
      <div class="process-line-box">
        <div style="color: rgba(255, 255, 255, 0.7)">
          <div v-html="displayedSummaryTexts['summary-content']"></div>
        </div>
        <!-- <div style="font-weight: bold; font-size: 36px; color: #dc5d5d">
          33.8<span style="font-size: 16px">%</span>
        </div> -->
      </div>
      <div class="process-line-item">
        <div>{{ $t('ai.process.two') }}</div>
        <div ref="processLineChart" id="processLine"></div>
      </div>
    </div>

    <!-- 阶段3: 显示故障信息 -->
    <div class="process-three" v-if="false">
      <div class="process-left"></div>
      <div class="process-right"></div>
    </div>
  </div>
</template>

<style lang="less" scoped>
/deep/ .v-note-wrapper {
  background: transparent;
  border: none;
  width: 100%;
  height: 100%;
  min-height: auto;
  color: #fff;
  font-size: 16px !important;
  .v-show-content {
    background: transparent;
    padding: 0 !important;
    background-color: #10294a !important;
  }
}
.process {
  width: 100%;
  height: 349px;
  margin: 10px 0;
  background: url("../img/two.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;

  .process-title {
    width: 100%;
    height: 40px;
    background: url("../img/twoTitle2.png") no-repeat;
    background-size: 100% 100%;
  }

  img {
    width: 979px;
    height: 42px;
    margin: 10px 0;
  }

  .process-text {
    opacity: 0;
    transform: translateY(10px);
    transition: all 0.3s ease;
    color: #fff;

    &:first-child {
      margin-top: 0;
    }

    &:nth-child(2) {
      margin-top: 10px;
    }

    &.fade-in {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .process-message {
    width: 1040px;
    height: 230px;
    border-radius: 10px;
    background: #10294a;
    padding: 9px 13px;
    box-sizing: border-box;
    color: #fff;
    overflow-y: auto;

    .fade-in {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .process-line {
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;

    .process-line-box {
      width: 250px;
      height: 230px;
      border-radius: 10px;
      background: linear-gradient(
        180deg,
        rgba(220, 93, 93, 0.3) 0%,
        rgba(220, 93, 93, 0) 100%
      );
      padding: 24px 13px;
      box-sizing: border-box;
      margin-right: 20px;
    }

    .process-line-item {
      width: 771px;
      height: 230px;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px;
      box-sizing: border-box;
      color: #fff;
      font-weight: bold;
      display: flex;
      flex-direction: column;

      #processLine {
        flex: 1;
      }
    }
  }

  .process-three {
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;
    overflow-y: auto;

    .process-left,
    .process-right {
      width: 515px;
      height: 230px;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px 13px;
      box-sizing: border-box;
      margin-right: 10px;
    }

    .process-right {
      margin-right: 0;
    }
  }

  .process-four {
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;

    .process-four-box {
      width: 100%;
      height: 100%;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px 13px;
      box-sizing: border-box;
      overflow-y: auto;
    }
  }

  .process-seven {
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;

    .process-seven-box {
      width: 100%;
      height: 100%;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px 13px;
      box-sizing: border-box;
      color: #fff;
      overflow-y: auto;

      .summary-item {
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.3s ease;
        margin-bottom: 10px;

        &.fade-in {
          opacity: 1;
          transform: translateY(0);
        }

        &.highlight {
          .summary-content {
            color: #fa4646;
            font-weight: 700;
          }
        }

        &.with-title {
          margin-bottom: 10px;
        }

        .summary-title {
          font-weight: 700;
          margin-bottom: 5px;
        }

        .summary-content {
          line-height: 1.5;
        }

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }

  .process-five,
  .process-Six {
    width: 100%;
    height: 230px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;

    .process-five-box {
      width: 100%;
      height: 100%;
      border-radius: 10px;
      background: #081f3b;
      padding: 5px 13px;

      .error-item {
        color: #fff;
        line-height: 16px;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.3s ease;

        &.fade-in {
          opacity: 1;
          transform: translateY(0);
        }

        .error-title {
          color: #fa4646;
          display: flex;
          align-items: center;

          img {
            margin-right: 5px;
          }
        }

        .error-content {
          margin-left: 20px;
          margin-bottom: 5px;
        }

        .error-solve {
          margin-left: 20px;
          span {
            color: #ffe646;
          }
        }

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}

.hui {
  display: flex;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.3s ease;
  margin-bottom: 5px;
  line-height: 16px;

  &.fade-in {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
