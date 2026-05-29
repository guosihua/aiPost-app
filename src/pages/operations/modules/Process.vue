<script setup lang="ts">
import VProcessLine from "../modules/VProcessLine.vue";
import success from "../img/success.png";
import qie from "../img/qie.png";
import { useMessageStore } from "@/stores/messageStore";
import { reactive, watch } from "vue";
// 主要响应式数据
const messageStore = useMessageStore();
const data = reactive({
  processNumber: 0,
  sixMessage: "",
  process: 0,
  OPList: [
    { id: 1, label: "变更编号", value: "H3C20251030001" },
    { id: 2, label: "变更名称", value: "A区数据中心核心路由器BGP变更" },
    { id: 3, label: "涉及设备", value: "CR-PE1,CR-PE2" },
    { id: 4, label: "变更级别", value: "重要" },
    {
      id: 5,
      label: "变更原因",
      value:
        "因新增分支节点接入需求，需调整核心路由器BGP配置，新增路由策略并调整路由发布范围，确保分支网络与总部正常通信",
    },
    { id: 6, label: "变更步骤", value: "" },
  ],
  visibleItems: [] as number[],
  oneList: [
    { id: 1, value: "步骤1:配置CR-PE1路由策略" },
    { id: 2, value: "#" },
    { id: 3, value: " ip prefix-list 65513 index 5 permit 10.1.1.0 24" },
    { id: 4, value: "#" },
    { id: 5, value: "route-policy 65513 permit node 5" },
    { id: 6, value: "if-match ip address prefix-list 65513" },
    { id: 7, value: "#" },
    { id: 8, value: " bgp 65501" },
    { id: 9, value: " address-family ipv4 unicast" },
    { id: 10, value: " peer 10.20.30.5 route-policy 65513 import" },
    { id: 11, value: "#" },
  ],
  twoList: [
    { id: 1, value: "步骤2:配置CR-PE2路由策略" },
    { id: 2, value: "#" },
    { id: 3, value: "ip prefix-list 65514 index 5 permit 10.1.2.0 24" },
    { id: 4, value: "#" },
    { id: 5, value: "route-policy 65514 permit node 5" },
    { id: 6, value: "if-match ip address prefix-list 65513" },
    { id: 7, value: "#" },
    { id: 8, value: " bgp 65501" },
    { id: 9, value: " address-family ipv4 unicast" },
    { id: 10, value: "#" },
  ],
  visibleSteps: [] as number[],
  visibleStepsTwo: [] as number[],
  visibleUserMsg: [] as number[],
  form: {
    name: "李四",
    time1: "",
    time2: "",
  },
  userMsgList: [
    { id: 1, name: "审批人 赵六 ：同意", time: "--2025/11/16 17:53" },
    { id: 2, name: "主管建议 ：同意", time: "--2025/11/16 17:57" },
    { id: 3, name: "复核 张三 ：同意", time: "--2025/11/16 18:01" },
    { id: 4, name: "授权审批通过", time: "" },
  ],
  rightTwo: [
    { id: 1, value: "<CR-PE1>system-view" },
    { id: 2, value: "System View. return to User View with Ctri+Z" },
    { id: 3, value: "[CR-PE1] ip prefx-list 65513 index 5 permit 10.1.1.0 24" },
    { id: 4, value: "[CR-PE1]route-policy 65513 permit node 5" },
    {
      id: 5,
      value:
        "[CR-PE1-route-policy-65513-5] if-match ip address prefix-list 65513",
    },
    { id: 6, value: "[CR-PE1-routepolicy-65513-5]#" },
    { id: 7, value: "[CR-PE1-route-policy-65513-5]bgp 65501" },
    { id: 8, value: "[CR-PE1-bgp-default] address-family ipv4 unicast" },
    {
      id: 9,
      value:
        "[CR-PE1-bgp-default-ipv4] peer 10.20.30.5 route-policy 65513 import",
    },
    { id: 10, value: "[CR-PE1-bgp-default-ipv4jquit" },
    { id: 11, value: "[CR-PE1-bgp-defaultjquit" },
    { id: 12, value: "[CR-PE1]" },
  ],
  visibleRightTwo: [] as number[],
  fourList: [
    { id: 1, value: "步骤7: 检查路由表状态" },
    { id: 2, value: "displsy ip routing-table" },
    { id: 3, value: "display bgp l2vpn evpn" },
  ],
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
  },
});

