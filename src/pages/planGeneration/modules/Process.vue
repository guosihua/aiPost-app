<script setup lang="ts">
import { useMessageStore } from "@/stores/messageStore";
import VProcessLine from "../modules/VProcessLine.vue";
import * as echarts from "echarts";
import ProcessOne from "../img/processOne.png";
import ProcessTwo from "../img/processTwo.png";
import ProcessThree from "../img/processThree.png";
import ProcessFour from "../img/processFour.png";
import ProcessFive from "../img/processFive.png";
import ProcessSix from "../img/processSix.png";
import ProcessSeven from "../img/processSeven.png";
import error from "../img/error.png";
import { ref, reactive, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { set } from "lodash";

// 状态管理
const messageStore = useMessageStore();
const processLineChart = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

// 响应式数据
const visibleProcessItems = ref<number[]>([]);
const animatedProcessItems = ref<number[]>([]);
const visibleProcessItems1 = ref<number[]>([]);
const animatedProcessItems1 = ref<number[]>([]);

// 流程数据定义
interface ProcessItem {
  id: number;
  type: 'text' | 'list';
  content?: string;
  one?: string;
  two?: string;
  three?: string;
}

interface ErrorItem {
  id: number;
  name: string;
  one: string;
  two: string;
  three: string;
  four: string;
}

// 数据列表
const allProcessItems = ref<ProcessItem[]>([
  { id: -2, type: "text", content: "流量路径确认成功！" },
  {
    id: -1,
    type: "text",
    content: "经检测，10.2.8.12访问172.16.35.24会经过如下节点:",
  },
  {
    id: 1,
    type: "list",
    one: "宿舍OLT1：",
    two: "HZB7-R5-STU-ROOM-OLT1",
    three: "10.0.1.2",
  },
  {
    id: 2,
    type: "list",
    one: "无线核心交换机：",
    two: "HZB7-R6-STU-WLAN-CORE",
    three: "10.0.1.101",
  },
  {
    id: 3,
    type: "list",
    one: "有线核心交换机：",
    two: "HZB7-R7-STU-ETH-CORE1",
    three: "10.0.1.156",
  },
  {
    id: 4,
    type: "list",
    one: "有线汇聚交换机：",
    two: "HZB7-R7-STU-ETH-AGG1",
    three: "10.0.1.203",
  },
  {
    id: 5,
    type: "list",
    one: "校务服务器：",
    two: "R4300 G3",
    three: "10.0.1.232",
  },
]);

const allProcessItems1 = ref<ProcessItem[]>([
  {
    id: -1,
    type: "text",
    content: "故障节点信息：",
  },
  {
    id: 1,
    type: "list",
    one: "设备IP：",
    two: "10.0.1.156",
  },
  {
    id: 2,
    type: "list",
    one: "设备名称：",
    two: "HZB7-R7-STU-ETH-CORE1",
  },
  {
    id: 3,
    type: "list",
    one: "设备类型：",
    two: "交换机",
  },
  {
    id: 4,
    type: "list",
    one: "设备型号：",
    two: "S10506X",
  },
  {
    id: 5,
    type: "list",
    one: "软件版本：",
    two: "Version 7.1.064 Release 7758P07",
  },
]);

const errorItems = ref<ErrorItem[]>([
  {
    id: 1,
    name: "拥塞丢包",
    one: "丢包节点：10.0.1.156",
    two: "丢包接口：XGE1/2/0/25",
    three: "丢包方向：出方向",
    four: "接口XG1/2/0/25出方向放行了所有vlan，建议仅放行业务需要的vlan 10、20以减少出方向广播报文，已生成修改命令；",
  },
  {
    id: 2,
    name: "硬盘故障",
    one: "故障节点：10.0.1.232",
    two: "主机型号：R4300 G3",
    three: "槽位号：CtrlIndex(2)",
    four: "通过联动硬件智能诊断系统完成了硬件报修；",
  },
]);

// 主要响应式数据
const data = reactive({
  processNumber: 0,
  processPic: ProcessOne,
  sixMessage: '',
});

// Props定义
const props = defineProps({
  processNumber: {
    type: Number,
    default: 0,
  },
});

// 流程图片映射
const processImages = {
  5: ProcessTwo,
  7: ProcessThree,
  8: ProcessFour,
  10: ProcessFive,
  12: ProcessSix,
  13: ProcessSeven
};

// 监听流程变化
watch(
  () => props.processNumber,
  (newFlag, oldFlag) => {
    data.processNumber = newFlag;
    
    // 更新流程图片
    if (processImages[newFlag as keyof typeof processImages]) {
      data.processPic = processImages[newFlag as keyof typeof processImages];
    }
    
    // 处理不同阶段的逻辑
    switch (newFlag) {
      case 4:
        showProcessItemsSequentially();
        break;
      case 6:
        setTimeout(() => { 
          initChart();
        }, 500);
        break;
      case 7:
        visibleProcessItems.value=[]
        setTimeout(() => {
         // 因为多加了个状态所以导致延迟器 
          updateProcessItemsForStage7();
        }, 6000);
        break;
      case 9:
        updateProcessItemsForStage9();
        break;
      case 10:
        visibleProcessItems.value=[]
        break;
      case 11:
        visibleProcessItems.value=[{id: 1}]
        setTimeout(() => {
          showErrorItemsSequentially();
        }, 500);
        break;
      case 12:
        handleStage12();
        break;
        case 13:
          setTimeout(() => {
            showSummaryItemsSequentially()
          }, 1000);
    }
  }
);

// 添加响应式数据用于控制总结项的显示
const visibleSummaryItems = ref<number[]>([]);
const animatedSummaryItems = ref<number[]>([]);

// 总结项数据结构
interface SummaryItem {
  id: number;
  title?: string;
  content: string;
  indent?: boolean;
  isHighlight?: boolean;
}

// 总结项数据
const summaryItems = ref<SummaryItem[]>([
  { id: 1, content: "本次故障处置情况总结如下：" },
  { id: 2, title: "【问题根因】", content: "" },
  { id: 3, content: "节点10.0.1.156接口XGE1/2/0/25出方向存在大量广播报文，接口出方向带宽利用率达99%，导致拥塞丢包", indent: true, isHighlight: true },
  { id: 4, title: "【解决方案】", content: "" },
  { id: 5, content: "接口XG1/2/0/25出方向放行了所有vlan，建议仅放行业务需要的vlan 10、20以减少出方向广播报文，已生成修改命令；", indent: true },
  { id: 6, content: "system-view", indent: true },
  { id: 7, content: "interface Ten-GigabitEthernet 1/2/0/25", indent: true },
  { id: 8, content: "undo port trunk permit vlan 1 to 9", indent: true },
  { id: 9, content: "undo port trunk permit vlan 11 to 19", indent: true },
  { id: 10, content: "undo port trunk permit vlan 21 to 4094", indent: true },
]);

// 显示总结项动画
const showSummaryItemsSequentially = () => {
  visibleSummaryItems.value = [];
  animatedSummaryItems.value = [];
  
  let index = 0;
  
  const showNextItem = () => {
    if (index < summaryItems.value.length) {
      visibleSummaryItems.value.push(summaryItems.value[index].id);
      setTimeout(() => {
        animatedSummaryItems.value.push(summaryItems.value[index].id);
        index++;
        // 滚动到最新消息
        scrollToBottom();
        setTimeout(showNextItem, 500); // 每300ms显示一项
      }, 50);
    }
  };
  
  showNextItem();
};

// 检查总结项是否可见
const isSummaryItemVisible = (id: number) => {
  return visibleSummaryItems.value.includes(id);
};

// 检查总结项是否已应用动画
const isSummaryItemAnimated = (id: number) => {
  return animatedSummaryItems.value.includes(id);
};

// 阶段4: 显示流程项
const showProcessItemsSequentially = () => {
  resetProcessItems();
  showItemsSequentially(allProcessItems.value, visibleProcessItems, animatedProcessItems, () => {
    messageStore.setProcessItem(2);
    setTimeout(() => {
      messageStore.setProcess(5);
    }, 1500);
  });
};

// 阶段7: 更新流程项
const updateProcessItemsForStage7 = () => {
  allProcessItems.value = [
    {
      id: -1,
      type: "text",
      content: "流量统计结束，检测到节点10.0.1.156存在异常丢包：",
    },
    {
      id: 1,
      type: "list",
      content: "· 丢包接口：XGE1/2/0/25",
    },
    {
      id: 2,
      type: "list",
      content: "· 丢包方向：出方向",
    },
  ];
  
  resetProcessItems();
  
  setTimeout(() => {
    showProcessItemsSequentiallyThree();
  }, 500);
};

// 阶段9: 更新流程项
const updateProcessItemsForStage9 = () => {
  allProcessItems.value = [
    {
      id: -1,
      type: "text",
      content:
        "节点10.0.1.156分析结束，检测到接口XGE1/2/0/25出方向存在大量广播报文，接口出方向占用率99%：",
    },
    {
      id: 1,
      type: "list",
      content: "Ten-GigabitEthernet1/2/0/25",
    },
    {
      id: 2,
      type: "list",
      content: "......",
    },
    {
      id: 3,
      type: "list",
      content:
        "Last 5 seconds output: 21561236 packets/sec 1242907469 bytes/sec 99%",
    },
    {
      id: 4,
      type: "list",
      content: "Output (total): 13609064 packets, 3032380157 bytes",
    },
    {
      id: 5,
      type: "list",
      content:
        "2370986 unicasts, 8789030 broadcasts, 2449048 multicasts, 0 pauses",
    },
    {
      id: 6,
      type: "text",
      content:
        "联动全天猴沿途设备分析结束，检测到服务器10.0.1.232存在硬盘故障：",
    },
    
    {
      id: 7,
      type: "text",
      content:
        "主机型号：R4300 G3",
    },
    {
      id: 8,
      type: "text",
      content:
        "槽位号：CtrlIndex(2)",
    },
  ];
  
  showProcessItemsSequentiallyFour();
};

// 阶段12处理
const handleStage12 = () => {
  setTimeout(() => {
    data.sixMessage = '流量探测丢包率恢复至0%，故障解除！';
    messageStore.setProcessItem(7);
    setTimeout(() => {
      messageStore.setProcess(13); 
    }, 1000);
  }, 2000);
};

// 重置流程项
const resetProcessItems = () => {
  visibleProcessItems.value = [];
  animatedProcessItems.value = [];
};

// 通用顺序显示函数
const showItemsSequentially = (
  items: ProcessItem[],
  visibleRef: typeof visibleProcessItems,
  animatedRef: typeof animatedProcessItems,
  onComplete: () => void
) => {
  let index = 0;

  const showNextItem = () => {
    if (index < items.length) {
      visibleRef.value.push(items[index].id);
      setTimeout(() => {
        animatedRef.value.push(items[index].id);
        index++;
        scrollToBottom();
        setTimeout(showNextItem, 500);
      }, 50);
    } else {
      setTimeout(onComplete, 500);
    }
  };

  showNextItem();
};

// 阶段7左侧显示
const showProcessItemsSequentiallyThree = () => {
  resetProcessItems();
  showItemsSequentially(allProcessItems.value, visibleProcessItems, animatedProcessItems, () => {
    setTimeout(() => {
      showProcessItemsSequentiallyThreeRight();
    }, 500);
  });
};

// 阶段7右侧显示
const showProcessItemsSequentiallyThreeRight = () => {
  visibleProcessItems1.value = [];
  animatedProcessItems1.value = [];
  showItemsSequentially(allProcessItems1.value, visibleProcessItems1, animatedProcessItems1, () => {
    messageStore.setProcessItem(4);
    setTimeout(() => {
      messageStore.setProcess(8);
    }, 1000);
  });
};

// 阶段9显示
const showProcessItemsSequentiallyFour = () => {
  resetProcessItems();
  showItemsSequentially(allProcessItems.value, visibleProcessItems, animatedProcessItems, () => {
    messageStore.setProcessItem(5);
    setTimeout(() => {
      messageStore.setProcess(10);
    }, 1000);
  });
};

// 初始化图表
const initChart = () => {
  if (processLineChart.value && !chartInstance) {
    chartInstance = echarts.init(processLineChart.value);

    const option = {
      tooltip: {
        trigger: "axis",
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: [
          "10:50:15",
          "10:50:25",
          "10:50:35",
          "10:50:45",
          "10:50:55",
          "10:51:05",
          "10:50:15",
        ],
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
      series: [
        {
          data: [50, 40, 50, 70, 90, 60, 40, 42],
          type: "line",
          smooth: true,
          symbol: "none",
          lineStyle: {
            width: 3,
            color: "#00ff00",
          },
          itemStyle: {
            color: "#00ff00",
          },
          areaStyle: {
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
          },
        },
      ],
      grid: {
        left: "0%",
        right: "3.5%",
        top: "10%",
        bottom: "5%",
        containLabel: true,
      },
    };

    chartInstance.setOption(option);
    setTimeout(() => {
      messageStore.setProcessItem(3);
    }, 1000);
    setTimeout(() => {
      messageStore.setProcess(7);
    }, 2000);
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
  window.removeEventListener("resize", handleResize);
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
// 添加响应式数据用于控制错误项的显示
const visibleErrorItems = ref<number[]>([]);
const animatedErrorItems = ref<number[]>([]);

// 显示错误项动画
const showErrorItemsSequentially = () => {
  visibleErrorItems.value = [];
  animatedErrorItems.value = [];
  
  let index = 0;
  
  const showNextItem = () => {
    if (index < errorItems.value.length) {
      visibleErrorItems.value.push(errorItems.value[index].id);
      setTimeout(() => {
        animatedErrorItems.value.push(errorItems.value[index].id);
        index++;
        setTimeout(showNextItem, 300); // 每300ms显示一项
      }, 50);
    }
  };
  
  showNextItem();
};

// 检查错误项是否可见
const isErrorItemVisible = (id: number) => {
  return visibleErrorItems.value.includes(id);
};

// 检查错误项是否已应用动画
const isErrorItemAnimated = (id: number) => {
  return animatedErrorItems.value.includes(id);
};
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
</script>

<template>
  <div class="process" v-if="data.processNumber > 1">
    <div class="process-title"></div>
    <VProcessLine />
    
    <!-- 阶段2-4: 显示流程信息 -->
    <div
      class="process-message"
      v-if="
        data.processNumber > 1 &&
        data.processNumber < 5 &&
        visibleProcessItems.length > 0
      "
    >
      <template v-for="item in allProcessItems" :key="item.id">
        <div
          v-if="item.type === 'text'"
          class="process-text"
          v-show="visibleProcessItems.includes(item.id)"
          :class="{ 'fade-in': animatedProcessItems.includes(item.id) }"
        >
          {{ item.content }}
        </div>

        <div
          v-else-if="item.type === 'list'"
          class="hui"
          v-show="visibleProcessItems.includes(item.id)"
          :class="{ 'fade-in': animatedProcessItems.includes(item.id) }"
        >
          <div>{{ item.one }}</div>
          <div>{{ item.two }}</div>
          <div>{{ item.three }}</div>
        </div>
      </template>
    </div>
    
    <!-- 阶段6: 显示图表 -->
    <div
      class="process-line"
      v-if="data.processNumber > 5 && data.processNumber < 7"
    >
      <div class="process-line-box">
        <div style="color: rgba(255, 255, 255, 0.7)">
          已在宿舍OLT1设备上启动到校务服务器的流量探测，最近1分钟平均丢包率为
        </div>
        <div style="font-weight: bold; font-size: 36px; color: #dc5d5d">
          33.8<span style="font-size: 16px">%</span>
        </div>
      </div>
      <div class="process-line-item">
        <div>业务探测丢包率监控</div>
        <div ref="processLineChart" id="processLine"></div>
      </div>
    </div>
    
    <!-- 阶段7: 显示故障信息 -->
    <div
      class="process-three"
      v-if="
        data.processNumber >= 7 &&
        data.processNumber < 8 &&
        visibleProcessItems.length > 0
      "
    >
      <div class="process-left">
        <template v-for="item in allProcessItems" :key="item.id">
          <div
            :class="[
              item.type === 'text' ? 'process-text' : 'hui',
              { 'fade-in': animatedProcessItems.includes(item.id) },
            ]"
            v-show="visibleProcessItems.includes(item.id)"
            :style="
              item.type === 'list'
                ? { color: '#DC5D5D' }
                : { marginBottom: '15px' }
            "
          >
            {{ item.content }}
          </div>
        </template>
      </div>
      <div class="process-right" v-if="visibleProcessItems1.length > 0">
        <template v-for="item in allProcessItems1" :key="item.id">
          <div
            v-if="item.type === 'text'"
            class="process-text"
            v-show="visibleProcessItems1.includes(item.id)"
            :class="{ 'fade-in': animatedProcessItems1.includes(item.id) }"
            :style="{ marginBottom: '15px' }"
          >
            {{ item.content }}
          </div>
          <div
            v-else-if="item.type === 'list'"
            class="hui"
            v-show="visibleProcessItems1.includes(item.id)"
            :class="{ 'fade-in': animatedProcessItems1.includes(item.id) }"
          >
            <div>{{ item.one }}</div>
            <div>{{ item.two }}</div>
          </div>
        </template>
      </div>
    </div>
    
    <!-- 阶段9: 深度分析 -->
    <div
      class="process-four"
      v-if="
        data.processNumber >= 9 &&
        visibleProcessItems.length > 0 &&
        data.processNumber < 11
      "
    >
      <div class="process-four-box" ref="MessageRef">
        <template v-for="item in allProcessItems" :key="item.id">
          <div
            :class="[
              item.type === 'text' ? 'process-text' : 'hui',
              { 'fade-in': animatedProcessItems.includes(item.id) },
            ]"
            v-show="visibleProcessItems.includes(item.id)"
            :style="{
              ...(item.type === 'list'
                ? { color: '#DC5D5D' }
                : { marginBottom: '15px' }),
              ...(item.id === 6 ? { marginTop: '15px' } : {}),
              ...(item.id===7|| item.id==8?{color:'#DC5D5D'}:{})
            }"
          >
            {{ item.content }}
          </div>
        </template>
      </div>
    </div>
    
    <!-- 阶段11: 错误项 -->
    <div class="process-five" v-if="data.processNumber >= 11 && data.processNumber < 12">
    <div class="process-five-box">
      <div 
        class="error-item" 
        v-for="item in errorItems" 
        :key="item.id"
        v-show="isErrorItemVisible(item.id)"
        :class="{ 'fade-in': isErrorItemAnimated(item.id) }"
      >
        <div class="error-title">
          <img :src="error" alt="" style="width: 16px; height: 16px" />
          {{ item.name }}
        </div>
        <div class="error-content">
          <div>{{ item.one }}</div>
          <div>{{ item.two }}</div>
          <div>{{ item.three }}</div>
        </div>
        <div class="error-solve">
          <span>处理建议：</span>
          {{ item.four }}
        </div>
      </div>
    </div>
  </div>
    
    <!-- 阶段12: 消息显示 -->
    <div class="process-Six" v-if="data.processNumber >= 12 && data.processNumber < 13"> 
      <div class="process-five-box" style="color: #fff;" v-if="data.sixMessage">
        {{ data.sixMessage }}
      </div>
    </div>
    
    <!-- 阶段13: 总结 -->
    <div class="process-seven" v-if="data.processNumber >= 13">
    <div class="process-seven-box" ref="MessageRef">
      <div 
        v-for="item in summaryItems" 
        :key="item.id"
        class="summary-item"
        v-show="isSummaryItemVisible(item.id)"
        :class="{ 
          'fade-in': isSummaryItemAnimated(item.id),
          'highlight': item.isHighlight,
          'with-title': item.title
        }"
      >
        <div v-if="item.title" class="summary-title">{{ item.title }}</div>
        <div 
          class="summary-content" 
          :style="{ 
            'margin-left': item.indent ? '10px' : '0',
            'color': item.isHighlight ? '#FA4646' : 'inherit',
            'font-weight': item.isHighlight ? '700' : 'inherit'
          }"
        >
          {{ item.content }}
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<style lang="less" scoped>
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
    background: url("../img/twoTitle.png") no-repeat;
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
    
    .hui {
      & > div:nth-child(1) {
        width: 130px;
      }
      & > div:nth-child(2) {
        width: 230px;
      }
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
          color: #FA4646;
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
          color: #FFE646;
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
  color: #788594;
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