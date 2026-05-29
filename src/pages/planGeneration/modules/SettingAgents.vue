<script setup lang="ts">
import { useMessageStore } from "@/stores/messageStore";
import { reactive, watch } from "vue";

// 状态管理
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
  visible:true,
  message: '节点10.0.1.156接口XG1/2/0/25出方向放行了所有vlan，建议仅放行业务需要的vlan 10、20以减少出方向广播报文，已生成修改命令：',
  text:[
    {id:1,text:'system-view'},
    {id:2,text:'interface Ten-GigabitEthernet 1/2/0/25'},
    {id:3,text:'undo port trunk permit vlan 1 to 9'},
    {id:4,text:'undo port trunk permit vlan 11 to 19'},
    {id:5,text:'undo port trunk permit vlan 21 to 4094'},
    {id:6,text:'quit'},
  ]
});

// 监听流程变化
watch(() => props.processNumber, (val) => { 
    setTimeout(() => {
        data.processNumber = val;
    }, 1000);
});

// 确认处理
const sure = () => {
  messageStore.setProcess(12);
  messageStore.setProcessItem(6);
};
</script>

<template>
  <div class="setting-agent" v-if="data.processNumber>=11 && data.processNumber<12">
    <div class="setting-agent-title"></div>
    <div class="setting-agent-message">
        <div>{{ data.message }}</div>
        <div class="setting-agent-message-text">
            <div v-for="value in data.text" :key="value.id">
                {{ value.text }}
            </div>
        </div>
        <div>上述命令不会对设备运行产生影响。</div>
    </div>
    <div class="setting-agent-button">
        <div>取消</div>
        <div @click="sure">确定下发</div>
    </div>
  </div>
  <div class="setting-agent-two" v-else-if="data.processNumber>=12 && data.processNumber<13">
    <div class="setting-agent-two-title"></div>
    <div class="setting-agent-two-message">
        <div>节点10.0.1.156接口XG1/2/0/25出方向放行了所有vlan，建议仅放行业务需要的vlan 10、20以减少出方向广播报文，命令已下发成功！</div>
    <div class="setting-agent-two-message-text">
        <div>#</div>
        <div>interface Ten-GigabitEthernet1/2/0/25</div>
        <div>undo port trunk permit vlan 1</div>
        <div>port trunk permit vlan 10 20</div>
        <div>#</div>
    </div>
        <div>上述命令不会对设备运行产生影响。</div>
    </div>
  </div>
  <div class="setting-agent-seven" v-else-if="data.processNumber>=13">
    <div class="setting-agent-seven-title"></div>
     <div class="setting-agent-seven-message">
        <div>节点10.0.1.156接口XG1/2/0/25出方向放行了所有vlan，建议仅放行业务需要的vlan 10、20以减少出方向广播报文，命令已下发成功！</div>
    <div class="setting-agent-seven-message-text">
        <div>#</div>
        <div>interface Ten-GigabitEthernet1/2/0/25</div>
        <div>undo port trunk permit vlan 1</div>
        <div>port trunk permit vlan 10 20</div>
        <div>#</div>
    </div>
        <div>上述命令不会对设备运行产生影响。</div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.setting-agent {
    width: 100%;
    height: 340px;
    background: url('../img/handleTwo.png') no-repeat;
    background-size: 100% 100%;
    color: #fff;
    display: flex;
    flex-direction: column;
    margin-top: 10px;
    font-size: 14px;
    .setting-agent-title {
        width: 100%;
        height: 40px;
        background: url('../img/handleTwoTitle.png') no-repeat;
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
        background: #081F3B;
        padding: 10px;
        box-sizing: border-box;
        color: #9E9E9E;
        line-height: 20px;
        margin: 5px 0;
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
            width: 48px;
            height: 30px;
            border-radius: 5px;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        &>div:nth-child(1) {
            background: rgba(255, 255, 255, 0.15);
        }&>div:nth-child(2) {
            width: 70px;
           background: #1677FF;
        }
    }
}
.setting-agent-two {
    width: 100%;
    height: 693px;
    background: url('../img/handleFour.png') no-repeat;
    background-size: 100% 100%;
    margin-top: 30px;
    font-size: 14px;
    box-sizing: border-box;
    .setting-agent-two-title {
        width: 100%;
        height: 40px;
        background: url('../img/handleTwoTitle.png') no-repeat;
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
background: #081F3B;
color: #9E9E9E;
box-sizing: border-box;
margin:20px 0 15px 0;
        }
    }
}
.setting-agent-seven {
    width: 100%;
    height: 403px;
     background: url('../img/handleSix.png') no-repeat;
    background-size: 100% 100%;
    margin: 20px 0;
    font-size: 14px;
    color: #fff;
    .setting-agent-seven-title {
        width: 100%;
        height: 40px;
        background: url('../img/handleTwoTitle.png') no-repeat;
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
background: #081F3B;
color: #9E9E9E;
box-sizing: border-box;
margin:20px 0 15px 0;
        }
    }
}
</style>