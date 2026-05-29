<script setup lang="ts">
import { reactive, onMounted } from "vue";
import { useMessageStore } from "@/stores/messageStore";
import TopologyDiagram from "../modules/TopologyDiagram.vue";
import Process from "../modules/Process.vue";
import Agent from "../modules/Agent.vue";

const messageStore = useMessageStore();

const data = reactive({
  processNumber: 0,
  process:0,
  components: [
    { component: TopologyDiagram, key: 'topology' },
    { component: Process, key: 'process' },
    { component: Agent, key: 'agent' }
  ]
});

watch(
  () => messageStore.messageProcess,
  (newFlag, oldFlag) => {
    data.processNumber = newFlag;
  }
);
watch(
  () => messageStore.process,
  (newFlag, oldFlag) => {
    data.process = newFlag;
  }
);

onMounted(() => {});
</script>

<template>
  <div class="ai-post-content-box">
     <component 
      v-for="(item, index) in data.components"
      :key="item.key"
      :is="item.component"
      :processNumber="data.processNumber"
      :process="data.process"
    />
  </div>
</template>
