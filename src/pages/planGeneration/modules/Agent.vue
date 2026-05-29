<script setup lang="ts">
import * as echarts from "echarts";
import { useMessageStore } from "@/stores/messageStore";
import { ref, reactive, watch, nextTick, onMounted, onBeforeUnmount } from "vue";

// 状态管理
const messageStore = useMessageStore();

// 响应式数据
const visibleAgentItems = ref<number[]>([]);
const animatedAgentItems = ref<number[]>([]);
const agentChart = ref<HTMLDivElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

// Agent项接口定义
interface AgentItem {
  id: number;
  type: 'list';
  content: string;
}

// 数据定义
const data = reactive({
  processNumber: 0,
  visible:true,
});

// Props定义
const props = defineProps({
  processNumber: {
    type: Number,
    default: 0,
  },
});

// Agent项数据
const allAgentItems = ref<AgentItem[]>([
  {
    id: 1,
    type: "list",
    content: "<HZB7-R5-STU-ROOM-OLT1> tracert 172.16.35.24",
  },
  {
    id: 2,
    type: "list",
    content:
      "traceroute to 172.16.35.24 (172.16.35.24), 30 hops max, 40 byte packets",
  },
  {
    id: 3,
    type: "list",
    content: "1 10.0.1.2 (10.0.1.2)  2.345 ms1.987 ms  2.012 ms",
  },
  {
    id: 4,
    type: "list",
    content: "2 10.0.1.101 (10.0.1.101)  1.234 ms  0.987 ms  1.056 ms",
  },
  {
    id: 5,
    type: "list",
    content: "3 10.0.1.156 (10.0.1.156)  5.678 ms  4.321 ms  5.123 ms",
  },
  {
    id: 6,
    type: "list",
    content: "4 10.0.1.203 (10.0.1.203)  12.345 ms  11.987 ms  12.012 ms",
  },
  {
    id: 7,
    type: "list",
    content: "5 10.0.1.232 (10.0.1.232)  8.361 ms  10.672 ms  9.832 ms",
  },
]);

