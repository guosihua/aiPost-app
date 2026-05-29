<script setup lang="ts">
import { ref, reactive, watch } from "vue";
import { useMessageStore } from "@/stores/messageStore";
import rightOne from '../img/rightOne.png'
import rightTwo from '../img/rightTwo.png'
import rightthree from '../img/rightThree.png'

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
    }, 17500);
  } else  {
    data.process = val;
  }
});

watch(() => messageStore.msg, (val) => { 
  if (val == '变更验证2') {
    setTimeout(() => {
       data.List.forEach(item => {
        if (item.id ==2 || item.id == 3 || item.id ==4) {
          item.flag=1
        }
      })
    }, 500);
  } else if (val == '变更验证3') { 
     data.List.forEach(item => {
      item.flag=1
     })
     setTimeout(() => {
      messageStore.setMsg('变更操作5')
     }, 500);
  }
})

// 响应式数据
const data = reactive({
  process: 0,
  List:[
   { id:1,one:'设备连接状态',two:'CR-PE1, 10.0.0.1',flag:1},
   { id:2,one:'设备连接状态',two:'CR-PE1, 10.0.0.2',flag:2},
   { id:3,one:'设备连接状态',two:'10.20.30.5',flag:3},
   { id:4,one:'设备连接状态',two:'10.20.30.6',flag:3},
   { id:5,one:'设备连接状态',two:'10.20.30.5',flag:3},
   { id:6,one:'设备连接状态',two:'10.20.30.6',flag:3},
  ]
});
</script>

<template>
  <div class="diagnostic-system" v-if="data.process>=3">
    <div class="diagnostic-system-title"></div>
    <div class="diagnostic-system-message">
      <div class="item" v-for="item in data.List" :key="item.id">
        <div>
          <div class="one">{{item.one}}</div>
          <div class="two">{{item.two}}</div>
        </div>
        <div style="display: flex;align-items: center;">
          <img style="margin-right: 5px;" :src="item.flag==1?rightOne:item.flag==2?rightTwo:rightthree" alt="">
          <span :class="item.flag==1?'green':item.flag==2?'orgin':'hui'">
            {{ item.flag==1?'正常':item.flag==2?'验证中':'未验证' }}
          </span>
        </div>
      </div>
    </div>
    
  </div>
</template>

<style lang="less" scoped>

.diagnostic-system {
  width: 100%;
  height: 435px;
  background: url('../img/yanzheng.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  
  .diagnostic-system-title {
    width: 100%;
    height: 40px;
    background: url('../img/yanzhengTitle.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .diagnostic-system-message {
    flex: 1;
    padding: 15px 10px;
    box-sizing: border-box;
    .item {
      width: 100%;
      height: 60px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      font-size:14px;
      .two {
        color: rgba(255, 255, 255, 0.5);
      }
      .green {
        color: #00ff00;
      }
      .hui {
        color: rgba(255, 255, 255, 0.5);
      }
      .orgin {
        color: #ffa500;
      }
    }
  }
}
</style>