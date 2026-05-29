<script setup>
import UpgradeTask from './components/upgradeTask.vue'
import TemplateList from './modules/template-list.vue'

const props = defineProps({
  tabKey: { type: String, required: false },
})

const tabList = [
  { key: 'upgradeTask', tab: '版本升级任务', components: UpgradeTask, componentProps: { } },
  { key: 'template', tab: '模板管理', components: TemplateList, componentProps: { } },
]
const activeKey = ref(props.tabKey || tabList[0].key)
</script>

<template>
  <div class="custom-component">
    <div class="tab-container">
      <a-tabs
        v-model:active-key="activeKey"
        size="large"
        :style="{ background: '#fff' }"
      >
        <a-tab-pane v-for="item in tabList" :key="item.key" :tab="item.tab">
          <div class="tab-content">
            <component
              :is="item.components"
              v-if="activeKey === item.key"
              v-bind="item.componentProps"
            />
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </div>
</template>

<style scoped>
.custom-component {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #fff;
}

.tab-container {
  flex: 1;
  background: #fff;
  border-radius: 4px;
  padding: 0 16px;
}

.tab-content {
  /* padding: 16px 0; */
  min-height: 200px;
}
</style>