watch(
  () => props.process,
  (newFlag) => {
    setTimeout(() => {
      data.process = newFlag;
    if (data.process == 1) {
      setTimeout(() => {
        showItemsSequentially();
      }, 500);
    } else if (data.process == 4) {
      data.OPList.push({
        id: 7,
        label: "步骤6:查看邻居状态",
        value: "display bgp peer l2vpn evpn",
      });

      showItemsSequentially();
    }
    }, 1500);
    
  }
);
let fanganFlag = ref(false);

const showItemsSequentially = () => {
  data.visibleItems = []; // 清空当前可见项目

  let index = 0;
  const interval = setInterval(() => {
    if (index < data.OPList.length) {
      data.visibleItems.push(data.OPList[index].id);
      // 当显示到变更步骤时，开始显示步骤详情
      if (data.OPList[index].id === 6) {
      }
      index++;
    } else {
      clearInterval(interval);
      if (data.process != 4) {
        setTimeout(() => {
          showStepsSequentially();
        }, 500);
      } else {
        setTimeout(() => {
          data.rightTwo = [
            { id: 1, value: "<CR-PE1>display bgp peer l2vpn evpn" },
            { id: 2, value: "BGP local router ID: 10.0.0.1" },
            { id: 3, value: "Local AS number: 100" },
            {
              id: 4,
              value:
                "Total number of peers: 2                 Peers in established state: 2",
            },
            { id: 5, value: " * - Dynamically created peer" },
            { id: 6, value: " ^ - Peer created through link-local address" },
            {
              id: 7,
              value:
                " Peer                    AS  MsgRcvd  MsgSent OutQ PrefRcv Up/Down  State",
            },
            {
              id: 8,
              value:
                "10.20.30.5                100        7        5    0       0 00:30:15 Established",
            },
            {
              id: 9,
              value:
                "10.20.30.6                100        7        5    0       0 00:10:48 Established",
            },
          ];
          // showRightTwoSequentially(false);
          messageStore.setMsg("变更验证2");
          setTimeout(() => {
            fanganFlag.value = true;
            messageStore.setMsg("增加方案");
            setTimeout(() => {
               data.rightTwo = [
            { id: 1, value: "<CR-PE1>display bgp peer l2vpn evpn" },
            { id: 2, value: "BGP local router ID: 10.0.0.1" },
            { id: 3, value: "Local AS number: 100" },
            {
              id: 4,
              value:
                "Total number of peers: 2                 Peers in established state: 2",
            },
            { id: 5, value: " * - Dynamically created peer" },
            { id: 6, value: " ^ - Peer created through link-local address" },
            {
              id: 7,
              value:
                " Peer                    AS  MsgRcvd  MsgSent OutQ PrefRcv Up/Down  State",
            },
            {
              id: 8,
              value:
                "10.20.30.5                100        7        5    0       0 00:30:15 Established",
            },
            {
              id: 9,
              value:
                "10.20.30.6                100        7        5    0       0 00:10:48 Established",
            },
            {
              id: 10,
              value:
                "<CR-PE1>display ip routing-table",
            },
            {
              id: 11,
              value:
                "Destinations : 18       Routes : 18",
            },
            {
              id: 12,
              value:
                "Destination/Mask   Proto   Pre Cost        NextHop         Interface",
            },
            {
              id: 13,
              value:
                "1.1.1.1/32         O_INTRA 10  1           10.1.12.1       GE1/0/3",
            },
            {
              id: 14,
              value:
                "2.2.2.2/32         Direct  0   0           127.0.0.1       InLoop0",
            },
            {
              id: 15,
              value:
                "……",
            },
            {
              id: 16,
              value:
                "<CR-PE1>display bgp l2vpn evpn",
            },
            {
              id: 17,
              value:
                "BGP local router ID is 10.0.0.1",
            },
            {
              id: 18,
              value:
                "Status codes: * - valid, > - best, d - dampened, h - history",
            },
            {
              id: 19,
              value:
                "              s - suppressed, S - stale, i - internal, e - external",
            },
            
            {
              id: 20,
              value:
                "               a - additional-path",
            },
            {
              id: 21,
              value:
                "     Origin: i - IGP, e - EGP, ? - incomplete",
            },
            {
              id: 22,
              value:
                " Route distinguisher: 1:10",
            },
            {
              id: 23,
              value:
                "Total number of routes: 1",
            },
            {
              id: 24,
              value:
                "* >  Network : [3][0][32][2.2.2.2]/80",
            },
            {
              id: 25,
              value:
                "    NextHop : 0.0.0.0                                  LocPrf    : 100      ",
            },
            {
              id: 26,
              value:
                "    PrefVal : 32768                                    OutLabel  : NULL",
            },
            {
              id: 27,
              value:
                "    MED     : 0",
            },
            {
              id: 28,
              value:
                "    Path/Ogn: i",
            },
          ];
          setTimeout(() => {
            messageStore.setMsg("变更验证3");
          }, 500);
            }, 500);
          }, 500);
        }, 500);
      }
    }
  }, 500);
};

