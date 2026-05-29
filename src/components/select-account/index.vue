<script setup lang="ts">
import { debounce } from 'lodash-es'
import { ref, useSlots } from 'vue'
import { searchAccountApi } from '@/api/system/account'

defineOptions({
  name: 'SelectAccount',
})

const props = defineProps({ formatOption: Function, params: Object })

const slots = useSlots()

const loading = ref(false)
const options = ref([])

let lastFetchId = 0
// 节流查询
const onSearch = debounce((value = '') => {
  lastFetchId += 1
  options.value = []

  if (value) {
    const fetchId = lastFetchId

    loading.value = true
    searchAccountApi({ ...(props.params || {}), account: value })
      .then((res) => {
        // 保证最新一条数据
        if (fetchId === lastFetchId) {
          options.value
            = (res.data
              && (props.formatOption
                ? props.formatOption(res.data)
                : res.data.map(item => ({
                    label: item.account,
                    value: item.account,
                    ...item,
                  }))))
                  || []
        }
      })
      .finally(() => {
        // 保证最新一条数据
        if (fetchId === lastFetchId) {
          loading.value = false
        }
      })
  }
  else {
    // 清除之前还在请求的接口
    loading.value = false
  }
}, 300)
</script>

<script lang="ts">
export default {
  name: 'UserSelect',
  inheritAttrs: false,
}
</script>

<template>
  <a-select
    placeholder="请输入工号、姓名模糊搜索"
    show-search
    allow-clear
    :show-arrow="false"
    v-bind="$attrs"
    :filter-option="false"
    :options="options"
    :not-found-content="loading ? undefined : null"
    @search="onSearch"
  >
    <template v-if="loading" #notFoundContent>
      <a-spin size="small" />
    </template>
    <template v-for="(item, key, index) in slots" :key="index" #[key]="slotProps">
      <slot :name="key" v-bind="slotProps || {}" />
    </template>
  </a-select>
</template>