// 阶段数据映射
const stageDataMap: Record<number, AgentItem[]> = {
  3: [
    {
      id: 1,
      type: "list",
      content: "<HZB7-R5-STU-ROOM-OLT1> tracert 172.16.35.24",
    },
    {
      id: 2,
      type: "list",
      content:
        "traceroute to 172.16.35.24 (172.16.35.24), 30 hops max, 40 byte packets",
    },
    {
      id: 3,
      type: "list",
      content: "1 10.0.1.101 (10.0.1.101) 1.234 ms 0.987 ms 1.056 ms",
    },
    {
      id: 4,
      type: "list",
      content: "2 10.0.1.156 (10.0.1.156) 5.678 ms 4.321 ms 5.123 ms",
    },
  ],
  5: [
    {
      id: 1,
      type: "list",
      content: "<HZB7-R5-STU-ROOM-OLT1> ping -c 100 172.16.35.24",
    },
    {
      id: 2,
      type: "list",
      content:
        "Ping 172.16.35.24 (172.16.35.24): 56 data bytes, press CTRL_C to break",
    },
    {
      id: 3,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=0 ttl=255 time=0.418 ms",
    },
    {
      id: 4,
      type: "list",
      content: "Request time out",
    },
    {
      id: 5,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=2 ttl=255 time=37.500 ms",
    },
    {
      id: 6,
      type: "list",
      content: "Request time out",
    },
    {
      id: 7,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=4 ttl=255 time=0.732 ms",
    },
    {
      id: 8,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=5 ttl=255 time=28.900 ms",
    },
    {
      id: 9,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=6 ttl=255 time=0.329 ms",
    },
    {
      id: 10,
      type: "list",
      content: "Request time out",
    },
    {
      id: 11,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=8 ttl=255 time=44.200 ms",
    },
    {
      id: 12,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=9 ttl=255 time=0.677 ms",
    },
    {
      id: 13,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=10 ttl=255 time=0.551 ms",
    },
    {
      id: 14,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=11 ttl=255 time=21.700 ms",
    },
    {
      id: 15,
      type: "list",
      content: "Request time out",
    },
    {
      id: 16,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=13 ttl=255 time=0.887 ms",
    },
    {
      id: 17,
      type: "list",
      content: "Request time out",
    },
    {
      id: 18,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=15 ttl=255 time=0.764 ms",
    },
    {
      id: 19,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=16 ttl=255 time=33.300 ms",
    },
    {
      id: 20,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=17 ttl=255 time=0.691 ms",
    },
    {
      id: 21,
      type: "list",
      content: "Request time out",
    },
    {
      id: 22,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=19 ttl=255 time=0.505 ms",
    },
    {
      id: 23,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=20 ttl=255 time=26.400 ms",
    },
    {
      id: 24,
      type: "list",
      content: "Request time out",
    },
    {
      id: 25,
      type: "list",
      content: "Request time out",
    },
    {
      id: 26,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=23 ttl=255 time=49.800 ms",
    },
    {
      id: 27,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=24 ttl=255 time=0.634 ms",
    },
    {
      id: 28,
      type: "list",
      content: "Request time out",
    },
    {
      id: 29,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=26 ttl=255 time=0.357 ms",
    },
    {
      id: 30,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=27 ttl=255 time=42.100 ms",
    },
    {
      id: 31,
      type: "list",
      content: "Request time out",
    },
    {
      id: 32,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=29 ttl=255 time=0.598 ms",
    },
    {
      id: 33,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=30 ttl=255 time=0.476 ms",
    },
    {
      id: 34,
      type: "list",
      content: "Request time out",
    },
    {
      id: 35,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=32 ttl=255 time=31.600 ms",
    },
    {
      id: 36,
      type: "list",
      content: "Request time out",
    },
    {
      id: 37,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=34 ttl=255 time=0.723 ms",
    },
    {
      id: 38,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=35 ttl=255 time=0.395 ms",
    },
    {
      id: 39,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=36 ttl=255 time=25.300 ms",
    },
    {
      id: 40,
      type: "list",
      content: "Request time out",
    },
    {
      id: 41,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=38 ttl=255 time=0.661 ms",
    },
    {
      id: 42,
      type: "list",
      content: "Request time out",
    },
    {
      id: 43,
      type: "list",
      content: "Request time out",
    },
    {
      id: 44,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=41 ttl=255 time=38.400 ms",
    },
    {
      id: 45,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=42 ttl=255 time=0.579 ms",
    },
    {
      id: 46,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=43 ttl=255 time=0.812 ms",
    },
    {
      id: 47,
      type: "list",
      content: "Request time out",
    },
    {
      id: 48,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=45 ttl=255 time=47.200 ms",
    },
    {
      id: 49,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=46 ttl=255 time=0.348 ms",
    },
    {
      id: 50,
      type: "list",
      content: "Request time out",
    },
    {
      id: 51,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=48 ttl=255 time=0.437 ms",
    },
    {
      id: 52,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=49 ttl=255 time=29.700 ms",
    },
    {
      id: 53,
      type: "list",
      content: "Request time out",
    },
    {
      id: 54,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=51 ttl=255 time=0.713 ms",
    },
    {
      id: 55,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=52 ttl=255 time=0.526 ms",
    },
    {
      id: 56,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=53 ttl=255 time=36.800 ms",
    },
    {
      id: 57,
      type: "list",
      content: "Request time out",
    },
    {
      id: 58,
      type: "list",
      content: "Request time out",
    },
    {
      id: 59,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=56 ttl=255 time=0.382 ms",
    },
    {
      id: 60,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=57 ttl=255 time=43.500 ms",
    },
    {
      id: 61,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=58 ttl=255 time=0.654 ms",
    },
    {
      id: 62,
      type: "list",
      content: "Request time out",
    },
    {
      id: 63,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=60 ttl=255 time=0.701 ms",
    },
    {
      id: 64,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=61 ttl=255 time=22.900 ms",
    },
    {
      id: 65,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=62 ttl=255 time=0.597 ms",
    },
    {
      id: 66,
      type: "list",
      content: "Request time out",
    },
    {
      id: 67,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=64 ttl=255 time=39.100 ms",
    },
    {
      id: 68,
      type: "list",
      content: "Request time out",
    },
    {
      id: 69,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=66 ttl=255 time=0.411 ms",
    },
    {
      id: 70,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=67 ttl=255 time=0.733 ms",
    },
    {
      id: 71,
      type: "list",
      content: "Request time out",
    },
    {
      id: 72,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=69 ttl=255 time=27.400 ms",
    },
    {
      id: 73,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=70 ttl=255 time=0.548 ms",
    },
    {
      id: 74,
      type: "list",
      content: "Request time out",
    },
    {
      id: 75,
      type: "list",
      content: "Request time out",
    },
    {
      id: 76,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=73 ttl=255 time=45.600 ms",
    },
    {
      id: 77,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=74 ttl=255 time=0.369 ms",
    },
    {
      id: 78,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=75 ttl=255 time=0.685 ms",
    },
    {
      id: 79,
      type: "list",
      content: "Request time out",
    },
    {
      id: 80,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=77 ttl=255 time=32.700 ms",
    },
    {
      id: 81,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=78 ttl=255 time=0.492 ms",
    },
    {
      id: 82,
      type: "list",
      content: "Request time out",
    },
    {
      id: 83,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=80 ttl=255 time=0.763 ms",
    },
    {
      id: 84,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=81 ttl=255 time=24.800 ms",
    },
    {
      id: 85,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=82 ttl=255 time=0.621 ms",
    },
    {
      id: 86,
      type: "list",
      content: "Request time out",
    },
    {
      id: 87,
      type: "list",
      content: "Request time out",
    },
    {
      id: 88,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=85 ttl=255 time=40.300 ms",
    },
    {
      id: 89,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=86 ttl=255 time=0.404 ms",
    },
    {
      id: 90,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=87 ttl=255 time=0.578 ms",
    },
    {
      id: 91,
      type: "list",
      content: "Request time out",
    },
    {
      id: 92,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=89 ttl=255 time=48.100 ms",
    },
    {
      id: 93,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=90 ttl=255 time=0.335 ms",
    },
    {
      id: 94,
      type: "list",
      content: "Request time out",
    },
    {
      id: 95,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=92 ttl=255 time=0.719 ms",
    },
    {
      id: 96,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=93 ttl=255 time=30.500 ms",
    },
    {
      id: 97,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=94 ttl=255 time=0.466 ms",
    },
    {
      id: 98,
      type: "list",
      content: "Request time out",
    },
    {
      id: 99,
      type: "list",
      content: "Request time out",
    },
    {
      id: 100,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=97 ttl=255 time=41.900 ms",
    },
    {
      id: 101,
      type: "list",
      content: "56 bytes from 172.16.35.24: icmp_seq=98 ttl=255 time=0.627 ms",
    },
    {
      id: 102,
      type: "list",
      content: "Request time out",
    },
    {
      id: 103,
      type: "list",
      content: " ",
    },
    {
      id: 103,
      type: "list",
      content: " ",
    },
    {
      id: 103,
      type: "list",
      content: " ",
    },
    {
      id: 104,
      type: "list",
      content: "--- Ping statistics for 172.16.35.24 ---",
    },
    {
      id: 105,
      type: "list",
      content: "100 packet(s) transmitted, 66 packet(s) received, 34.0% packet loss",
    },
    {
      id: 106,
      type: "list",
      content: "round-trip min/avg/max/std-dev = 0.335/15.700/49.800/14.300 ms",
    },
  ],
  10: [
    {id:1,type:"list",content:"<HZB7-R7-STU-ETH-CORE1>display qos policy interface"},
    {id:2,type:"list",content:"Interface: Ten-GigabitEthernet1/2/0/25"},
    {id:3,type:"list",content:"Direction: Outbound"},
    {id:4,type:"list",content:"Policy:  lt"},
    {id:5,type:"list",content:"Operator: AND"},
    {id:6,type:"list",content:"Rule(s) :"},
    {id:7,type:"list",content:"If-match acl 3998"},
    {id:8,type:"list",content:"Behavior:  lt"},
    {id:9,type:"list",content:"Accounting enable:"},
    {id:10,type:"list",content:"50 (Packets)"},
  ],
  // 7:[
  //   {id:1,type:"list",content:"<HZB7-R7-STU-ETH-CORE1>display qos policy interface"},
  //   {id:2,type:"list",content:"Interface: Ten-GigabitEthernet1/2/0/25"},
  //   {id:3,type:"list",content:"Direction: Outbound"},
  //   {id:4,type:"list",content:"Policy:  lt"},
  //   {id:5,type:"list",content:"Operator: AND"},
  //   {id:6,type:"list",content:"Rule(s) :"},
  //   {id:7,type:"list",content:"If-match acl 3998"},
  //   {id:8,type:"list",content:"Behavior:  lt"},
  //   {id:9,type:"list",content:"Accounting enable:"},
  //   {id:10,type:"list",content:"50 (Packets)"},

  // ]
  7:[
    {id:1,type:"list",content:"<HZB7-R7-STU-ETH-CORE1>display qos policy interface"},
    {id:2,type:"list",content:"Interface: Ten-GigabitEthernet1/2/0/25"},
    {id:3,type:"list",content:"Direction: Outbound"},
    {id:4,type:"list",content:"Policy:  lt"},
    {id:5,type:"list",content:"Classifier:  lt"},
    {id:6,type:"list",content:"Operator: AND"},
    {id:7,type:"list",content:"Rule(s) :"},
    {id:8,type:"list",content:"If-match acl 3998"},
    {id:9,type:"list",content:"Behavior:  lt"},
    {id:10,type:"list",content:"Accounting enable:"},
    {id:11,type:"list",content:"66 (Packets)"},
  ]
};

