<script setup lang="ts">
import {
  ref,
  reactive,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from "vue";
import * as echarts from "echarts";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";

// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 响应式数据
const agentChart = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

// 用于存储定时器ID的数组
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
  data.visible = true;

  // 重置Agent项数据到初始状态
  allAgentItems.value = null;

  // 重置图表
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
};

// 数据定义
const data = reactive({
  process: 0,
  visible: true,
  openModel: "one",
});

// Agent项数据
const allAgentItems = ref<any>(null);
let processedData = ref<any>(null);

// 监听流程变化
watch(
  () => messageStore.process,
  (val) => {
    data.process = Number(val);
    curveDataInfo.value = null;
    dataInfo.value = false;
    previousCommandCount.value = 0;
    displayedItems.value = [];
    displayedTexts.value = {};
    completedItems.value = [];
    clearInterval(timer.value);
    switch (val) {
      case 0:
        resetComponent();
        break;
    }
  }
);

watch(
  () => aiDataStore.latestSummaryData,
  (val) => {
    if (val) {
      data.openModel = "three";
    }
  }
);

let curveDataInfo = ref(null);
let dataInfo = ref(false);
const handleAgentData = (val: any, mode: any, flag = false) => {
  if (!val || !val.message) return;
  processedData.value = val;

  if (mode === "stepCommand") {
    clearInterval(timer.value);
    data.openModel = "one";

    const commands = val.message.commands || [];

    // 判断是否是切换步骤的情况
    if (isSwitchingStep.value) {
      displayedItems.value = [];
      displayedTexts.value = {};
      completedItems.value = [];
      // 只渲染新增的命令项
      const currentDisplayedCount = displayedItems.value.length;
      const totalCommands = commands.length;
      // 只处理新增的命令
      for (let i = currentDisplayedCount; i < totalCommands; i++) {
        const commandItem = commands[i];
        const itemId = `command-${i}`;
        displayedItems.value.push(itemId);

        // 获取echo对象中的value值
        let echoValue = "";
        if (commandItem.echo && typeof commandItem.echo === "object") {
          // 如果echo是对象，优先获取value字段
          if (commandItem.echo.value !== undefined) {
            echoValue = commandItem.echo.value;
          } else if (typeof commandItem.echo === "string") {
            echoValue = commandItem.echo;
          } else {
            // 如果没有value字段，获取对象中所有键对应的值
            const keys = Object.keys(commandItem.echo);
            if (keys.length > 0) {
              // 将所有值连接起来，并转义HTML特殊字符
              echoValue = keys
                .map((key) => {
                  const value = commandItem.echo[key];
                  // 转义HTML特殊字符以便在v-html中正确显示
                  return String(value)
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;")
                    .replace(/'/g, "&#039;");
                })
                .join("\n");
            } else {
              // 如果没有键，使用整个对象的字符串表示（也需要转义）
              echoValue = JSON.stringify(commandItem.echo, null, 2)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
            }
          }
        } else {
          // 如果echo是字符串或其他类型
          echoValue = commandItem.echo?.toString() || "";
        }

        displayedTexts.value[itemId] = echoValue;
      }
    } else {
      // 正常逐个显示（打字机效果）
      showAgentItemsIncrementally(commands);
    }
  } else if (mode === "curveData") {
    // 确保数据存在且位置为 down
    if (val.message && val.message.curveData?.location == "down") {
      data.openModel = "one";
      curveDataInfo.value = val.message.curveData;
      if (flag) {
        dataInfo.value = true;
        setTimeout(() => {
          initChart(val.message.curveData);
        }, 10);
      }
    }
  } else if (mode === 'summary') {
    data.openModel = "three";
  }
};

const showAgentItemsIncrementally = (commands: any[]) => {
  // 如果还没有初始化显示项，则初始化
  if (displayedItems.value.length === 0) {
    displayedItems.value = [];
    completedItems.value = [];
    displayedTexts.value = {};
  }

  const currentDisplayedCount = displayedItems.value.length;
  const totalCommands = commands.length;

  if (currentDisplayedCount >= totalCommands) return; // 没有新增命令

  let commandIndex = currentDisplayedCount;

  const showNextCommand = () => {
    if (commandIndex < totalCommands) {
      const commandItem = commands[commandIndex];
      const itemId = `command-${commandIndex}`;

      // 添加新的显示项
      displayedItems.value.push(itemId);

      // 获取echo对象中的value值
      let echoValue = "";
      if (commandItem.echo && typeof commandItem.echo === "object") {
        // 如果echo是对象，优先获取value字段
        if (commandItem.echo.value !== undefined) {
          echoValue = commandItem.echo.value;
        } else if (typeof commandItem.echo === "string") {
          echoValue = commandItem.echo;
        } else {
          // 如果没有value字段，获取对象中所有键对应的值
          const keys = Object.keys(commandItem.echo);
          if (keys.length > 0) {
            // 将所有值连接起来，并转义HTML特殊字符
            echoValue = keys
              .map((key) => {
                const value = commandItem.echo[key];
                // 转义HTML特殊字符以便在v-html中正确显示
                return String(value)
                  .replace(/&/g, "&amp;")
                  .replace(/</g, "&lt;")
                  .replace(/>/g, "&gt;")
                  .replace(/"/g, "&quot;")
                  .replace(/'/g, "&#039;");
              })
              .join("\n");
          } else {
            // 如果没有键，使用整个对象的字符串表示（也需要转义）
            echoValue = JSON.stringify(commandItem.echo, null, 2)
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
          }
        }
      } else {
        // 如果echo是字符串或其他类型
        echoValue = commandItem.echo?.toString() || "";
      }

      // 使用打字机效果显示当前命令的结果
      showTextByLines(itemId, echoValue, 50);

      commandIndex++;

      // 当前命令显示完成后，显示下一个命令
      const checkCompletion = setInterval(() => {
        if (completedItems.value.includes(itemId)) {
          clearInterval(checkCompletion);
          // 稍微延迟后显示下一个命令
          setTimeout(showNextCommand, 300);
        }
      }, 100);
    }
  };

  // 开始显示下一个命令
  showNextCommand();
};

// 计算属性获取最新的 stepCommand 数据
const latestStepCommand = computed(() => {
  const stepCommands = aiDataStore.allData.filter(
    (item) => item.answerType === "stepCommand"
  );
  return stepCommands.length > 0 ? stepCommands[stepCommands.length - 1] : null;
});

// 监听计算属性
let previousCommandCount = ref(0);
watch(
  () => latestStepCommand.value,
  (val) => {
    if (val) {
      dataInfo.value = false;
      const commands = val.message?.commands || [];
      const currentCount = commands.length;
      if (currentCount > previousCommandCount.value) {
        handleAgentData(val, "stepCommand");
        previousCommandCount.value = currentCount;
      }
    }
  },
  { deep: true }
);

watch(
  () => aiDataStore.latestCurveDataData,
  (val) => {
    dataInfo.value = false;
    handleAgentData(val, "curveData");
  },
  { deep: true }
);
const isSwitchingStep = ref(false);
watch(
  () => aiDataStore.selectCurrentStep,
  () => {
    curveDataInfo.value = null;
    isSwitchingStep.value = true;
    dataInfo.value = false;
    let currentMsg = aiDataStore.getCurrentData(["curveData", "stepCommand","summary"]);
    if (currentMsg.length > 0) {
      currentMsg.forEach((item) => {
        handleAgentData(item, item.answerType, true);
      });
    }
    nextTick(() => {
      isSwitchingStep.value = false;
    });
  }
);

// 添加用于跟踪显示项的响应式数据
const displayedItems = ref<string[]>([]);
const completedItems = ref<string[]>([]);
let displayedTexts = ref<any>({});
let timer = ref<any>(null);
// 控制文本逐行显示的函数
const showTextByLines = (
  itemId: string,
  fullText: string,
  delay: number = 100
) => {
  const lines = fullText.split("\n");
  let currentLineIndex = 0;

  displayedTexts.value[itemId] = "";

  timer.value = setInterval(() => {
    if (currentLineIndex < lines.length) {
      const currentContent = displayedTexts.value[itemId];
      const newLine = lines[currentLineIndex];

      // 添加新行（处理第一行不需要换行符的情况）
      if (currentLineIndex === 0) {
        displayedTexts.value[itemId] = newLine;
      } else {
        displayedTexts.value[itemId] = currentContent + "\n" + newLine;
      }

      currentLineIndex++;
      scrollToBottom();
    } else {
      clearInterval(timer.value);
      // 标记该项目显示完成
      completedItems.value.push(itemId);
      if (curveDataInfo.value) {
        dataInfo.value = true;
        nextTick(() => {
          initChart(curveDataInfo.value);
        });
      }
    }
  }, delay);

  return timer.value;
};

// 初始化图表
const initChart = (data: any) => {
  if (agentChart.value) {
    chartInstance = echarts.init(agentChart.value);

    // 动态生成系列数据
    const seriesData = [];
    const colors = [
      "#38cf67",
      "#7466f1",
      "#1890ff",
      "#f5222d",
      "#faad14",
      "#13c2c2",
    ]; // 预定义颜色列表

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
      });
    }

    const option = {
      tooltip: {
        trigger: "axis",
        position: function (
          point: any,
          params: any,
          dom: any,
          rect: any,
          size: any
        ) {
          return [point[0], point[1] - 20];
        },
        textStyle: {
          fontSize: 12,
        },
      },
      legend: {
        show: false, // 如果有系列名称则显示图例
        textStyle: {
          color: "#fff",
        },
        top: "top",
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
        left: "1%",
        right: "3.5%",
        top: "5%", // 如果有图例，调整顶部间距
        bottom: "5%",
        containLabel: true,
      },
    };

    chartInstance.setOption(option);
    // 根据窗口大小进行缩放
    window.addEventListener("resize", () => {
      if (chartInstance) {
        chartInstance.resize();
      }
    });
  }
};

