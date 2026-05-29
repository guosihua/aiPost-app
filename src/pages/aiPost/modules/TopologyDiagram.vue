<script setup lang="ts">
import DiagramOne from "../img/diagramOne.png";
import DiagramTwo from "../img/diagramTwo.png";
import DiagramThree from "../img/diagramThree.png";
import topologyCom from './topologyCom.vue';
import { useMessageStore,useAiDataStore } from "@/stores/messageStore";
const messageStore = useMessageStore();

const aiDataStore = useAiDataStore();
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
const topologyData = ref({});
// 监听 store 中的 console 数据变化
watch(
  () => aiDataStore.topologyData.length,
  (newVal, oldVal) => {
    if(newVal && newVal > oldVal){
      console.log(newVal, oldVal, '拓扑图数据变化')
      topologyData.value = aiDataStore.latestTopologyData?.message || {};
      console.log(topologyData.value, aiDataStore)
    }
  },
  { deep: true }
);
function findClosestPreviousStep(data, currentStep) {
  let closest = null;
  let maxStep = -Infinity;
  
  for (const item of data) {
    if (item.currentStep <= currentStep && item.currentStep > maxStep) {
      maxStep = item.currentStep;
      closest = item;
    }
  }
  
  return closest;
}
watch(
  ()=> aiDataStore.selectCurrentStep,
  (newVal, oldVal)=> {
    console.log(newVal, oldVal)
    if(newVal) {
      topologyData.value = findClosestPreviousStep(aiDataStore.topologyData,newVal)?.message;
      console.log(1111,topologyData.value)
    }
  },
  {immediate: true}
)
watch(
  () => messageStore.process,
  (val) => {
    data.process = Number(val);
  }
);
</script>

<template>
  <div class="topology-diagram" v-if="data.process > 0">
    <div class="diagram-title"></div>
    <topologyCom :topologyData="topologyData"/>
  </div>
</template>

<style lang="less" scoped>
.topology-diagram {
  width: 100%;
  flex: 1;
  background: url("../img/one.png") no-repeat;
  background-size: 100% 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  .diagram-title {
    width: 100%;
    height: 40px;
    background: url("../img/oneTitle2.png") no-repeat;
    background-size: 100% 100%;
  }
  img {
    width: 561.09px;
    height: 333.5px;
    margin-top: 7px;
  }
}
</style>