// 监听流程变化
watch(
  () => props.processNumber,
  (newFlag) => {
    if (newFlag != 13) {
      data.processNumber = newFlag;
      data.visible = true
    } else {
      data.visible = false
    }
    // 根据阶段执行相应操作
    switch(newFlag) {
      case 2:
        handleStage2();
        break;
      case 3:
        handleStage3();
        break;
      case 5:
        handleStage5();
        break;
      case 7:
        handleStage7();
        break;
      case 8:
        handleStage8();
        break;
      case 10:
        handleStage10();
        break;
      case 12:
        setTimeout(() => {
          handleStage12();
        }, 1000);
        break;
      case 13:
        setTimeout(() => {
          data.visible = true
          data.processNumber = newFlag;
        }, 5000);
        break;
    }
  }
);

// 阶段处理函数
const handleStage2 = () => {
  setTimeout(() => {
    messageStore.setProcess(3);
  }, 500);
};

const handleStage3 = () => {
  showAgentItemsSequentially(true);
};

const handleStage5 = () => {
  updateAgentItems(5);
  showAgentItemsSequentially(false);
};
const handleStage7= () => {
  updateAgentItems(7);
  showAgentItemsSequentially(false,false);
};

const handleStage8 = () => {
  resetAgentItems();
  nextTick(() => {
    initChart(true);
  });
};

