<script setup lang="ts">
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import { reactive, watch } from "vue";

// 状态管理
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 响应式数据
const data = reactive({
  process: 0,
  visible: true,
  message:
    "",
  text: null as any,
  text1: null as any,
  modelFlag: "",
  loading: false,
  buttonFlag: true,
});

// 重置组件状态函数
const resetComponent = () => {
  // 重置主要数据
  data.process = 0;
  data.visible = true;
  data.modelFlag = "";
  (data.buttonFlag = true),
    // 重置消息文本到初始状态
    (data.message =
      "");

  // 重置命令文本到初始状态
  data.text = null;
};

// 监听流程变化
watch(
  () => messageStore.process,
  (val) => {
    data.process = val;
    switch (val) {
      case 0:
        resetComponent();
        break;
    }
    if (data.process >= aiDataStore.latestConfigData?.currentStep) {
      data.visible = true;
    } else {
      data.visible = false;
    }
  }
);

const formatDeviceCommandsWithoutIdentifier = (deviceCommands: any[]) => {
  if (!Array.isArray(deviceCommands)) return "";

  const allCommands = deviceCommands.flatMap((item) => {
    if (item.command) {
      return Array.isArray(item.command)
        ? item.command
        : [String(item.command)];
    }
    return [];
  });

  return allCommands.join("\n");
};

watch(
  () => aiDataStore.latestConfigData,
  (val) => {
    data.visible = true;
    if (val && val.message) {
      data.modelFlag = "one";
      data.message = val.text
      data.text = formatDeviceCommandsWithoutIdentifier(val.message.deviceCommds);
    }
  },
  { deep: true }
);

watch(
  () => aiDataStore.latestSummaryData,
  (val) => {
    if (val && val.message) {
      data.loading = false;
      data.modelFlag = "three";
    }
  },
  { deep: true }
);

watch(
  () => aiDataStore.selectCurrentStep,
  (val) => {
    let configData = aiDataStore.latestConfigData;
    if (val) {
      if (val >= configData?.currentStep) {
        data.visible = true;
        if (val == configData?.currentStep) {
          data.modelFlag = "one";
        } else {
          let currentMsg = aiDataStore.getCurrentData(["summary"]);
          if (currentMsg.length > 0) {
            data.modelFlag = "three";
          } else {
            data.modelFlag = "two";
          }
        }
      } else {
        data.visible = false;
      }
    }
  }
);

// 确认处理
const sure = async () => {
  sendDevice();
};

const sendDevice = async () => {
  data.loading = true;
  data.modelFlag = "two";
  data.loading = false;
  data.buttonFlag = false;
};

// 创建计算属性处理双向转换
const editableText = computed({
  get: () => {
    if (!data.text) return "";
    // 如果已经是纯文本格式（使用\n分隔），直接返回
    if (!data.text.includes('<br/>')) {
      return data.text;
    }
    // 如果是HTML格式（使用<br/>分隔），转换为换行符
    return data.text.replace(/<br\/?>/g, '\n');
  },
  set: (value) => {
    // 保存时统一使用<br/>格式存储
    data.text = value.replace(/\n/g, '<br/>');
  },
});
</script>

