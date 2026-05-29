// AiPostMessage.vue
<script setup lang="ts">
import {
  PlusSquareOutlined
} from '@ant-design/icons-vue';
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import AiPic from "../img/ai.png";
import User from "../img/user.png";
import errorIcon from "../img/error.png";
import { ref, reactive, watch, onMounted, onBeforeUnmount } from "vue";
import { sseService } from "../services/sseService";
import {uploadCanvas} from "../../../api/AiPost/index"
import { mavonEditor } from "mavon-editor";
import "mavon-editor/dist/css/index.css";
import { useI18n } from 'vue-i18n'
import { loadLanguageAsync } from '@/locales' // 引入异步加载语言的方法

const { locale,t } = useI18n()
const currentLanguage = ref('zh-CN') // 默认语言为中文

// 切换语言
const toggleLanguage = async () => {
  const targetLanguage = currentLanguage.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  await loadLanguageAsync(targetLanguage) // 异步加载目标语言包
  locale.value = targetLanguage // 更新当前语言
  currentLanguage.value = targetLanguage // 更新状态
}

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
  conFlag: boolean;
}

// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 响应式数据
const messageInput = ref("");
const isRotating = ref(true);
const messages = ref<Message[]>([
  {
    id: 1,
    type: "ai",
    content: t("ai.create.message"),
    flag: false,
    loading: false,
    conFlag:false,
  },
]);
const currentAIMessage = ref<Message | null>(null);
const sessionId = ref("");

// 响应式数据对象
const data = reactive({
  processNumber: 0,
  process: 0,
});

// 错误显示状态
const visibleMessageErrors = ref<Record<number, number[]>>({});
const animatedMessageErrors = ref<Record<number, number[]>>({});

// 发送消息到已建立的 SSE 连接
async function sendQuestionViaSSE(question: string,fileName: any) {
 try {
    // 检查连接状态，如果未连接则建立连接，否则直接发送消息
    if (!sseService.getConnectionStatus()) {
      console.log('当前无连接，建立新连接...');
      await sseService.initConnection(question,fileName);
    } else {
      console.log('使用现有连接发送消息...');
      await sseService.sendMessage(question,fileName);
    }
  } catch (error) {
    console.error("发送消息失败:", error);
    const errorMessage: Message = {
      id: Date.now(),
      type: "ai",
      content: t("ai.post.error"),
      flag: false,
      loading: false,
      conFlag:false,
    };
    messages.value.push(errorMessage);
  }
}

// 监听 store 中的 console 数据变化
let postContent = ref()
const scrollToBottom = () => {
  nextTick(() => {
    if (postContent.value) {
      postContent.value.scrollTop = postContent.value.scrollHeight;
    }
  });
};
watch(
  () => aiDataStore.consoleData,
  (newConsoleData, oldConsoleData) => {
    // 确保有旧数据且新数据长度大于旧数据长度
    if (oldConsoleData && newConsoleData.length > oldConsoleData.length) {
      // 获取所有新增的数据项
      const newDataItems = newConsoleData.slice(oldConsoleData.length);

      newDataItems.forEach((latestData) => {
        // 检查消息是否包含"获取成功"
        if (latestData.message && (latestData.message.includes("获取成功") || latestData.message.includes("Successfully"))) {
          // 将 messages 最后一条消息的 flag 改为 true
          if (messages.value.length > 0) {
            const lastMessage = messages.value[messages.value.length - 1];
            lastMessage.flag = true;
          }
          return;
        }
        latestData.message = formatMessageContent(latestData.message)
        // 排除空消息或者其他不需要显示的消息
        if (latestData.message || (latestData.nodes && latestData.edges)) {
          updateCurrentAIMessageContent(latestData);
        }
      });
    }
  },
  { deep: true }
);
watch(
  () => aiDataStore.latestConfigData,
  (val) => {
    if (val && val.message) {
      isRotating.value = false
    }
  },
  { deep: true }
);

