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
  process: 0,
  visible:true,
  list:[
    {id:1,value:'2025-11-01 00:01:02  操作人：x813  操作内容：加载变更详情'}
  ]
});

// Props定义
const props = defineProps({
  processNumber: {
    type: Number,
    default: 0,
  },
  process: {
    type: Number,
    default: 0,
  }
});

watch(() => props.process, (val) => { 
  if (val == 1) {
    setTimeout(() => {
      data.process = val;
    }, 18500);
  }
});

watch(() => messageStore.msg, (val) => { 
  if (val == '变更增加') {
    data.list.unshift({id:2,value:'2025-11-01 00:02:13  操作人：x211  操作内容：授权成功'});
  } else if (val == '变更增加2') {
    data.list.unshift({id:3,value:'2025-11-01 00:04:22  操作人：x813  操作内容：执行变更步骤1'});
  }else if (val == '变更验证2') {
    data.list.unshift({id:4,value:'2025-11-01 00:04:22  操作人：x813  操作内容：执行变更步骤6'});
  }else if (val == '变更操作5') {
    data.list.unshift({id:4,value:'2025-11-01 00:04:22  操作人：x813  操作内容：执行变更步骤7'});
    setTimeout(() => {
    data.list.unshift({id:4,value:'2025-11-01 00:04:22  操作人：x813  变更完成'});
      messageStore.setProcessItem(5)
    }, 500);
  }
});


</script>

<template>
  <div class="ai-agent"  v-if="data.process>0">
    <div class="agent-title">
      <div>查看全部</div>
    </div>
    <div class="agent-message">
      <div v-for="item in data.list" :key="item.id">
        {{ item.value }}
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
  color: #fff;
  
  .agent-title {
    width: 100%;
    height: 40px;
    background: url("../img/threeTitle.png") no-repeat;
    background-size: 100% 100%;
    position: relative;
    div {
      position: absolute;
      top: 10px;
      right:20px;
      color: #1677FF;
      cursor: pointer;
      font-size: 14px;
    }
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
    div {
      width: 100%;
      height: 50px;
      display: flex;
      align-items: center;
      padding: 0 10px;
      border-radius: 10px;
      box-sizing: border-box;
      background: rgba(0, 0, 0, 0.26);
      margin-bottom: 10px;
    }
  }
}
</style>