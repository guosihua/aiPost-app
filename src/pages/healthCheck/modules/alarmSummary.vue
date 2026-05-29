<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { EyeOutlined } from '@ant-design/icons-vue'
import { Empty } from 'ant-design-vue'
import * as CONFIG from '../config'
import AlarmCategoryInfo from './AlarmCategoryInfo.vue'

const { columnObj, tableData, devType, secondScene, deviceType } = defineProps({
  columnObj: {
    type: Object,
    required: true,
  },
  tableData: {
    type: Object,
    required: true,
  },
  devType: { // 设备类型
    type: String,
    required: true,
  },
  secondScene: { // 第二分析场景
    type: String,
    required: true,
  },
  deviceType: { // 点击左侧设备的类型   用于区分解决方案中的网络设备
    type: String,
    required: true,
  },
})
const itemCategoryMap = {
  nais: '技术公告扫描',
  issue: '已知问题排查',
}
const simpleImage = Empty.PRESENTED_IMAGE_SIMPLE

const activeKey = ref([])
const tabNameOptions = CONFIG.tabNameOptions
// 技术公告扫描
const columns = [
  {
    title: '技术公告名称',
    dataIndex: 'technicalName',
    key: 'technicalName',
  },
  {
    title: '技术公告级别',
    dataIndex: 'technicalLevel',
    key: 'technicalLevel',
  },
  {
    title: '公告类别',
    dataIndex: 'noticeType',
    key: 'noticeType',
  },
  {
    title: '查看详情',
    key: 'view',
    align: 'center',
  },
]
const data = ref<array>([{
  id: 1,
  technicalName: '名称',
  technicalLevel: '技术公告级别',
  noticeType: '公告类别',
}])
// 硬件信息扫描
const hardwareInfoColumns = [
  {
    title: '检查项分组',
    dataIndex: 'groupItem',
    key: 'groupItem',
  },
  {
    title: '检查项名称',
    dataIndex: 'groupItemName',
    key: 'groupItemName',
  },
  {
    title: '检查结论',
    dataIndex: 'inspectionConclusion',
    key: 'inspectionConclusion',
  },
  {
    title: '处理建议',
    dataIndex: 'dealSuggestion',
    key: 'dealSuggestion',
  },
  {
    title: '告警类型',
    dataIndex: 'alarmType',
    key: 'alarmType',
  },
  {
    title: '查看详情',
    key: 'view',
    align: 'center',
  },
]
const hardwareInfoData = ref([{
  id: 1,
  groupItem: '检查项分组',
  groupItemName: '检查项名称',
  inspectionConclusion: '检查结论',
  dealSuggestion: '处理建议',
  alarmType: '告警类型',
}])
const flag = ref(false) // 用来标识是展开还是收起
function allCollapse() {
  activeKey.value = flag.value ? Object.keys(tableData) : []
  flag.value = !flag.value
}
const expandedRowKeys = ref([])

function toggleExpand(id) {
  // 控制展开收起的逻辑
  const index = expandedRowKeys.value.indexOf(id)
  if (index > -1) {
    expandedRowKeys.value.splice(index, 1)
  }
  else {
    expandedRowKeys.value.push(id)
  }
}

function getPostData(record) {
  // const { resourceSn, taskSn } = record
  // return { itemCode: props.itemCode, resourceSn, taskSn }
  return {}
}
function getItemCategory(record) {
  return record.itemCategory || '其他'
}
function getParams(record) {
  // console.log(itemCategoryMap[record.itemCategory] || '其他')

  return { itemCategory: record.itemCategory, resourceCategory: devType, secondScene, deviceType }
}
onMounted(() => {
  if (columns.setUpdateStatus) {
    columns.setUpdateStatus(updateStatus)
  }
  if (Object.keys(tableData)?.length) {
    activeKey.value = [Object.keys(tableData)[0]]
    flag.value = true
  }
})
</script>

<script lang="ts">
export default {
  name: 'AlarmSummary',
}
</script>

<template>
  <div>
    <template v-if="Object.keys(tableData)?.length">
      <div style="text-align: right;margin-bottom: 10px;">
        <a-button @click="allCollapse">
          {{ flag ? '全部展开' : '全部折叠' }}
        </a-button>
      </div>
      <a-collapse v-model:active-key="activeKey">
        <a-collapse-panel v-for="(item, index) in tableData" :key="index" :header="index">
          <a-table :data-source="tableData[index]" :columns="columnObj[index]" size="small" :pagination="false" class="tableCom" :expanded-row-keys="expandedRowKeys" :show-expand-column="false" row-key="id" :scroll="index === '已知问题排查' ? { x: 'max-content' } : undefined">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'view'">
                <a-tooltip placement="top" title="查看">
                  <EyeOutlined @click="toggleExpand(record.id)" />
                </a-tooltip>
              </template>
            </template>
            <!-- <template #expandedRowRender="{ record }">
              <template
                v-if="expandedRowKeys.includes(record.id) && index !== 'nais'"
              >
                <div class="suggest-box">
                  <span class="table-title">检查要求：</span>
                  <pre>{{ record.itemRequirement || '--' }}</pre>
                </div>

                <div class="suggest-box">
                  <span class="table-title">检查结论：</span>
                  <pre>{{ record.summaryInfo || '--' }}</pre>
                </div>
                <div class="suggest-box">
                  <span class="table-title">告警内容：</span>
                  <pre>{{ record.content || '--' }}</pre>
                </div>
                <div class="suggest-box">
                  <span class="table-title">处理建议：</span>
                  <pre>{{ record.suggestion || '--' }}</pre>
                </div>
              </template>
              <template
                v-if="expandedRowKeys.includes(record.id) && index === 'nais'"
              >
                <div class="suggest-box1">
                  <span class="table-title">KMS-ID：</span>
                  <pre>{{ record.kmsid || '--' }}</pre>
                </div>

                <div class="suggest-box1">
                  <span class="table-title">技术公告内容：</span>
                  <pre>{{ record.itemRequirement || '--' }}</pre>
                </div>
                <div class="suggest-box1">
                  <span class="table-title">方案建议：</span>
                  <pre>{{ record.suggestion || '--' }}</pre>
                </div>
              </template>
            </template> -->
            <template #expandedRowRender="{ record }">
              <AlarmCategoryInfo
                :item-category="getItemCategory(record)"
                :get-descript-list="getAlarmDetail"
                :params="getParams(record)"
                :post-data="getPostData(record)"
                :current-row="record"
                type="analyze"
              />
            </template>
          </a-table>
        </a-collapse-panel>
      </a-collapse>
    </template>
    <template v-else>
      <a-empty :image="simpleImage" />
    </template>
  </div>
</template>

<style scoped>
.title {
  margin-bottom: 12px;
  color: #7f7f7f;
}
.tableCom {
  margin-bottom: 30px;
}

.suggest-box,.suggest-box1 {
  display: flex;
  align-items: baseline;
  /* font-size: 12px; */
}
.suggest-box span:first-child {
  width: 60px;
  font-weight: 600;
}
.suggest-box1 span:first-child {
  width: 100px;
  font-weight: 600;
}
.suggest-box pre {
  width: calc(100% - 60px);
}
.suggest-box1 pre {
  width: calc(100% - 100px);
}
.collapse-table-describe li:first-child {
  justify-content: space-between;
}
.table-title {
  color: #2d2d2d;
  text-align: justify;
  display: inline-block;
  -moz-text-align-last: justify;
  text-align-last: justify;
  white-space: nowrap;
  font-weight: 600;
}
pre {
  white-space: pre-wrap;
  font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif,'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol','Noto Color Emoji';
  margin: 0
}
</style>