const handleStage10 = () => {
  updateAgentItems(10);
};

const handleStage12 = () => {
  nextTick(() => {
    initChart(false);
  });
};

// 更新Agent项数据
const updateAgentItems = (stage: number) => {
  if (stageDataMap[stage]) {
    allAgentItems.value = [...stageDataMap[stage]];
  }
};

// 重置Agent项
const resetAgentItems = () => {
  visibleAgentItems.value = [];
  animatedAgentItems.value = [];
};

// 顺序显示Agent项
const showAgentItemsSequentially = (isTraceroute: boolean, flag = true) => {
  resetAgentItems();
  let index = 0;

  const showNextItem = () => {
    if (index < allAgentItems.value.length) {
      visibleAgentItems.value.push(allAgentItems.value[index].id);
      setTimeout(() => {
        animatedAgentItems.value.push(allAgentItems.value[index].id);
        index++;
        // 滚动到最新消息
        scrollToBottom();
        setTimeout(showNextItem, 500);
      }, 50);
    } else {
      if (flag) {
        setTimeout(() => {
          if (isTraceroute) {
            messageStore.setProcess(4);
          } else {
            messageStore.setProcess(6);
          }
        }, 500);
      }
    }
  };

  showNextItem();
};

// 初始化图表
const initChart = (isFirstChart: boolean) => {
  // 数据配置
  const dataConfig = isFirstChart 
    ? {
        greenData: [90, 80, 99, 99, 83, 84, 99, 84, 85, 82, 80, 99, 91],
        purpleData: [0, 60, 40, 0, 68, 20, 0, 30, 10, 80, 40, 20, 70]
      }
    : {
        greenData: [70, 80, 76, 62, 85, 58, 43, 23, 70, 43, 80, 70, 66],
        purpleData: [23, 20, 60, 30, 76, 63, 43, 23, 66, 10, 22, 64, 60]
      };

  if (agentChart.value ) {
    chartInstance = echarts.init(agentChart.value);

    const option = {
      tooltip: {
        trigger: "axis",
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: [
          "10:50:15",
          "10:50:20",
          "10:50:25",
          "10:50:30",
          "10:50:35",
          "10:51:40",
          "10:50:45",
          "10:50:50",
          "10:50:55",
          "10:51:00",
          "10:51:05",
          "10:51:10",
          "10:51:15",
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
          name: "绿色折线",
          data: dataConfig.greenData,
          type: "line",
          smooth: true,
          symbol: "none",
          lineStyle: {
            width: 3,
            color: "#38cf67", // 绿色
          },
          itemStyle: {
            color: "#38cf67",
          },
        },
        {
          name: "紫色折线",
          data: dataConfig.purpleData,
          type: "line",
          smooth: true,
          symbol: "none",
          lineStyle: {
            width: 3,
            color: "#7466f1", // 紫色
          },
          itemStyle: {
            color: "#7466f1",
          },
        },
      ],
      grid: {
        left: "1%",
        right: "3.5%",
        top: "10%",
        bottom: "5%",
        containLabel: true,
      },
    };

    chartInstance.setOption(option);
    
    // 第一个图表完成后进入下一阶段
    if (isFirstChart) {
      setTimeout(() => {
        messageStore.setProcess(9);
      }, 2000);
    }
  }
};