// 更新当前 AI 消息的内容（用于流式数据）
function updateCurrentAIMessageContent(data: any,) {
  let flag = false;
  if (data.message.includes('0%')) {
    flag = true
  }
  currentAIMessage.value = {
    id: Date.now(),
    type: "ai",
    content: data.message || "",
    flag:false,
    loading: data.message.includes("处理中") || data.message.includes("Please wait") ? true : false,
    conFlag: flag,
  };
  messages.value.push(currentAIMessage.value);
  scrollToBottom()
}

// 重置组件
const resetComponent = () => {
  // 重置消息列表，但保留欢迎消息
  fileName.value = ''
  messages.value = [
    {
      id: 1,
      type: "ai",
      content: t('ai.create.message'),
      flag: false,
      loading: false,
      conFlag:false,
    },
  ];

  // 重置旋转状态
  isRotating.value = true;

  // 重置输入框
  messageInput.value = "";

  // 重置错误显示状态
  visibleMessageErrors.value = {};
  animatedMessageErrors.value = {};

  // 重置store状态
  messageStore.setProcess(0);
  messageStore.setProcessItem(0);

  // 重置当前AI消息引用
  currentAIMessage.value = null;

  // 断开并重新连接 SSE
  sseService.closeConnection();

  aiDataStore.resetAll();
};

// 监听process状态变化
watch(
  () => messageStore.process,
  (val: number) => {
    data.process = val;
  }
);
let fileName = ref("")
// 处理文件上传
async function handleUpload() {
  // 创建文件输入元素
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".xlsx,.xls,.csv,.txt";
  fileInput.style.display = "none";

  fileInput.onchange = async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    console.log('file',file);
    sessionId.value = sseService.generateSessionId();
    
    if (file) {
      // 调用 uploadCanvas 接口
      let params = { sessionId: sessionId.value, client: 'AI画布',file };
      const response = await uploadCanvas(params);
      if (response.success) {
        fileName.value = response.data.fileId;
        const uploadMessage: Message = {
          id: Date.now(),
          type: "user",
          content: `已上传设备清单：${response.data.fileId}`,
          flag: false,
          loading: false,
        };
        messages.value.push(uploadMessage);
      }
    }
  };

  document.body.appendChild(fileInput);
  fileInput.click();
  document.body.removeChild(fileInput);
}

// 处理消息发送
async function handleSend() {
  if (messageInput.value.trim() === "") return;
  aiDataStore.removeNonConversationData()
  messageStore.setProcessItem(0);

  // 添加用户消息
  const userMessage: Message = {
    id: Date.now(),
    type: "user",
    content: messageInput.value,
    flag: false,
    loading: false,
  };
  messages.value.push(userMessage);

  scrollToBottom()

  // 通过已建立的 SSE 连接发送问题
  sendQuestionViaSSE(messageInput.value,fileName.value);

  fileName.value = ''
  messageInput.value = "";
  const lastUserMessage = messages.value[messages.value.length - 1];
  const userContent = lastUserMessage.content;
  const isProcurementMessage =
  // userContent.includes("防火墙") ||
  //     // userContent.includes("交换机") ||
  //     userContent.includes("无线控制器") ||
  //     userContent.includes("AP") ||
  //     userContent.includes("F1000") ||
  //     userContent.includes("S5560X") ||
  //     userContent.includes("S5130") ||
  //     userContent.includes("WX2520X") ||
  //     userContent.includes("WA6320") || 
  //     userContent.includes("xlsx")
  // if (isProcurementMessage) {
  //   messageStore.setComponent("开局");
  // } else {
    messageStore.setComponent("诊断");
  // }
}

// 显示错误项动画
function showMessageErrorsSequentially(messageId: number, errorCount: number) {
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
}

// 检查错误项是否可见
function isMessageErrorVisible(messageId: number, index: number) {
  return (
    visibleMessageErrors.value[messageId] &&
    visibleMessageErrors.value[messageId].includes(index)
  );
}

// 检查错误项是否已应用动画
function isMessageErrorAnimated(messageId: number, index: number) {
  return (
    animatedMessageErrors.value[messageId] &&
    animatedMessageErrors.value[messageId].includes(index)
  );
}

// UI 相关方法
const addQuestion = () => {
  resetComponent();
  sseService.resetContextId();
};

const isCollapsed = ref(false);
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

