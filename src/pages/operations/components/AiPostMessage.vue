<script setup lang="ts">
import { useMessageStore } from "@/stores/messageStore";
import AiPic from "../img/ai.png";
import User from "../img/user.png";
import errorIcon from "../img/error.png";
import { ref, reactive, watch } from "vue";

// 状态管理
const messageStore = useMessageStore();
const messageInput = ref("");
const isRotating = ref(true); // 控制旋转动画状态
const messages = ref<Message[]>([
  {
    id: 1,
    type: "ai",
    content: "您好！我是ICT运维变更智能助手，请问有什么可以帮您？",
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
  process: 0,
});
watch(
  () => messageStore.process,
  (newFlag) => {
    data.process = newFlag;
    switch (newFlag) {
        case 2:
          setTimeout(() => {
            const loadingReply1: Message = {
            id: Date.now() + 4,
            type: "ai",
            content: "本次操作需授权，请核对信息发送授权流程",
            flag: false,
            loading: false,
          };
          messages.value.push(loadingReply1);
          }, 1500);
          break;
        case 3:
          setTimeout(() => {
            const loadingReply1: Message = {
            id: Date.now() + 5,
            type: "ai",
            content: "变更进行中......",
            flag: false,
            loading: false,
          };
          messages.value.push(loadingReply1);
          }, 500);
          break;  
        }
  }
);
watch(() => messageStore.msg, (val) => { 
  if (val == '变更增加') {
    const loadingReply1: Message = {
            id: Date.now() + 4,
            type: "ai",
            content: "操作已授权",
            flag: true,
            loading: false,
          };
          messages.value.push(loadingReply1);
  } else  if (val == '变更增加2') {
    const loadingReply1: Message = {
            id: Date.now() + 5,
            type: "ai",
            content: "变更步骤执行完成",
            flag: true,
            loading: false,
          };
          messages.value.push(loadingReply1);
  }else  if (val == '变更操作5') {
    const loadingReply1: Message = {
            id: Date.now() + 7,
            type: "ai",
            content: "变更完成",
            flag: true,
            loading: false,
          };
          messages.value.push(loadingReply1);
  }
});

// 处理流程10
const handleProcess10 = () => {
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
      const targetMessage = messages.value.find((item) => item.id === 5);
      if (targetMessage) {
        targetMessage.error = [
          {
            id: 1,
            name: "拥塞丢包",
            one: "丢包节点：10.0.1.156",
            two: "丢包接口：XGE1/2/0/25",
            three: "丢包方向：出方向",
          },
          {
            id: 2,
            name: "硬盘故障",
            one: "故障节点：10.0.1.232",
            two: "主机型号：R4300 G3",
            three: "槽位号：CtrlIndex(2)",
          },
        ];
        // 开始显示错误项动画
        showMessageErrorsSequentially(5, targetMessage.error.length);
      }
    }, 1000);
  }, 500);
};

// 处理流程12
const handleProcess12 = () => {
  setTimeout(() => {
    const aiReply: Message = {
      id: 7,
      type: "ai",
      content: "故障处置完成，当前测试丢包率为0%！",
      flag: true,
      loading: false,
    };
    messages.value.push(aiReply);
  }, 2000);
};

// 处理文件上传
const handleUpload = () => {
  console.log("上传文件");
};

// 处理消息发送
const handleSend = () => {
  if (messageInput.value.trim() === "") return;

  // 添加用户消息
  const userMessage: Message = {
    id: Date.now(), // 使用时间戳作为唯一ID
    type: "user",
    content: messageInput.value,
    flag: false,
    loading: false,
  };
  messages.value.push(userMessage);

  // 模拟AI回复
  if (!messageInput.value.includes("是")) {
    simulateAiReply();
  } else {
    sure();
  }

  messageInput.value = "";
};
// 是否恢复错误项
const sure = () => {
  messageStore.setProcessItem(1);
  setTimeout(() => {
    const loadingReply1: Message = {
    id: Date.now() + 3,
    type: "ai",
    content: "变更方案加载成功",
    flag: true,
    loading: false,
  };
  messages.value.push(loadingReply1);
  }, 18500);
};

// 模拟AI回复流程
const simulateAiReply = () => {
  isRotating.value = true; // 开始新消息时启动旋转
  setTimeout(() => {
    const aiReply: Message = {
      id: Date.now() + 1,
      type: "ai",
      content: "匹配到业务变更管理系统中的如下任务:",
      flag: false,
      loading: false,
    };
    messages.value.push(aiReply);

    // 逐行添加更多内容到同一个消息中
    setTimeout(() => {
      const targetMessage = messages.value.find(
        (item) => item.id === aiReply.id
      );
      if (targetMessage) {
        // 更新内容，添加第一行详细信息
        targetMessage.content += "\n变更名称:A区数据中心核心路由器BGP变更";
      }

      setTimeout(() => {
        if (targetMessage) {
          // 添加第二行详细信息
          targetMessage.content += "\n变更编号: H3C20251030001";
        }

        setTimeout(() => {
          if (targetMessage) {
            // 添加第三行详细信息
            targetMessage.content += "\n执行时间: 2025-11-01";
          }

          setTimeout(() => {
            if (targetMessage) {
              // 添加最后一行询问
              targetMessage.content += "\n请问是否加载上述变更方案?";
            }
          }, 500);
        }, 500);
      }, 500);
    }, 1000);
  }, 1000);
};
const visibleMessageErrors = ref<Record<number, number[]>>({}); // 记录每个消息的可见错误项
const animatedMessageErrors = ref<Record<number, number[]>>({}); // 记录每个消息的动画错误项

// 在合适的位置（如发送消息或诊断完成时）调用此函数来显示错误项
const showMessageErrorsSequentially = (
  messageId: number,
  errorCount: number
) => {
  // 初始化可见项和动画项数组
  visibleMessageErrors.value[messageId] = [];
  animatedMessageErrors.value[messageId] = [];

  let errorIndex = 0;

  const showNextError = () => {
    if (errorIndex < errorCount) {
      visibleMessageErrors.value[messageId].push(errorIndex);
      setTimeout(() => {
        animatedMessageErrors.value[messageId].push(errorIndex);
        errorIndex++;
        setTimeout(showNextError, 300); // 每300ms显示一项
      }, 50);
    }
  };

  showNextError();
};

// 检查错误项是否可见
const isMessageErrorVisible = (messageId: number, index: number) => {
  return (
    visibleMessageErrors.value[messageId] &&
    visibleMessageErrors.value[messageId].includes(index)
  );
};

// 检查错误项是否已应用动画
const isMessageErrorAnimated = (messageId: number, index: number) => {
  return (
    animatedMessageErrors.value[messageId] &&
    animatedMessageErrors.value[messageId].includes(index)
  );
};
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
            <div
              v-if="message.content.includes('\n')"
              class="multiline-content"
            >
              <div
                v-for="(line, index) in message.content.split('\n')"
                :key="index"
              >
                {{ line }}
              </div>
            </div>
            <div v-else>
              <div
                v-if="message.flag"
                :class="{
                  'message-success': true,
                  'no-margin': message.id === 7,
                }"
              >
                <i></i>{{ message.content }}
              </div>
              <div v-else>{{ message.content }}</div>
            </div>
          </template>
          <!-- 加载状态图标 -->
          <span v-if="message.loading" :class="{ rotating: isRotating }"></span>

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
