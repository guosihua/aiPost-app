<script setup lang="ts">
import DiagramOne from "../img/diagramOne.png";
import DiagramTwo from "../img/diagramTwo.png";
import DiagramThree from "../img/diagramThree.png";
const data = reactive({
  process: 0,
  diagramPic: DiagramOne,
});
const props = defineProps({
  process: {
    type: Number,
    default: 0,
  },
});
watch(
  () => props.process,
  (newFlag) => {
    data.process = newFlag;
    setTimeout(() => {
      if (newFlag ===2) {
        data.diagramPic = DiagramTwo;
      } else if (newFlag ===4) {
        data.diagramPic = DiagramThree;
      } else if (newFlag === 6) { 
        data.diagramPic = DiagramTwo;
      }
    }, 1000);
    // if (newFlag === 5) {
    // } else if (newFlag === 8) {
    // } else if (newFlag === 12) {
    //   setTimeout(() => {
    //   }, 2000);
    // }
  }
);
</script>

<template>
  <div class="topology-diagram" v-if="data.process > 0">
    <div class="diagram-title"></div>
    <img :src="data.diagramPic" alt="" />
  </div>
</template>

<style lang="less" scoped>
.topology-diagram {
  width: 100%;
  height: 391px;
  background: url("../img/one.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  .diagram-title {
    width: 100%;
    height: 40px;
    background: url("../img/oneTitle.png") no-repeat;
    background-size: 100% 100%;
  }
  img {
    width: 561.09px;
    height: 333.5px;
    margin-top: 7px;
  }
}
</style>
