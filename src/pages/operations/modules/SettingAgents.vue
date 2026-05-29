<script setup lang="ts">
import { ref, reactive, watch } from "vue";
import { useMessageStore } from "@/stores/messageStore";
import handleUp from '../img/handleUp.png'

// 状态管理
const messageStore = useMessageStore();

// Props定义
const props = defineProps({
  process: {
    type: Number,
    default: 0,
  },
});

watch(() => props.process, (val) => { 
  if (val == 1) {
    setTimeout(() => {
      data.process = val;
    }, 18000);
  }
});

// 响应式数据
const data = reactive({
  process: 0,
  List:[
   { id:1,value:'步骤1：配置CR-PE1路由策略'},
   { id:2,value:'步骤1：配置CR-PE2路由策略'},
  ]
});
</script>

<template>
  <div class="diagnostic-system"  v-if="data.process>0">
    <div class="diagnostic-system-title"></div>
    <div class="diagnostic-system-message">
      <div class="item" v-for="item in data.List" :key="item.id">
        <div>{{ item.value }}</div>
        <img :src="handleUp" alt="" style="width: 16px;height: 16px;">
      </div>
    </div>
    
  </div>
</template>

<style lang="less" scoped>

.diagnostic-system {
  width: 100%;
  height: 275px;
  background: url('../img/handleOne.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  margin: 10px 0;
  
  .diagnostic-system-title {
    width: 100%;
    height: 40px;
    background: url('../img/handleOneTitle.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .diagnostic-system-message {
    flex: 1;
    padding: 15px 10px;
    box-sizing: border-box;
    .item {
      width: 100%;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>