// 逐条显示变更步骤
const showStepsSequentially = () => {
  data.visibleSteps = []; // 清空当前可见步骤

  let stepIndex = 0;
  const stepInterval = setInterval(() => {
    if (stepIndex < data.oneList.length) {
      data.visibleSteps.push(data.oneList[stepIndex].id);
      scrollToBottom();
      stepIndex++;
    } else {
      clearInterval(stepInterval);
      setTimeout(() => {
        showStepsSequentiallyTwo();
      }, 500);
    }
  }, 500);
};
const showStepsSequentiallyTwo = () => {
  data.visibleStepsTwo = []; // 清空当前可见步骤

  let stepIndex = 0;
  const stepInterval = setInterval(() => {
    if (stepIndex < data.twoList.length) {
      data.visibleStepsTwo.push(data.twoList[stepIndex].id);
      scrollToBottom();
      stepIndex++;
    } else {
      clearInterval(stepInterval);
    }
  }, 500);
};
// 逐条显示用户消息
const showUserMsgSequentially = () => {
  data.visibleUserMsg = []; // 清空当前可见用户消息

  let msgIndex = 0;
  const msgInterval = setInterval(() => {
    if (msgIndex < data.userMsgList.length) {
      data.visibleUserMsg.push(data.userMsgList[msgIndex].id);
      msgIndex++;
    } else {
      clearInterval(msgInterval);
      messageStore.setMsg("变更增加");
    }
  }, 2000);
};
let submitFlag = ref(false);
const submit = () => {
  submitFlag.value = true;
  showUserMsgSequentially();
};
// 逐条显示rightTwo内容
const showRightTwoSequentially = (flag = true) => {
  data.visibleRightTwo = []; // 清空当前可见项

  let index = 0;
  const interval = setInterval(() => {
    if (index < data.rightTwo.length) {
      data.visibleRightTwo.push(data.rightTwo[index].id);
      index++;
    } else {
      clearInterval(interval);
      if (flag) {
        messageStore.setMsg("变更增加2");
        setTimeout(() => {
          messageStore.setProcessItem(4);
        }, 500);
      } else {
        messageStore.setMsg("变更验证");
      }
    }
  }, 500); // 每300ms显示一行
};
const next = (val) => {
  if (val == 1) {
    messageStore.setProcessItem(2);
  } else {
    messageStore.setProcessItem(3);
  }
};
let zhixingFlag = ref(false);
const zhixing = () => {
  zhixingFlag.value = true;
  showRightTwoSequentially();
};
// 添加响应式引用用于获取消息容器
const agentMessageRef = ref<HTMLDivElement | null>(null);
// 滚动到容器底部
const scrollToBottom = () => {
  nextTick(() => {
    if (agentMessageRef.value) {
      agentMessageRef.value.scrollTop = agentMessageRef.value.scrollHeight;
    }
  });
};
</script>

