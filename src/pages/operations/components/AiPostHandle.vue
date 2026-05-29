<script setup lang="ts">
import DiagnosticSystem from "../modules/DiagnosticSystem.vue"
import SettingAgents from "../modules/SettingAgents.vue"
import AccumulationOfExperience from "../modules/AccumulationOfExperience.vue"
import { useMessageStore } from "~@/stores/messageStore";
const messageStore = useMessageStore();
const data = reactive({
  process: 0,
});
watch(
  () => messageStore.process,
  (newFlag) => {
    data.process = newFlag;
  }
  );
</script>
<template>
    <div class="ai-post-handle">
        <DiagnosticSystem :process="data.process" />
        <SettingAgents :process="data.process" />
        <AccumulationOfExperience :process="data.process" />
    </div>
</template>