<script setup lang="ts">
import finPic from "../img/finPic.png";
import { ref, reactive, watch } from "vue";
import { useMessageStore } from "@/stores/messageStore";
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
});
watch(() => props.process, (val) => { 
  setTimeout(() => {
    data.process = val;
  }, 4000);
});
let xiafaFlag = ref(false);
const xiafa = () => {
  xiafaFlag.value = true
  setTimeout(() => {
  xiafaFlag.value = false
  messageStore.setProcessItem(2);
  data.process = 2
  }, 1000);
};
</script>

<template>
  <div class="accumulation-of-experience" v-if="data.process>0">
    <img :src="finPic" alt="">
    <div class="button" @click="xiafa"></div>
    <div class="box" v-if="xiafaFlag">
      <a-spin />
    </div>
    <div class="xiafatext" v-if="data.process == 2">下发成功</div>
  </div>
</template>

<style lang="less" scoped>
.accumulation-of-experience {
  width: 100%;
  height: 570px;
  color: #fff;
  display: flex;
  flex-direction: column;
  position: relative;
  .box {
    position: absolute;
    width: 100%;
    height: 103%;
    background: #000;
    opacity: 0.5;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .button {
    width: 76px;
height: 30px;
    position: absolute;
    right: 10px;
    bottom: 10px;
    cursor: pointer;
  }
  .xiafatext {
    position: absolute;
    left: 10px;
    bottom: 70px;
    font-size: 16px;
    color: #FFE646;
    font-size: 14px;
    font-weight: 700;
  }
}
</style>