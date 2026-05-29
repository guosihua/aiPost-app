<script setup lang="ts">
import wirt from "../img/wirt.png";
import sure from "../img/sure.png";
import { ref, reactive, watch } from "vue";
import { useMessageStore } from "@/stores/messageStore";
const messageStore = useMessageStore();

// Props定义
const props = defineProps({
  processNumber: {
    type: Number,
    default: 0,
  },
});

// 响应式数据
const data = reactive({
  processNumber: 0,
});

// 添加响应式数据用于控制经验项的显示
const visibleExperienceItems = ref<number[]>([]);
const animatedExperienceItems = ref<number[]>([]);

// 经验项接口定义
interface ExperienceItem {
  id: number;
  icon: string; // 'sure' 或 'wirt'
  content: string;
  link?: string;
}

// 经验项数据
const experienceItems = ref<ExperienceItem[]>([
  {
    id: 1,
    icon: 'sure',
    content: '已输出《广播包流量大导致网络丢包问题处置案例》，案例ID：H3C102356'
  },
  {
    id: 2,
    icon: 'sure',
    content: '案例已流转至知了社区经验案例库',
    link: 'https://zhiliao.h3c.com/theme/details/229663'
  },
  {
    id: 3,
    icon: 'wirt',
    content: '案例已加入全天猴隐患知识库，人工审核中'
  }
]);

// 监听流程变化
watch(() => props.processNumber, (val) => {
  if (val == 13) {
    setTimeout(() => {
      data.processNumber = val;
      // 当进入阶段13时，开始显示经验项动画
      showExperienceItemsSequentially();
      setTimeout(() => {
        messageStore.setProcessItem(8);
      }, 3000);
    }, 9500);
  }
});

// 显示经验项动画
const showExperienceItemsSequentially = () => {
  visibleExperienceItems.value = [];
  animatedExperienceItems.value = [];
  
  let index = 0;
  
  const showNextItem = () => {
    if (index < experienceItems.value.length) {
      visibleExperienceItems.value.push(experienceItems.value[index].id);
      setTimeout(() => {
        animatedExperienceItems.value.push(experienceItems.value[index].id);
        index++;
        setTimeout(showNextItem, 1000); // 每500ms显示一项
      }, 50);
    }
  };
  
  showNextItem();
};

// 检查经验项是否可见
const isExperienceItemVisible = (id: number) => {
  return visibleExperienceItems.value.includes(id);
};

// 检查经验项是否已应用动画
const isExperienceItemAnimated = (id: number) => {
  return animatedExperienceItems.value.includes(id);
};

// 获取图标
const getIcon = (iconType: string) => {
  return iconType === 'sure' ? sure : wirt;
};
</script>

<template>
  <div class="accumulation-of-experience" v-if="data.processNumber >= 13">
    <div class="accumulation-of-experience-title"></div>
    <div class="accumulation-of-experience-content">
      <div class="accumulation-of-experience-content-left">
        <template v-for="(item, index) in experienceItems" :key="item.id">
          <img 
            :src="getIcon(item.icon)" 
            :alt="item.icon" 
            class="status-icon"
            v-show="isExperienceItemVisible(item.id)"
            :class="{ 'fade-in': isExperienceItemAnimated(item.id) }"
          />
          <div 
            v-if="index < experienceItems.length - 1" 
            class="connector-line"
            v-show="isExperienceItemVisible(item.id)"
            :class="{ 'fade-in': isExperienceItemAnimated(item.id) }"
          ></div>
        </template>
      </div>
      <div class="accumulation-of-experience-content-right">
        <div 
          v-for="item in experienceItems" 
          :key="item.id" 
          class="experience-item"
          v-show="isExperienceItemVisible(item.id)"
          :class="{ 'fade-in': isExperienceItemAnimated(item.id) }"
        >
          <span>{{ item.content }}</span>
          <a 
            v-if="item.link" 
            :href="item.link" 
            target="_blank" 
            class="experience-link"
          >
            {{ item.link }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.accumulation-of-experience {
  width: 100%;
  height: 280px;
  background: url('../img/handleOne.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  
  .accumulation-of-experience-title {
    width: 100%;
    height: 40px;
    background: url('../img/handleSixTitle.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .accumulation-of-experience-content {
    width: 100%;
    padding: 30px 15px;
    display: flex;
    box-sizing: border-box;
    font-size: 14px;
    flex: 1;
    
    .accumulation-of-experience-content-left {
      width: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .status-icon {
        width: 16px;
        height: 16px;
        flex-shrink: 0;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.3s ease;
        
        &.fade-in {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .connector-line {
        width: 1px;
        flex: 1;
        background: rgba(255, 255, 255, 0.2);
        margin: 2px 0;
        min-height: 37px;
        opacity: 0;
        transform: translateY(10px);
        transition: all 0.3s ease;
        
        &.fade-in {
          opacity: 1;
          transform: translateY(0);
        }
      }
    }
    
    .accumulation-of-experience-content-right {
      margin-left: 15px;
      flex: 1;
      display: flex;
      flex-direction: column;
      
      .experience-item {
        margin-bottom: 15px;
        line-height: 1.5;
        word-wrap: break-word;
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
        
        .experience-link {
          color: #1890ff;
          text-decoration: none;
          display: block;
          margin-top: 5px;
          word-break: break-all;
          
          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }
}
</style>