// 格式化消息内容，处理各种HTML标签
const formatMessageContent = (content: string) => {
  if (!content) return "";
  return content
      .replace(/<br\s*\/?>/gi, "\r\n")
      .replace(/<\/?span[^>]*>/gi, "");
};

// 检查内容是否包含HTML标签
const containsHtmlTags = (content: string) => {
  if (!content) return false;
  // 检查是否包含HTML标签
  return /<[a-z][\s\S]*>/i.test(content);
};

// 生命周期钩子
onMounted(async () => {
  // await initSSEConnection();
  
});

onBeforeUnmount(() => {
  sseService.closeConnection();
});
const customizedAttrs = computed(() => {
  // 默认属性
  const defaultAttrs = {
    subfield: false, // 单栏(编辑预览分屏)
    boxShadow: false, // 关闭边框阴影
  };
  return {
    ...defaultAttrs,
    toolbarsFlag: false,
    defaultOpen: "preview",
    code: true,
    html: true,
    codeStyle: "github",
    ishljs: true,
    // xssOptions: false,
    fontSize: "12px",
  };
});
</script>

<template>
  <div class="ai-post-message-box" :class="{ collapsed: isCollapsed }">
    <div class="ai-post-message-box-title">
      <div class="sild" @click="toggleCollapse"></div>
      <div class="question" @click="addQuestion"><PlusSquareOutlined style="margin:-2px 3px 0 0" />{{ $t("ai.title.button") }}</div>
      <!-- <div class="language-toggle" @click="toggleLanguage">
        {{ $t(currentLanguage === 'zh-CN' ? 'language.chinese' : 'language.english') }}
      </div> -->
    </div>

    <div class="ai-post-message-box-content" ref="postContent">
      <div
        v-for="message in messages"
        :key="message.id"
        :class="['message-item', `${message.type}-message`]"
      >
        <template v-if="message.type === 'ai'">
          <img :src="AiPic" alt="AI" />
        </template>

        <div class="message-content">
          <!-- 普通消息内容 - 支持富文本渲染 -->
          <div style="display: flex;align-items: center;position: relative;">
            <mavon-editor
              v-model="message.content"
              v-bind="customizedAttrs"
              class="smart-mavon-editor"
            />
            <!-- <div v-else style="margin-top: 0;" :class="{ 'message-success': message.conFlag }"><i></i>{{ message.content }}</div> -->
            <span
              v-if="message.loading"
              :class="{ rotating: isRotating }"
            ></span>
          </div>

          <!-- 成功状态消息 -->
          <div v-if="message.flag" :class="{ 'message-success': true }">
            <i></i>
            {{$t('ai.return.success')}}
          </div>

          <!-- 加载状态图标 -->
        </div>
        <template v-if="message.type === 'user'">
          <img :src="User" alt="用户" />
        </template>
      </div>
    </div>

    <div class="ai-post-message-box-search">
      <textarea
        class="hidden-input"
        :placeholder="$t('ai.post.placeholder')"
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

.language-toggle {
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

/deep/ .v-note-wrapper {
  width: 90% !important;
  background: transparent;
  border: none;
  min-width: 100% !important;  
  height: 100%;
  min-height: auto;
  color: #fff;
  font-size: 16px !important;
  .v-show-content {
    background: transparent !important;
    padding: 0 !important;
  }
  p {
    
    margin: 0;
  }
}
.collapsed {
  width: 100px !important;

  .ai-post-message-box-content,
  .ai-post-message-box-search {
    display: none;
  }

  .ai-post-message-box-title {
    justify-content: center;

    .question {
      display: none;
    }
  }

  // 确保所有消息内容都被隐藏
  .message-item,
  .message-content,
  .message-error {
    display: none !important;
  }
}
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
      // width: 92px;
      height: 28px;
      padding:3px 8px;
      // background: url("../img/question.png") no-repeat;
      // background-size: 100% 100%;
      background-color: #1677ff;
      border-radius: 5px;
      display: flex;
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
        max-width: 90%;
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
          margin-top: 10px;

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
          margin-left: 10px;
          cursor: pointer;
          position: absolute;
          right: -40px;
          top: 20%;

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
