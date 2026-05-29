<script setup lang="ts">
import { useGenerationStore } from "@/stores/generationStore";
import AiPic from "../img/ai.png";
import User from "../img/user.png";
import errorIcon from "../img/error.png";
import { ref, reactive, watch } from "vue";
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 状态管理
const messageStore = useGenerationStore();
const messageInput = ref("");
const isRotating = ref(true); // 控制旋转动画状态
const messages = ref<Message[]>([
  {
    id: 1,
    type: "ai",
    content: t('ai.create.message'),
    flag: false,
    loading: false,
  },
]);

// 类型定义
interface MessageError {
  id: number;
  name: string;
  one: string;
  two: string;
  three: string;
}

interface Message {
  id: number;
  type: "ai" | "user";
  content: string;
  flag: boolean;
  loading: boolean;
  error?: MessageError[];
}

// 响应式数据
const data = reactive({
  processNumber: 0,
})

// 设备采购相关状态
const procurementState = reactive({
  waitingForEquipmentList: false,
  equipmentDetected: false,
})

// 监听流程变化
watch(
  () => messageStore.messageProcess,
  (newFlag) => {
    data.processNumber = newFlag;
    
    switch (newFlag) {
      case 10:
        isRotating.value = false // 诊断完成时停止旋转
        handleProcess10()
        break
      case 12:
        handleProcess12()
        break
      case 20:
        handleProcess20() // 设备采购咨询
        break
      case 21:
        handleProcess21() // 设备清单上传后的方案生成
        break
    }
  }
)

// 监听process状态变化
watch(
  () => messageStore.process,
  (newFlag: number) => {
    switch (newFlag) {
      case 3:
        handleTopologyComplete() // 组网拓扑生成完成
        break
      case 4:
        handleNetworkPlanning() // 组网智能规划中
        break
      case 5:
        handlePlanningComplete() // 组网规划完成
        break
      case 7:
        handleSolutionComplete() // 开局方案输出完成
        break
    }
  }
);

// 处理组网拓扑生成完成
function handleTopologyComplete() {
  // 先修改之前"已获取详细设备信息，开局方案生成中...."消息的loading状态
  const planGeneratingMessage = messages.value.find((msg: Message) => msg.content.includes('已获取详细设备信息，开局方案生成中'))
  if (planGeneratingMessage) {
    planGeneratingMessage.loading = false
    planGeneratingMessage.flag = false // 不显示成功状态，显示为空
  }
  
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '组网拓扑生成完成',
      flag: false,
      loading: false,
    }
    messages.value.push(aiReply)
  }, 500)
}

// 处理组网智能规划
function handleNetworkPlanning() {
  // 先修改之前"组网拓扑生成完成"消息的状态为成功
  const topologyMessage = messages.value.find((msg: Message) => msg.content === '组网拓扑生成完成')
  if (topologyMessage) {
    topologyMessage.loading = false
    topologyMessage.flag = true
  }
  
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '组网智能规划中...',
      flag: false,
      loading: true,
    }
    messages.value.push(aiReply)
  }, 500)
}

// 处理组网规划完成
function handlePlanningComplete() {
  // 先修改之前"组网智能规划中"消息的状态，不显示成功状态
  const planningMessage = messages.value.find((msg: Message) => msg.content === '组网智能规划中...')
  if (planningMessage) {
    planningMessage.loading = false
    planningMessage.flag = false // 不显示成功状态，显示为空
  }
  
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '组网规划完成',
      flag: false,
      loading: false,
    }
    messages.value.push(aiReply)
    
    // 1秒后显示成功状态
    aiReply.flag = true
    
    // 2秒后添加"开局方案生成中"消息
    setTimeout(() => {
      const solutionReply: Message = {
        id: Date.now(),
        type: 'ai',
        content: '开局方案生成中...',
        flag: false,
        loading: true,
      }
      messages.value.push(solutionReply)
    }, 2000)
  }, 500)
}

// 处理开局方案输出完成
function handleSolutionComplete() {
  // 先修改之前"开局方案生成中"消息的状态为成功
  const solutionMessage = messages.value.find((msg: Message) => msg.content === '开局方案生成中...')
  if (solutionMessage) {
    solutionMessage.loading = false
    // solutionMessage.flag = true
  }
  
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '开局方案输出完成',
      flag: true,
      loading: false,
    }
    messages.value.push(aiReply)
  }, 500)
}

