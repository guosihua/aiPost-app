<script lang="ts" setup>
import { computed, defineEmits, defineProps } from 'vue'

const propsData = withDefaults(
  defineProps<{
    total: number
    selectedNum: number
    current: number
    pageSize: number
    pageSizeOptions?: string[]
    isShowSelect?: boolean
  }>(),
  {
    total: 0,
    selectedNum: 0,
    current: 1,
    pageSize: 10,
    pageSizeOptions: () => ['10', '20', '50', '100'],
    isShowSelect: true,
  },
)

const emit = defineEmits(['clearSelect', 'getData', 'update:current', 'update:pageSize'])

// 点击清空选择
function clickClearSelect() {
  emit('clearSelect')
}

// 当前页的计算属性
const currentPage = computed({
  get: () => propsData.current,
  set: (val: number) => emit('update:current', val),
})

// 每页条数的计算属性
const pageSize = computed({
  get: () => propsData.pageSize,
  set: (val: number) => emit('update:pageSize', val),
})

let isPageSizeChange = false // 区分条数变更还是页码变更

// 改变页码或分页大小
function onShowSizeChange(page: number, pageSize: number) {
  console.log(page, pageSize)
  isPageSizeChange = true
  currentPage.value = 1 // 重置为第一页
  emit('getData')
}

function paginationChange(page: number, pageSize: number) {
  console.log(page, pageSize)
  if (isPageSizeChange) {
    // 如果是由每页条数变化引起的页码变化，忽略此次事件
    isPageSizeChange = false // 重置标记
    return
  }
  emit('getData') // 通知父组件获取数据
}
</script>

<template>
  <div class="pagination">
    <div class="paginationText">
      <span>总计：{{ total }}</span>
      <template v-if="isShowSelect">
        <span style="margin-left: 10px;">已选择：{{ selectedNum }}</span>
        <a-button type="link" style="text-decoration: underline;" @click="clickClearSelect">
          清空选择
        </a-button>
      </template>
    </div>
    <a-pagination
      v-model:current="currentPage"
      v-model:page-size="pageSize"
      :page-size-options="pageSizeOptions"
      :total="total"
      show-size-changer
      show-quick-jumper
      size="small"
      v-bind="$attrs"
      @show-size-change="onShowSizeChange"
      @change="paginationChange"
    >
      <!-- <template #buildOptionText="props">
        <span v-if="props.value !== '50'">{{ props.value }}条/页</span>
        <span v-else>全部</span>
      </template> -->
    </a-pagination>
  </div>
</template>

<style lang="less" scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.paginationText .ant-btn-link span) {
  text-decoration: underline;
}
.paginationText {
  margin-right: 4px
}
.pagination  /deep/  ul.ant-pagination li {
  margin: 0 2px !important
}
</style>