// 添加响应式引用用于获取消息容器
const agentMessageRef = ref<HTMLDivElement | null>(null);
// 滚动到容器底部
const scrollToBottom = () => {
  nextTick(() => {
    if (agentMessageRef.value) {
      agentMessageRef.value.scrollTop = agentMessageRef.value.scrollHeight;
    }
  });
};

onBeforeUnmount(() => {
  // 清除所有定时器
  clearAllTimeouts();

  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
</script>

<template>
  <div class="ai-agent" v-if="data.process > 0 && data.openModel == 'one'">
    <div class="agent-title"></div>
    <div class="agent-message" ref="agentMessageRef">
      <div
        v-for="itemId in displayedItems"
        :key="itemId"
        v-show="displayedItems.includes(itemId)"
        class="agent-item hui fade-in"
      >
        <div
          v-if="displayedTexts[itemId]"
          v-html="displayedTexts[itemId]"
        ></div>
        <div v-else></div>
      </div>
      <div v-if="dataInfo" ref="agentChart" id="agentLine"></div>
    </div>
  </div>

  <!-- <div class="ai-agent-four" v-if="data.process > 0 && data.openModel == 'two'">
    <div class="agent-title"></div>
    <div ref="agentChart" id="agentLine"></div>
  </div> -->

  <div
    class="ai-agent-seven"
    v-if="data.process > 0 && data.openModel == 'three'"
  >
    <div class="agent-seven-title"></div>
    <div class="agent-seven-message" v-if="data.visible">
      <div class="agent-seven-message-box">
        <div>{{ $t('ai.agent.ok') }}</div>
        <!-- <div>查看</div> -->
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.ai-agent {
  width: 100%;
  height: 230px;
  background: url("../img/three.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;

  .agent-title {
    width: 100%;
    height: 40px;
    background: url("../img/threeTitle2.png") no-repeat;
    background-size: 100% 100%;
  }

  .agent-message {
    width: 1040px;
    height: 168px;
    border-radius: 10px;
    background: #10294a;
    padding: 16px 13px;
    box-sizing: border-box;
    color: #fff;
    margin-top: 10px;
    overflow-y: auto;
    font-family: "Courier New", Courier, monospace; // 使用等宽字体

    .agent-item {
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.3s ease;
      margin-bottom: 5px;
      white-space: pre-wrap; // 保留空白符和换行符

      &.fade-in {
        opacity: 1;
        transform: translateY(0);
      }
    }
  }
}

.ai-agent-seven {
  width: 100%;
  height: 230px;
  background: url("../img/three.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;

  .agent-seven-title {
    width: 100%;
    height: 40px;
    background: url("../img/threeTitle2.png") no-repeat;
    background-size: 100% 100%;
  }

  .agent-seven-message {
    padding: 15px 20px;
    box-sizing: border-box;
    width: 100%;

    .agent-seven-message-box {
      width: 100%;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #fff;
      background: rgba(0, 0, 0, 0.26);
      border-radius: 10px;
      padding: 0 20px;

      & > div:nth-child(2) {
        width: 48px;
        height: 30px;
        border-radius: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        background: #1677ff;
        cursor: pointer;
      }
    }
  }
}

.ai-agent-four {
  width: 100%;
  height: 230px;
  background: url("../img/three.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;

  .agent-title {
    width: 100%;
    height: 40px;
    background: url("../img/threeFourTitle.png") no-repeat;
    background-size: 100% 100%;
  }
}

#agentLine {
  width: 100%;
  height: 171px;
  border-radius: 10px;
  background: #081f3b;
  margin-top: 10px;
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