// 处理流程20 - 设备采购咨询
function handleProcess20() {
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '请问有具体的设备清单吗？',
      flag: false,
      loading: false,
    }
    messages.value.push(aiReply)

    // 设置等待设备清单上传状态
    procurementState.waitingForEquipmentList = true
  }, 1000)
}

// 处理流程21 - 设备清单上传后的方案生成
function handleProcess21() {
  setTimeout(() => {
    const loadingReply: Message = {
      id: Date.now(),
      type: 'ai',
      content: '已获取详细设备信息，开局方案生成中.....',
      flag: false,
      loading: true,
    }
    messages.value.push(loadingReply)

    // 设置步骤条选中第一个步骤并开始拓扑说明展示
    setTimeout(() => {
      // 设置当前步骤为第一步（索引0）
      messageStore.setProcessItem(0)
      
      // 开始逐行显示拓扑说明内容
      startTopologyDisplay()
    }, 2000)

    // // 3秒后完成方案生成
    // setTimeout(() => {
    //   const targetMessage = messages.value.find((item: Message) => item.id === loadingReply.id)
    //   if (targetMessage) {
    //     targetMessage.loading = false
    //     targetMessage.content = '开局方案已生成完成！'
    //     targetMessage.flag = true
    //   }
    // }, 3000)
  }, 1000)
}

// 开始拓扑说明逐行显示
function startTopologyDisplay() {
  // 这里可以触发拓扑说明的逐行显示动画
  // 通过设置store状态来通知AiPostContent组件开始动画
  messageStore.setProcessItem(1) // 设置为显示拓扑说明状态
}

// 处理流程10
function handleProcess10() {
  setTimeout(() => {
    const aiReply: Message = {
      id: 5,
      type: "ai",
      content: "诊断完成，发现如下异常：",
      flag: false,
      loading: false,
    };
    messages.value.push(aiReply);
    
    setTimeout(() => {
      const targetMessage = messages.value.find((item: Message) => item.id === 5)
      if (targetMessage) {
        targetMessage.error = [
          {
            id: 1,
            name: '拥塞丢包',
            one: '丢包节点：10.0.1.156',
            two: '丢包接口：XGE1/2/0/25',
            three: '丢包方向：出方向',
          },
          {
            id: 2,
            name: '硬盘故障',
            one: '故障节点：10.0.1.232',
            two: '主机型号：R4300 G3',
            three: '槽位号：CtrlIndex(2)',
          },
        ]
        // 开始显示错误项动画
        showMessageErrorsSequentially(5, targetMessage.error.length)
      }
      messageStore.setProcess(11)
    }, 1000)
  }, 500)
}

// 处理流程12
function handleProcess12() {
  setTimeout(() => {
    const aiReply: Message = {
      id: 7,
      type: 'ai',
      content: '故障处置完成，当前测试丢包率为0%！',
      flag: true,
      loading: false,
    }
    messages.value.push(aiReply)
  }, 2000)
}

// 处理文件上传
function handleUpload() {
  if (procurementState.waitingForEquipmentList) {
    // 创建文件输入元素
    const fileInput = document.createElement('input')
    fileInput.type = 'file'
    fileInput.accept = '.xlsx,.xls,.csv,.txt'
    fileInput.style.display = 'none'

    fileInput.onchange = (event: Event) => {
      const target = event.target as HTMLInputElement
      const file = target.files?.[0]
      if (file) {
        console.log('上传的设备清单文件:', file.name)

        // 添加用户上传文件的消息
        const uploadMessage: Message = {
          id: Date.now(),
          type: 'user',
          content: `已上传设备清单：${file.name}`,
          flag: false,
          loading: false,
        }
        messages.value.push(uploadMessage)

        // 重置状态
        procurementState.waitingForEquipmentList = false

        // 触发方案生成流程
        messageStore.setProcess(21)
      }
    }

    document.body.appendChild(fileInput)
    fileInput.click()
    document.body.removeChild(fileInput)
  }
  else {
    console.log('上传文件')
  }
}

// 处理消息发送
function handleSend() {
  if (messageInput.value.trim() === '') return

  // 添加用户消息
  const userMessage: Message = {
    id: Date.now(), // 使用时间戳作为唯一ID
    type: 'user',
    content: messageInput.value,
    flag: false,
    loading: false,
  }
  messages.value.push(userMessage)

  // 模拟AI回复
  simulateAiReply()

  messageInput.value = ''
}

