<script setup lang="ts">
import { message } from 'ant-design-vue'
import copy from '@/utils/copy-to-clipboard'
import { getCheckItemResult } from '@/api/versionUpgrade/index';
const props = defineProps({
  postData: { type: Object, default: () => {} },
})

const tableData = ref([])
const cmdEchoData = ref([])
const loading = ref(false)
const cmdEchoSpin = ref(false)
const columns = ref([])
const cmdEchoColumns = reactive([
  {
    title: '命令',
    dataIndex: 'command',
    width: 200,
  },
  {
    title: '命令回显',
    dataIndex: 'echo',
  },
])
function handleCopy(text) {
  copy(text)
  message.success('复制成功！')
}
async function handleCheckData() {
  // 检查数据
  loading.value = true
  const res = await getCheckData(props.postData?.alarmId)
  if (res?.data) {
    const data = res.data || []
    let len = 0
    let columnsKey = {}
    data.forEach((item) => {
      const itemLength = Object.keys(item).length
      if (itemLength > len) {
        len = itemLength
        columnsKey = item
      }
    })
    columns.value = Object.keys(columnsKey).map(m => ({
      title: m,
      dataIndex: m,
      customHeaderCell: () => ({ style: { whiteSpace: 'nowrap', width: '80px' } }),
      customCell: () => ({ style: { minWidth: '80px', maxWidth: '400px' } }),
    }))
    tableData.value = res.data || []
  }
  loading.value = false
}
async function handleCmdData() {
  // 命令回显
  cmdEchoSpin.value = true
  let { deviceId, stageNameEn, taskId, itemCode } = props.postData;
  const cmdRes = await getCheckItemResult(deviceId, stageNameEn, taskId, itemCode)
  if (cmdRes?.data) {
    const newData = cmdRes?.data?.cmdResults || {}
    const cmdData = []
    for (const i in newData) {
      cmdData.push({
        command: i,
        echo: newData[i],
      })
    }
    cmdEchoData.value = cmdData
  }
  cmdEchoSpin.value = false
}
onMounted(() => {
  // handleCheckData()
  handleCmdData()
})
</script>

<script lang="ts">
export default {
  name: 'CategoryTable',
}
</script>

<template>
  <div style="margin-left: 40px">
    <!-- <div v-if="columns.length > 0">
      <p class="item-label">
        检查数据：
      </p>
      <a-table
        :data-source="tableData"
        class="ant-table-striped tableStyle"
        :columns="columns"
        size="small"
        :pagination="false"
        row-key="alarmId"
        bordered
      >
        <template #bodyCell="{ text }">
          <div
            :style="{
              color: text && text.alarm ? 'red' : '#515a6e',
              fontWeight: text && text.alarm ? '600' : '400',
            }"
          >
            {{ (text && text.value) || '--' }}
          </div>
        </template>
      </a-table>
    </div> -->
    <div style="margin-top: 12px">
      <p class="item-label">
        命令回显：
      </p>
      <a-table
        :data-source="cmdEchoData"
        class="ant-table-striped tableStyle"
        :columns="cmdEchoColumns"
        size="small"
        :pagination="false"
        row-key="alarmId"
        bordered
      >
        <template #bodyCell="{ column, text }">
          <template v-if="['echo'].includes(column.dataIndex)">
            <a-space
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <!-- <template #split>
                <a-divider type="vertical" />
              </template> -->
              <a-typography-paragraph
                :ellipsis="{ rows: 2, expandable: true, symbol: '更多' }"
                :content="text || '暂无数据'"
                style="
                  white-space: pre;
                  overflow: auto;
                  min-height: 20px;
                  max-height: 300px;
                  width: 880px;
                  margin-bottom: 0;
                "
              />
              <!-- <a-button size="small" @click="handleCopy(text)">
                复制
              </a-button> -->
              <SvgIcon name="复制4" style="width: 18px;height: 18px" @click="handleCopy(text)"/>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </div>
</template>

<style scoped>
.item-label {
  font-weight: 600;
  margin-left: 10px;
  color: rgba(51, 51, 51, 0.88);
}
.check-table,
.cmd-table {
  margin: 10px;
}
</style>