<template>
  <div class="setting-agent" v-if="data.visible && data.modelFlag == 'one'">
    <div class="setting-agent-title"></div>
    <div class="setting-agent-message">
      <div>{{ data.message }}</div>
      <!-- <div class="setting-agent-message-text">
        <div v-html="data.text"></div>
      </div> -->
      <textarea
        v-model="editableText"
        class="setting-agent-textarea"
      ></textarea>
      <div>{{ $t('ai.agents.no') }}</div>
    </div>
    <div class="setting-agent-button" v-if="data.buttonFlag">
      <div>{{ $t('ai.button.no') }}</div>
      <div @click="sure" v-if="!data.loading">{{ $t('ai.button.Confirm') }}</div>
      <div class="loadingDiv" v-else><a-spin />{{ $t('ai.button.wait') }}</div>
    </div>
  </div>
  <div class="setting-agent-two" v-if="data.visible && data.modelFlag == 'two'">
    <div class="setting-agent-two-title"></div>
    <div class="setting-agent-two-message">
      <div>
        {{ data.message }}{{data.message ? '，' : ''}}{{ $t('ai.agent.send.ok') }}
      </div>
      <div class="setting-agent-two-message-text">
         <div v-html="data.text1" class="command-output"></div>
      </div>
      <div>{{ $t('ai.agents.no') }}</div>
    </div>
  </div>
  <div
    class="setting-agent-seven"
    v-if="data.visible && data.modelFlag == 'three'"
  >
    <div class="setting-agent-seven-title"></div>
    <div class="setting-agent-seven-message">
      <div>
        {{ data.message }}，{{ $t('ai.agent.send.ok') }}
      </div>
      <div class="setting-agent-seven-message-text">
        <div v-html="data.text1" class="command-output"></div>
      </div>
      <div>{{ $t('ai.agents.no') }}</div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.command-output {
  white-space: pre-wrap; // 保持空白符和换行符
  word-break: break-word; // 长单词换行
}
.setting-agent {
  width: 100%;
  height: 400px;
  background: url("../img/handleTwo.png") no-repeat;
  background-size: 100% 100%;
  color: #fff;
  display: flex;
  flex-direction: column;
  margin-top: 10px;
  font-size: 14px;
  .setting-agent-title {
    width: 100%;
    height: 40px;
    background: url("../img/handleTwoTitle2.png") no-repeat;
    background-size: 100% 100%;
  }
  .setting-agent-message {
    flex: 1;
    padding: 15px 10px;
    box-sizing: border-box;
    .setting-agent-message-text {
      width: 100%;
      height: 138px;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px;
      box-sizing: border-box;
      color: #9e9e9e;
      line-height: 20px;
      margin: 5px 0;
      overflow-y: auto;
    }
    .setting-agent-textarea {
      width: 100%;
      height: 170px;
      border-radius: 10px;
      background: #081f3b;
      padding: 10px;
      box-sizing: border-box;
      color: #9e9e9e;
      line-height: 20px;
      margin: 5px 0;
      overflow-y: auto;
      border: none !important;
      outline: none;
      resize: none;
    }
  }
  .setting-agent-button {
    width: 100%;
    height: 30px;
    padding: 15px 10px;
    box-sizing: border-box;
    display: flex;
    justify-content: end;
    align-items: center;
    margin-bottom: 10px;
    div {
      cursor: pointer;
      margin-left: 10px;
      height: 30px;
      padding: 0 10px;
      border-radius: 5px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .loadingDiv {
      background: #9e9e9e !important;
      cursor: not-allowed;
    }
    & > div:nth-child(1) {
      background: rgba(255, 255, 255, 0.15);
    }
    & > div:nth-child(2) {
      background: #1677ff;
    }
  }
}
.setting-agent-two {
  width: 100%;
  flex: 1;
  background: url("../img/handleFour.png") no-repeat;
  background-size: 100% 100%;
  margin-top: 10px;
  font-size: 14px;
  box-sizing: border-box;
  .setting-agent-two-title {
    width: 100%;
    height: 40px;
    background: url("../img/handleTwoTitle2.png") no-repeat;
    background-size: 100% 100%;
  }
  .setting-agent-two-message {
    padding: 10px 20px;
    color: #fff;
    .setting-agent-two-message-text {
      padding: 15px;
      width: 100%;
      height: 483px;
      border-radius: 10px;
      background: #081f3b;
      color: #9e9e9e;
      box-sizing: border-box;
      margin: 15px 0 15px 0;
      overflow-y: auto;
    }
  }
}
.setting-agent-seven {
  width: 100%;
  height: 403px;
  background: url("../img/handleSix.png") no-repeat;
  background-size: 100% 100%;
  margin: 20px 0;
  font-size: 14px;
  color: #fff;
  .setting-agent-seven-title {
    width: 100%;
    height: 40px;
    background: url("../img/handleTwoTitle2.png") no-repeat;
    background-size: 100% 100%;
  }
  .setting-agent-seven-message {
    padding: 10px 20px;
    color: #fff;
    .setting-agent-seven-message-text {
      padding: 15px;
      width: 100%;
      height: 183px;
      border-radius: 10px;
      background: #081f3b;
      color: #9e9e9e;
      box-sizing: border-box;
      margin: 10px 0 10px 0;
      overflow-y: auto;
    }
  }
}
</style>