// 模拟AI回复流程
function simulateAiReply() {
  const lastUserMessage = messages.value[messages.value.length - 1]
  const userContent = lastUserMessage.content

  // 检测是否为设备采购相关消息
  const isProcurementMessage = userContent.includes('采购')
    && (userContent.includes('防火墙') || userContent.includes('交换机')
      || userContent.includes('无线控制器') || userContent.includes('AP')
      || userContent.includes('F1000') || userContent.includes('S5560X')
      || userContent.includes('S5130') || userContent.includes('WX2520X')
      || userContent.includes('WA6320'))

  if (isProcurementMessage) {
    // 设备采购流程
    procurementState.equipmentDetected = true
    messageStore.setProcess(20)
  } else {
    // 原有的故障诊断流程
    isRotating.value = true // 开始新消息时启动旋转
    setTimeout(() => {
      const aiReply: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: '网络拓扑获取中......',
        flag: false,
        loading: false,
      }
      messages.value.push(aiReply)

      setTimeout(() => {
        const targetMessage = messages.value.find((item: Message) => item.id === aiReply.id)
        if (targetMessage) {
          targetMessage.flag = true
          messageStore.setProcess(1)
        }

        const loadingReply: Message = {
          id: Date.now() + 2,
          type: 'ai',
          content: t('ai.return.wait'),
          flag: false,
          loading: true,
        }
        messages.value.push(loadingReply)
        messageStore.setProcess(2)
        messageStore.setProcessItem(1)
      }, 1000)
    }, 1000)
  }
}
const visibleMessageErrors = ref<Record<number, number[]>>({}); // 记录每个消息的可见错误项
const animatedMessageErrors = ref<Record<number, number[]>>({}); // 记录每个消息的动画错误项

// 在合适的位置（如发送消息或诊断完成时）调用此函数来显示错误项
function showMessageErrorsSequentially(messageId: number, errorCount: number) {
  // 初始化可见项和动画项数组
  visibleMessageErrors.value[messageId] = []
  animatedMessageErrors.value[messageId] = []

  let errorIndex = 0

  const showNextError = () => {
    if (errorIndex < errorCount) {
      visibleMessageErrors.value[messageId].push(errorIndex)
      setTimeout(() => {
        animatedMessageErrors.value[messageId].push(errorIndex)
        errorIndex++
        setTimeout(showNextError, 300) // 每300ms显示一项
      }, 50)
    }
  }

  showNextError()
}

// 检查错误项是否可见
function isMessageErrorVisible(messageId: number, index: number) {
  return visibleMessageErrors.value[messageId]
    && visibleMessageErrors.value[messageId].includes(index)
}

// 检查错误项是否已应用动画
function isMessageErrorAnimated(messageId: number, index: number) {
  return animatedMessageErrors.value[messageId]
    && animatedMessageErrors.value[messageId].includes(index)
}

</script>