// 窗口大小调整处理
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
</script>

<template>
  <div class="ai-agent" v-if="data.processNumber > 2 && data.processNumber < 8">
    <div class="agent-title"></div>
    <div class="agent-message" ref="agentMessageRef">
      <div
        v-for="item in allAgentItems"
        :key="item.id"
        class="agent-item hui"
        v-show="visibleAgentItems.includes(item.id)"
        :class="{ 'fade-in': animatedAgentItems.includes(item.id) }"
      >
        <div>{{ item.content }}</div>
      </div>
    </div>
  </div>
  
  <div class="ai-agent-four" v-else-if="(data.processNumber >= 8 && data.processNumber < 10) || (data.processNumber >= 12 && data.processNumber < 13)"> 
    <div class="agent-title"></div>
    <div ref="agentChart" id="agentLine"></div>
  </div>
  
  <div class="ai-agent" v-else-if="data.processNumber >= 10 && data.processNumber < 12">
    <div class="agent-title"></div>
    <div class="agent-message">
      <div
        v-for="item in allAgentItems"
        :key="item.id"
        class="hui"
        style="opacity: 1"
      >
        <div>{{ item.content }}</div>
      </div>
    </div>
  </div>
  
  <div class="ai-agent-seven" v-else-if="data.processNumber >= 13">
    <div class="agent-seven-title"></div>
    <div class="agent-seven-message" v-if="data.visible">
      <div class="agent-seven-message-box">
        <div>故障处置完成，已自动生成故障处置报告！</div>
        <div>查看</div>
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
    background: url("../img/threeTitle.png") no-repeat;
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

    .agent-item {
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.3s ease;
      margin-bottom: 5px;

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
    background: url("../img/threeTitle.png") no-repeat;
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
        background: #1677FF;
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
  
  #agentLine {
    width: 1040px;
    height: 171px;
    border-radius: 10px;
    background: #081f3b;
    margin-top: 10px;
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