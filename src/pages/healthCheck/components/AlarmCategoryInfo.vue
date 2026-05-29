<script setup lang="ts">
import { getColumns } from './columnConfig.ts'
import CategoryTable from './CategoryTable.vue'
import CategoryDetail from './CategoryDetail.vue'

const props = defineProps({
  itemCategory: { type: String, default: () => '' },
  getDescriptList: { type: Function, default: () => {} },
  params: { type: Object, default: () => {} },
  postData: { type: Object, default: () => {} },
  currentRow: { type: Object, default: () => {} },
  type: { type: String, default: () => '' },
  // 展示命令回显和检查数据表格
  showEcho: { type: Boolean, default: false },
})
const columns = ref(getColumns(props.itemCategory, props.params.resourceCategory, props.type, props.params.secondScene, props.params.deviceType, props.params.vendor))
// const showTable = ref(isShow(props.itemCategory, props.params.resourceCategory));
</script>

<script lang="ts">
export default {
  name: 'AlarmCategoryInfo',
}
</script>

<template>
  <div class="alarm-category-info">
    <CategoryDetail
      :params="props.params"
      :columns="columns"
      :current-row="props.currentRow"
      :get-descript-list="props.getDescriptList"
    />
    <!-- <CategoryTable v-if="props.showEcho" :post-data="props.postData" /> -->
  </div>
</template>

<style scoped>
.alarm-category-info :deep(pre) {
  margin: 0px;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
}
</style>
