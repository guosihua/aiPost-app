<script setup lang="ts">
import { computed } from "vue"
import { useGenerationStore } from "@/stores/generationStore"
import AiPostMessage from "./components/AiPostMessage.vue"
import AiPostContent from "./components/AiPostContent.vue"
import AiPostHandle from "./components/AiPostHandle.vue"

const messageStore = useGenerationStore()

// 在设备清单上传后开始方案生成时（process 21）就显示内容和处理组件
const showContentAndHandle = computed(() => {
  return messageStore.messageProcess >= 21
})

</script>
<template>
    <div class="ai-post-box">
        <AiPostMessage />
        <AiPostContent v-if="showContentAndHandle" />
        <AiPostHandle v-if="showContentAndHandle" />
    </div>
</template>
<style lang="less" scoped>
    .ai-post-box {
        width: 100%;
        height: 100%;
        display: flex;
        background:  url('./img/bgc.png') no-repeat;
        background-size: 100% 100%;
        font-size: 16px;
        &>div {
            height: 100%;
        }
        &>div:nth-child(1) {
            width: 460px;
        }
        &>div:nth-child(2) {
            // flex: 1;
            margin: 0 23px;
            padding: 20px 0;
            box-sizing: border-box;
        }
        &>div:nth-child(3) {
            width: 330px;
        }
    }
</style>