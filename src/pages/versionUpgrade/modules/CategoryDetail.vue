<script setup lang="ts">
import axios from "axios";
const props = defineProps({
  columns: { type: Array, default: () => [] },
  descCol: { type: Number, default: () => 2 },
  getDescriptList: { type: Function, default: () => {} },
  params: { type: Object, default: () => {} },
  currentRow: { type: Object, default: () => {} },
})

const dataSource = ref({})
const loading = ref(false)
function openNewWindow(zhiliaoLogin, token, value) {
  const stapTime = new Date().getTime();
  const win = window.open('about:self', 'iserviceToZhiliao' + stapTime);
  let bodyText = '<html><body>';
  bodyText += '<form action=' + zhiliaoLogin + ' method="get">';
  bodyText += '<input type="hidden" name="token" value="' + token + '" />';
  bodyText += '<input type="hidden" name="url" value="' + value + '" />';
  bodyText += '</form></body></html>';
  win.document.write(bodyText);
  win.document.forms[0].submit();
  win.focus();
}

function linkToUrl(url) {
  window.parent.postMessage(
    {
      type: "JUMP_ZHILIAO", 
      payload: { url }
    },
    '*' 
  );
}
const defaultColumn = [
  {
    key: 'itemCategory',
    label: '检查项分类',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'itemGroup',
    label: '检查项分组',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'itemName',
    label: '检查项名称',
    span: 2,
    tag: 'pre',
  },
]
onMounted(async () => {
  loading.value = true
  if (props.currentRow && Object.keys(props.currentRow).length) {
    dataSource.value = props.currentRow
  }
  else {
    const res = await props.getDescriptList(props.params.alarmId)
    if (res?.data) {
      const data = res.data[0] || {}
      dataSource.value = data
    }
  }
  loading.value = false
})
</script>

<script lang="ts">
export default {
  name: 'CategoryDetail',
}
</script>

<template>
  <a-spin :spinning="loading" tip="数据加载中...">
    <a-descriptions
      size="small"
      style="padding: 0 10px"
      class="descriptions-list"
      :column="descCol"
    >
      <a-descriptions-item
        v-for="(item, index) in props.columns"
        :key="index"
        :label="item.label"
        :span="item.span"
        :class="{'special-label': item.special}"
      >
        <pre v-if="item.tag === 'pre'">{{ dataSource[item.key] || '--' }}</pre>
        <a
          v-else-if="item.link && dataSource[item.key] && dataSource[item.key].indexOf('http') > -1"
          @click="linkToUrl(dataSource[item.key])"
        >
          {{ dataSource[item.key] || '--' }}
        </a>
        <span v-else>{{ dataSource[item.key] || '--' }}</span>
      </a-descriptions-item>
    </a-descriptions>
  </a-spin>
</template>

<style scoped>
.descriptions-list {
  overflow: auto;
}

.descriptions-list :deep(.ant-descriptions-item-label) {
  font-weight: 600;
  text-align: right;
  padding-right: 8px;
  min-width: 120px;
  display: block
}

.descriptions-list :deep(.ant-descriptions-item-label.special-label) {
  text-align: right;
  width: 100px; 
}
</style>