<template>
  <div class="process" v-if="data.process>0">
    <div class="process-title"></div>
    <VProcessLine />
    <span>
      <span>变更方案详情</span>
      <span v-if="data.process > 1">授权审批</span>
    </span>
    <div class="process-content">
      <div class="left">
        <div class="pro-op" ref="agentMessageRef">
          <div
            v-for="item in data.OPList"
            :key="item.id"
            v-show="data.visibleItems.includes(item.id)"
            class="item-container"
            :style="
              item.id == 5 || item.id == 6 || item.id == 7
                ? { width: '100%' }
                : {}
            "
          >
            <div
              class="item-title"
              :style="item.id == 6 ? { marginBottom: '10px' } : {}"
            >
              {{ item.label }}
            </div>
            <div class="item-value">
              <span v-if="item.id != 6">
                {{ item.value }}
              </span>
              <div v-else class="text-op">
                <div
                  class="one"
                  v-if="data.visibleSteps.length > 0 && data.process < 4"
                >
                  <div
                    v-for="value in data.oneList"
                    :key="value.id"
                    v-show="data.visibleSteps.includes(value.id)"
                    :style="
                      value.id == 1
                        ? { fontWeight: '700', fontSize: '16px' }
                        : {}
                    "
                    class="step-item"
                  >
                    {{ value.value }}
                  </div>
                </div>
                <div
                  class="two"
                  v-if="data.visibleStepsTwo.length > 0 && data.process < 4"
                >
                  <div
                    v-for="value in data.twoList"
                    :key="value.id"
                    v-show="data.visibleStepsTwo.includes(value.id)"
                    :style="
                      value.id == 1
                        ? { fontWeight: '700', fontSize: '16px' }
                        : {}
                    "
                    class="step-item"
                  >
                    {{ value.value }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="fanganFlag">
            <div v-for="item in data.fourList" :key="item.id" :style="item.id == 1? {color:'rgba(255, 255, 255, 0.5)'}:{}">
              {{ item.value }}
            </div>
            <div
              style="
                width: 470px;
                height: 40px;
                border-radius: 10px;
                opacity: 1;
                background: #204085;
                display: flex;
                align-items: center;
                padding:  0 10px;
                font-weight: 700;
                margin-top: 20px;
              "
            >
              变更完成
            </div>
          </div>
        </div>

        <div class="footer" v-if="data.process == 1" @click="next(1)">
          <div>下一步</div>
        </div>
      </div>
      <div class="right">
        <div class="right-msg" v-if="data.process > 1 && data.process < 3">
          <div class="right-msg-item">
            <div class="right-msg-item-label">申请人：</div>
            <div class="right-msg-item-value">
              <a-input v-model:value="data.form.name" />
            </div>
          </div>
          <div class="right-msg-item">
            <div class="right-msg-item-label">操作授权：</div>
            <div class="right-msg-item-value">
              <a-select default-value="超级管理员">
                <a-select-option value="超级管理员">
                  超级管理员
                </a-select-option>
              </a-select>
            </div>
          </div>
          <div class="right-msg-item" style="width: 100%">
            <div class="right-msg-item-label">时间：</div>
            <div class="right-msg-item-value">
              <a-time-picker format="HH:mm" style="margin-right: 20px" />
              <a-time-picker format="HH:mm" />
            </div>
          </div>
          <div class="right-msg-item" style="width: 100%">
            <div class="right-msg-item-label">操作项：</div>
            <div class="right-msg-item-value">
              <a-checkbox-group>
                <a-checkbox value="查看数据"> 查看数据 </a-checkbox>
                <a-checkbox value="重启设备"> 重启设备 </a-checkbox>
                <a-checkbox value="变更配置"> 变更配置 </a-checkbox>
              </a-checkbox-group>
            </div>
          </div>
          <div class="right-msg-item" style="width: 100%">
            <div class="right-msg-item-label">变更方案：</div>
            <div class="right-msg-item-value">
              <a href="">A区数据中心核心路由器BGP变更.pdf</a>
            </div>
          </div>
          <div
            class="right-msg-item"
            style="width: 100%; flex-direction: column; align-items: self-start"
          >
            <div>请阐述是否存在操作风险：</div>
            <div class="right-msg-item-text"></div>
          </div>
          <div class="right-msg-user">
            <div class="user-item">
              直接主管：
              <span style="color: #2487ff">王五</span>
            </div>
            <div class="user-item">
              审批人：
              <span style="color: #2487ff">赵六</span>
            </div>
            <div class="user-item">
              复核：
              <span style="color: #2487ff">张三</span>
            </div>
          </div>
          <div class="right-msg-button">
            <div v-if="!submitFlag" @click="submit">提交</div>
            <div
              style="
                background: rgba(255, 255, 255, 0.2);
                width: 150px;
                color: rgba(255, 255, 255, 0.5);
              "
              v-else
              @click="submit"
            >
              已发送授权审批
            </div>
          </div>
          <div class="right-msg-userMsg">
            <div
              :style="
                item.id == 4 ? { marginTop: '15px', fontWeight: '700' } : {}
              "
              class="user-msg-item"
              v-for="item in data.userMsgList"
              :key="item.id"
              v-show="data.visibleUserMsg.includes(item.id)"
            >
              <div class="user-msg-item-label">
                <img
                  v-if="item.id == 4"
                  :src="success"
                  alt=""
                  style="margin-right: 5px"
                />
                {{ item.name }}
              </div>
              <div class="user-msg-item-value">{{ item.time }}</div>
            </div>
          </div>
        </div>
        <div class="right-two" v-if="data.process >= 3 && data.process < 4">
          <div class="two-title">
            <div>当前会话：CR-PE1 10.0.0.1</div>
            <img :src="qie" alt="" />
          </div>
          <!-- 修改此处，实现逐行显示 -->
          <div
            v-for="item in data.rightTwo"
            :key="item.id"
            v-show="data.visibleRightTwo.includes(item.id)"
            class="right-two-item"
          >
            {{ item.value }}
          </div>
        </div>
        <div class="right-two" v-if="data.process >= 4">
          <div class="two-title">
            <div>当前会话：CR-PE1 10.0.0.1</div>
            <img :src="qie" alt="" />
          </div>
          <div
            v-for="item in data.rightTwo"
            :key="item.id"
            class="right-two-item"
          >
            {{ item.value }}
          </div>
        </div>
        <div class="footer" v-if="data.process > 1" @click="next(2)">
          <div>下一步</div>
          <div
          v-if="data.process >= 3"
            style="
              background: transparent;
              color: #dc5d5d;
              border: 1px solid #dc5d5d;
              margin-left: 10px;
            "
            @click="zhixing"
          >
            {{ !zhixingFlag ? "执行" : "回退" }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.right-msg-userMsg {
  width: 100%;
  height: 133px;
  border-radius: 10px;
  background: #1d385b;
  padding: 15px;
  box-sizing: border-box;
  .user-msg-item {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    opacity: 0;
    transform: translateY(10px);
    animation: fadeInUp 0.3s ease forwards;
  }
}
.footer {
  width: 100%;
  height: 40px;
  display: flex;
  justify-content: end;
  align-items: center;
  box-sizing: border-box;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  background: #112b4a;
  padding: 0px 10px;
  div {
    width: 56px;
    height: 24px;
    border-radius: 5px;
    opacity: 1;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
  }
}
.process {
  width: 100%;
  height: 720px;
  margin: 10px 0;
  background: url("../img/OPLeftOne.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  font-size: 14px;

  & > span {
    width: 100%;
    color: #fff;
    padding: 0 20px;
    box-sizing: border-box;
    span {
      display: inline-block;
      width: 50%;
    }
  }

  .process-title {
    width: 100%;
    height: 40px;
    background: url("../img/biangengone.png") no-repeat;
    background-size: 100% 100%;
  }

  .process-content {
    width: 100%;
    flex: 1;
    padding: 10px 20px;
    display: flex;
    justify-content: space-between;
    box-sizing: border-box;
    line-height: 16px;

    & > div {
      width: 510px;
      height: 100%;
      border-radius: 10px;
      background: #081f3b;
      box-sizing: border-box;
      overflow-y: auto;
    }

    .left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .pro-op {
        width: 100%;
        max-height: 500px;
        overflow-y: auto;
        padding: 10px 20px;
        display: flex;
        flex-wrap: wrap;
        .item-container {
          width: 50%;
          opacity: 0;
          transform: translateY(10px);
          animation: fadeInUp 0.3s ease forwards;
          margin-bottom: 20px;
          .item-value {
            max-height: 300px;
            line-height: 16px;
            .text-op {
              div {
                width: 100%;
                border-radius: 10px;
                background: #204085;
                padding: 10px;
                box-sizing: border-box;
                margin-bottom: 10px;

                .step-item {
                  opacity: 0;
                  transform: translateY(10px);
                  animation: fadeInUp 0.3s ease forwards;
                  padding: 0px;
                }
              }
            }
          }
        }
      }
      .footer {
        width: 100%;
        height: 40px;
        display: flex;
        justify-content: end;
        align-items: center;
        box-sizing: border-box;
        border-top: 1px solid rgba(255, 255, 255, 0.2);
        background: #112b4a;
        padding: 0px 10px;
        div {
          width: 56px;
          height: 24px;
          border-radius: 5px;
          opacity: 1;
          background: rgba(255, 255, 255, 0.2);
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
        }
      }

      .item-title {
        color: rgba(255, 255, 255, 0.5);
      }

      & > div {
        width: 50%;
      }
    }
    .right {
      padding-top: 15px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .right-msg {
        width: 100%;
        padding: 10px 20px;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        .right-msg-user {
          width: 90%;
          display: flex;
          justify-content: space-between;
        }
        .right-msg-button {
          margin: 20px 0;
          width: 100%;
          display: flex;
          justify-content: center;
          div {
            width: 70px;
            padding: 6px 20px;
            box-sizing: border-box;
            background: #204085;
            border-radius: 10px;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }
        .right-msg-item {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
          width: 45%;
          margin-right: 20px;
          .right-msg-item-text {
            width: 100%;
            height: 60px;
            border-radius: 10px;
            background: #1d385b;
          }

          .right-msg-item-label {
            width: 70px;
          }
          .right-msg-item-value {
            flex: 1;
          }
        }
      }
      .right-two {
        width: 100%;
        padding: 0 10px;
        box-sizing: border-box;
        height: 500px;
        overflow-y: auto;
        .two-title {
          width: 100%;
          height: 40px;
          border-radius: 10px;
          background: #1d385b;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 10px;
          box-sizing: border-box;
        }
        .right-two-item {
          padding: 2px 0;
          opacity: 0;
          transform: translateY(5px);
          animation: fadeInUp 0.2s ease forwards;
          font-family: monospace;
        }
      }
    }
  }
}

.hui {
  color: #788594;
  display: flex;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.3s ease;
  margin-bottom: 5px;
  line-height: 16px;

  &.fade-in {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
/deep/ .ant-checkbox-wrapper {
  color: #fff;
}
</style>
