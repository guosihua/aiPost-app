<script setup lang="ts">
import wirt from "../img/wirt.png";
import sure from "../img/sure.png";
import { ref, reactive, watch } from "vue";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";

// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 响应式数据
const data = reactive({
  process: 0,
  visibleFlag: false,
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
const experienceItems = ref<ExperienceItem[]>([]);

// 重置组件状态函数
const resetComponent = () => {
  // 重置主要数据
  data.process = 0;
  data.visibleFlag = false;
  
  // 重置经验项显示控制数据
  visibleExperienceItems.value = [];
  animatedExperienceItems.value = [];
  
  // 重置经验项数据到初始状态
  experienceItems.value = [];
};

// 监听流程变化
watch(
  () => messageStore.process,
  (val) => {
    data.process = Number(val)
    switch(val) {
      case 0:
        resetComponent()
      break;
    }
  }
)
watch(
  () => aiDataStore.latestSummaryData,
 async (val) => {
    if (val && val.message) {
      data.visibleFlag = true;
      experienceItems.value = await parseExperienceItems(val.message);
     await nextTick(() => {
        showExperienceItemsSequentially();
      });
    }
  },
  { deep: true }
);

watch(
  () => aiDataStore.selectCurrentStep,
  () => {
    let currentMsg = aiDataStore.getCurrentData(['summary'])
    if (currentMsg.length>0) {
      data.visibleFlag = true
    } else {
      data.visibleFlag = false
    }
  }
)

const parseExperienceItems = (message: string) => {
  // 根据 \n 分割消息内容并过滤空行
  const messages = message.split('\n').filter(msg => msg.trim());
  
  // 构建经验项数组
  const items: ExperienceItem[] = messages.map((msg, index) => {
    const cleanMsg = msg.trim();
    
    // 最后一个为 wirt，其他为 sure
    const icon = index === messages.length - 1 ? 'wirt' : 'sure';
    
    // 提取链接（如果有）
    const linkMatch = cleanMsg.match(/(https?:\/\/[^\s]+)/);
    const link = linkMatch ? linkMatch[1] : undefined;
    const content = link ? cleanMsg.replace(link, '').trim() : cleanMsg;
    
    return {
      id: index + 1,
      icon: icon,
      content: content,
      link: link
    };
  });
  
  return items;
};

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
  <div class="accumulation-of-experience" v-if="data.visibleFlag">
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
  flex: 1;
  background: url('../img/handleOne.png') no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  
  .accumulation-of-experience-title {
    width: 100%;
    height: 40px;
    background: url('../img/handleSixTitle2.png') no-repeat;
    background-size: 100% 100%;
  }
  
  .accumulation-of-experience-content {
    width: 100%;
    padding: 30px 15px;
    display: flex;
    box-sizing: border-box;
    font-size: 14px;
    height: 200px;
    overflow: auto;
    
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
        min-height: 90px;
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