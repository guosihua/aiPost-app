<script setup lang="ts">
import onePic from "../img/onePic.png";
import twoPic from "../img/twoPic.png";
import threePic from "../img/threePic.png";
import { useMessageStore } from "@/stores/messageStore";
import { reactive, watch } from "vue";
// 主要响应式数据
const messageStore = useMessageStore();
const data = reactive({
  processNumber: 0,
  sixMessage: "",
  process: 0,
  index: 0,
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
    if (newFlag == 1) {
     let timer= setInterval(() => {
        data.index++
        if (data.index==3) {
          clearInterval(timer)
        }
      }, 1000);
    }
    
  }
);

</script>

<template>
  <div class="process" >
    <div class="process-title"></div>
    <div class="process-content">
      <img v-if="data.index>=1" :src="onePic" alt="">
      <img v-if="data.index>=2" style="margin: 20px 0" :src="twoPic" alt="">
      <img v-if="data.index>=3" :src="threePic" alt="">
    </div>
  </div>
</template>

<style lang="less" scoped>
.process {
  width: 100%;
  height: 990px;
  background: url("../img/riskCPic.png") no-repeat;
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
    background: url("../img/fengxian.png") no-repeat;
    background-size: 100% 100%;
  }
  .process-content {
    width: 100%;
    flex: 1;
    padding:20px;
  }
}
</style>
