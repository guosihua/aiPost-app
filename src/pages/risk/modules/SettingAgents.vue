<script setup lang="ts">
import success from '../img/success.png'
import { ref, reactive, watch } from "vue";
import { useMessageStore } from "@/stores/messageStore";

// 状态管理
const messageStore = useMessageStore();

// Props定义
const props = defineProps({
  process: {
    type: Number,
    default: 0,
  },
});

// 响应式数据
const data = reactive({
  process: 0,
  message: '检测到 防火墙10.88.142.143，型号:SecPath F1030，当前版本存在两个已知问题，建议升级至推荐版本R9900P2705。',
  loading: false,
});

watch(() => props.process, (val) => { 
  setTimeout(() => {
    data.process = val;
  }, 4000);
});

// 确认处理
const sure = () => {
  data.message = '已计划窗口时间2025/11/26 02:00:00升级'
  messageStore.setMsg('确定')
};
let visible = ref(false);
let confirmLoading = ref(false);
let selectedTime = ref(null);
</script>

<template>
  <div class="diagnostic-system" v-if="data.process>0">
    <div class="diagnostic-system-title"></div>
    <div class="diagnostic-system-message">
      <div v-if="!data.loading">{{ data.message }}</div>
      <div v-else class="loading-container">
        <div class="antv-loading-spinner"></div>
        <span>正在派单，请稍等</span>
      </div>
    </div>
    <div class="diagnostic-system-button">
      <div class="cancel-button">取消</div>
      <div  class="cancel-button" style="width: 80px;" @click="visible = true" >选择时间</div>
      <div @click="sure" class="confirm-button">确定</div>
    </div>
    <a-modal
      title="选择时间"
      :visible="visible"
      :confirm-loading="confirmLoading"
      @ok="visible =false"
      @cancel="visible =false"
    >
      <a-date-picker style="width: 100%;" show-time placeholder="请选择时间"  />
    </a-modal>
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
  background: url('../img/handleOne.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  margin: 20px 0;
  
  .diagnostic-system-title {
    width: 100%;
    height: 40px;
    background: url('../img/ruanjian.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .diagnostic-system-message {
    flex: 1;
    padding: 15px 10px;
    box-sizing: border-box;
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
      background: rgba(255, 255, 255, 0.15);
    }
    
    .confirm-button {
      background: #1677FF;
    }
  }
}

.diagnostic-system-two {
  width: 100%;
  height: 286px;
  background: url('../img/handleThree.png') no-repeat;
  background-size: 100% 100%;
  
  .diagnostic-system-two-title {
    width: 100%;
    height: 40px;
    background: url('../img/handleTwoTiele.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .diagnostic-system-two-content {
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