<template>
  <div class="ai-post-message-box">
    <div class="ai-post-message-box-title">
      <div class="sild"></div>
      <div class="question"></div>
    </div>
    
     <div class="ai-post-message-box-content">
    <div
      v-for="message in messages"
      :key="message.id"
      :class="['message-item', `${message.type}-message`]"
    >
      <template v-if="message.type === 'ai'">
        <img :src="AiPic" alt="AI" />
      </template>
      
      <div class="message-content">
        <!-- 普通消息内容 -->
        <template v-if="message.id !== 7">
          {{ message.content }}
        </template>
        
        <!-- 成功状态消息 -->
        <div 
          v-if="message.flag" 
          :class="{ 'message-success': true, 'no-margin': message.id === 7 }"
        >
          <i v-if="message.id !== 7"></i>
        </div>
        
        <!-- 加载状态图标 -->
        <span 
          v-if="message.loading" 
          :class="{ 'rotating': isRotating }"
        ></span>
        
        <!-- 错误信息 -->
        <div v-if="message.error">
          <div
            class="message-error"
            v-for="(item, index) in message.error"
            :key="item.id"
            v-show="isMessageErrorVisible(message.id, index)"
            :class="{ 'fade-in': isMessageErrorAnimated(message.id, index) }"
          >
            <div class="error-title">
              <img :src="errorIcon" alt="" class="error-icon" />
              {{ item.name }}
            </div>
            <div class="error-content">
              <div>{{ item.one }}</div>
              <div>{{ item.two }}</div>
              <div>{{ item.three }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <template v-if="message.type === 'user'">
        <img :src="User" alt="用户" />
      </template>
    </div>
  </div>
    
    <div class="ai-post-message-box-search">
      <textarea
        class="hidden-input"
        placeholder="请输入消息..."
        v-model="messageInput"
        @keydown.enter.exact.prevent="handleSend"
      ></textarea>

      <div class="button-group">
        <div class="action-button upload-button" @click="handleUpload">
          <div class="upload-icon"></div>
        </div>

        <div class="action-button send-button" @click="handleSend">
          <div class="send-icon"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.ai-post-message-box {
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: linear-gradient(
    271deg,
    rgba(27, 167, 242, 0.1) 1%,
    rgba(27, 160, 242, 0.0001) 98%
  );
  box-sizing: border-box;
  border: 0.5px solid rgba(27, 145, 242, 0.85);
  
  .ai-post-message-box-title {
    width: 100%;
    height: 50px;
    box-sizing: border-box;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    padding: 0 15px;
    
    div {
      cursor: pointer;
    }
    
    .sild {
      width: 28px;
      height: 28px;
      margin-right: 10px;
      background: url("../img/sild.png") no-repeat;
      background-size: 100% 100%;
    }
    
    .question {
      width: 92px;
      height: 28px;
      background: url("../img/question.png") no-repeat;
      background-size: 100% 100%;
    }
  }
  
  .ai-post-message-box-content {
  width: 100%;
  flex: 1;
  box-sizing: border-box;
  padding: 20px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;

  .message-item {
    max-width: 90%;
    margin-bottom: 20px;
    display: flex;

    .message-content {
      display: flex;
      padding: 13px 15px;
      border-radius: 8px;
      word-wrap: break-word;
      font-size: 14px;
      line-height: 1.5;
      color: #fff;
      
      .message-success {
        display: flex;
        align-items: center;
        font-weight: bold;
        margin-left: 10px;
        
        &.no-margin {
          margin-top: 0;
        }
        
        i {
          display: inline-block;
          margin-right: 5px;
          width: 16px;
          height: 16px;
          background: url("../img/success.png") no-repeat;
          background-size: 100% 100%;
        }
      }
      
      span {
        display: inline-block;
        width: 14px;
        height: 14px;
        background: url("../img/update.png") no-repeat;
        background-size: 100% 100%;
        margin-bottom: -3px;
        margin-left: 10px;
        cursor: pointer;
        
        &.rotating {
          animation: rotate 1s linear infinite;
        }
      }
      
      .message-error {
        margin-top: 10px;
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
          
          .error-icon {
            width: 16px;
            height: 16px;
            margin-right: 4px;
          }
        }
        
        .error-content {
          margin-left: 20px;
        }
      }
    }
    
    img {
      width: 44px;
      height: 44px;
    }
  }

  .user-message {
    align-self: flex-end;
    
    .message-content {
      background: #204085;
      margin-right: 10px;
    }
  }

  .ai-message {
    align-self: flex-start;
    
    .message-content {
      background: rgba(255, 255, 255, 0.06);
      margin-left: 10px;
    }
  }
}
  
  .ai-post-message-box-search {
    width: 440px;
    height: 120px;
    box-sizing: border-box;
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 10px;
    position: relative;

    .hidden-input {
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
      resize: none;
      background: transparent;
      font-size: 14px;
      padding: 17px 19px;
      box-sizing: border-box;
      font-family: inherit;
      color: #fff;

      &::placeholder {
        color: #999;
      }
    }

    .button-group {
      position: absolute;
      right: 10px;
      bottom: 10px;
      display: flex;
      gap: 8px;

      .action-button {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          transform: scale(1.1);
        }

        .upload-icon {
          width: 14px;
          height: 14px;
          background: url("../img/upload.png") no-repeat;
          background-size: 100% 100%;
        }

        .send-icon {
          width: 14px;
          height: 14px;
          background: url("../img/send.png") no-repeat;
          background-size: 100% 100%;
        }
      }

      .send-button {
        background-color: #204085;
      }
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}
</style>