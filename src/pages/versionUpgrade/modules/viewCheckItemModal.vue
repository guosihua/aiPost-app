<template>
  <a-modal
    v-model:visible="visible"
    title="查看检查项"
    :width="1200"
    :bodyStyle="{ 
      paddingBottom:'8px',
      display: 'flex', 
      flexDirection: 'column',
      height: '100%',
      minHeight: '300px',
      maxHeight: 'calc(100vh - 150px)',
    }"
    :style="{ top: '20px' }"
    @cancel="handleCancel"
    wrapClassName="checkItemModal"
  >
    <div class="modal-content">
      <div class="table-container">
        <a-table
          :dataSource="currentPageData"
          :columns="columns"
          size="small"
          bordered
          row-key="itemCode"  :expanded-row-keys="expandedRowKeys" :showExpandColumn="false"
          :pagination="false"
          >
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key === 'operate'">
              <a-tooltip placement="top" title="详情">
                  <SvgIcon name="查看详情" class="svg-icon" style="width: 18px;height: 18px;cursor: pointer" @click="toggleExpand(record.itemCode)"/>
              </a-tooltip>
            </template>
            <template v-else-if="column.key === 'checkResult'">
              <span v-if="text !== CONFIG.abnormal" :style="{color: text === CONFIG.pass ? 'green' : 'red'}">{{ dealResultCode(text) }}</span>
              <a-tooltip :title="record.msg" placement="top" v-if="text === CONFIG.abnormal">
                <span  :style="{color: 'red'}">{{ dealResultCode(text) }}</span>
              </a-tooltip>
            </template>
            <template v-else-if="column.key === 'itemLevel'">
              <template v-if="dealLevel(text) && record.checkResult !== CONFIG.pass">
                <a-tag :color="dealLevel(text).color" style="border-radius: 4px;">{{ dealLevel(text).label }}</a-tag>
              </template>
              <template v-else>
                --
              </template>
            </template>
          </template>
           <template #expandedRowRender="{ record }">
              <AlarmCategoryInfo
                :item-category="record.itemCategory"
                :get-descript-list="getAlarmDetail"
                :params="getParams(record)"
                :post-data="postData"
                :current-row="record"
                :showEcho="true"
                type="versionUpgrade"
              />
            </template>
        </a-table>
      </div>
      
      <div class="pagination-container">
        <a-pagination
          v-model:current="currentPage"
          :total="total"
          :pageSize="pageSize"
          size="small"
          show-size-changer
          :pageSizeOptions="['10', '20', '50', '100']"
          show-quick-jumper
          show-total
          @change="handlePageChange"
          @showSizeChange="handleSizeChange"
        />
      </div>
    </div>
    <template #footer>
        <a-button key="back" @click="handleCancel">关闭</a-button>
      </template>
  </a-modal>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ToolOutlined } from '@ant-design/icons-vue';
import { getDeviceResult } from '@/api/versionUpgrade/index';
import AlarmCategoryInfo from './AlarmCategoryInfo.vue'
import { useRoute, useRouter } from "vue-router";
import * as CONFIG from '../config.ts';
// 响应式数据
const visible = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const route = useRoute();
const router = useRouter();
const levelOption = ref(CONFIG.levelOption)
const checkResultOption = ref(CONFIG.checkResultOption)
const dealLevel = (text)=> {
  return levelOption.value.find(item=> item.value === text)
}
const dealResultCode = (text)=> {
  return checkResultOption.value.find(item=> item.value === text)?.label
}
function getParams(record) {
  return { resourceCategory: '网络', vendor: '新华三' }
}
const expandedRowKeys = ref([])

function toggleExpand(itemCode) {
  postData.value.itemCode = itemCode;
  // getAlarmDetail(alarmId).then((res) => {
  //   console.log(res)
  // })
  // 控制展开收起的逻辑
  const index = expandedRowKeys.value.indexOf(itemCode)
  console.log(index)

  if (index > -1) {
    expandedRowKeys.value.splice(index, 1)
  }
  else {
    expandedRowKeys.value.push(itemCode)
  }
}

// 模拟数据
const dataSource = ref([]);


const columns = [
  {
    title: '检查项分类',
    dataIndex: 'itemCategory',
    key: 'itemCategory',
    width: 120,
    align: 'center',
  },
  {
    title: '检查项分组',
    dataIndex: 'itemGroup',
    key: 'itemGroup',
    width: 150,
    align: 'center',
  },
  {
    title: '检查项名称',
    dataIndex: 'itemName',
    key: 'itemName',
    align: 'center',
    ellipsis: true
  },
  // {
  //   title: '来源',
  //   dataIndex: 'source',
  //   key: 'source',
  //   width: 100,
  //   align: 'center',
  // },
  {
    title: '告警内容',
    dataIndex: 'alarmContent',
    key: 'alarmContent',
    align: 'center',
    ellipsis: true,
    customRender: ({ value }) =>
      value || '--',
  },
  {
    title: '告警级别',
    dataIndex: 'itemLevel',
    key: 'itemLevel',
    width: 100,
    align: 'center',
  },
  {
    title: '检查结果',
    dataIndex: 'checkResult',
    key: 'checkResult',
    width: 100,
    align: 'center',
  },
  {
    title: '操作',
    dataIndex: 'operate',
    key: 'operate',
    width: 100,
    align: 'center',
  },
];

// 方法
const handlePageChange = (page, pageSize) => {
  currentPage.value = page;
  console.log('页码改变:', page, '每页大小:', pageSize);
};

const handleSizeChange = (current, size) => {
  pageSize.value = size;
  console.log('每页大小改变:', size, '当前页:', current);
};
const currentPageData = computed(() => {
  const source =  dataSource.value;
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return source.slice(start, end);
});
const handleCancel = () => {
  visible.value = false;
};
const postData = ref({})
defineExpose({
  open: (deviceId, stageNameEn) => {
    visible.value = true;
    expandedRowKeys.value = [];
    postData.value = {deviceId,stageNameEn, taskId:route.params.taskId }
    getDeviceResult(deviceId, stageNameEn, route.params.taskId).then(res=> {
      if(res.code === 0) {
        dataSource.value = res?.data?.checkResults || [];
        total.value = dataSource.value.length;
      }
    })
  },
  close: () => {
    visible.value = false;
  }
});
</script>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 300px;
  max-height: calc(100vh - 150px);
}

.table-container {
  flex: 1;
  overflow: auto;
}

.pagination-container {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  background: #fff;
  margin: 0 auto;
}


/* 表头统计数字样式 */
:deep(.ant-table-thead > tr > th .stat-number) {
  font-weight: bold;
  color: #1890ff;
}
</style>
<style>
  .checkItemModal .ant-modal-content .ant-modal-footer {
    text-align: center !important;
  }
</style>