<template>
  <a-modal
    v-model:visible="visible"
    title="检查项对比"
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
          :dataSource="dataSource"
          :columns="columns"
          :pagination="false"
          size="small"
          bordered
        >
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key === 'upgradeBeforeResult' || column.key === 'upgradeAfterResult'">
              <!-- <span @click="openDetailModal(record)" style="color: red">{{ text }}</span> -->
              <span v-if="text !== '--'" :style="{color: text === '通过' ? 'green' : 'red','text-decoration': 'underline',cursor: 'pointer'}" @click="openDetailModal(record, column.key)">{{ dealResult(record, column.key) }}</span>
              <span v-else>{{ text }}</span>
            </template>
            <!-- <template v-else-if="column.key === 'upgradeAfterResult'">
              <span @click="openDetailModal(record)">{{ text }}</span>
            </template> -->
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
  <a-modal  v-if="open" v-model:open="open" title="详情" style="top: 20px" width="1200px" :bodyStyle="{ maxHeight: 'calc(100vh - 150px)','overflow-y': 'auto'}">
  <!-- 软件的暂不显示命令回显和检查数据 -->
    <AlarmCategoryInfo
          :item-category="currentCheckItemInfo.itemCategory"
          :get-descript-list="getAlarmDetail"
          :params="getParams(currentCheckItemInfo)"
          :post-data="postData"
          :current-row="currentCheckItemInfo"
          :showEcho="true"
          type="versionUpgrade" 
          />
            <template #footer>
              <a-space>
                <a-button type="primary" @click="open = false">
                  关闭
                </a-button>
            </a-space>
          </template>
  </a-modal>
</template>

<script setup>
import { ref, computed } from 'vue';
import AlarmCategoryInfo from './AlarmCategoryInfo.vue'
import { getCheckItemResult, checkItemCompare } from '@/api/versionUpgrade/index';
import { useRoute, useRouter } from "vue-router";
import * as CONFIG from '../config.ts';
// 响应式数据
const visible = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const route = useRoute();
const router = useRouter();
const dataSource = ref([]);

const stage1Stats = ref('');

const stage2Stats = ref('');

const dealResult = (record, key)=> {
  let levelKey = key === 'upgradeBeforeResult' ? 'upgradeBeforeLevel' : 'upgradeAfterLevel';
  if(record[key] === '通过' || record[key] === '--') {
    return record[key]
  } else {
    return CONFIG.levelOption.find(item=> item.value === record[levelKey])?.label
  }
}

// 表格列定义 - 带统计功能
const columns =computed(()=>  [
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
    width: 180,
    align: 'center',
  },
  // {
  //   title: '来源',
  //   dataIndex: 'source',
  //   key: 'source',
  //   width: 100,
  //   align: 'center',
  // },
  {
    title: '升级前业务检查结果',
    key: 'upgradeBefore',
    align: 'center',
    children: [
      {
        title: `${stage1Stats.value}`,
        key: 'upgradeBeforeResult',
        dataIndex: 'upgradeBeforeResult',
        width: 120,
        align: 'center',
        // customRender: () => ({
        //   props: { colSpan: 2 }
        // })
      },
    ],
  },
  {
    title: '升级后业务检查结果',
    key: 'upgradeAfter',
    align: 'center',
    children: [
      {
        title: `${stage2Stats.value}`,
        key: 'upgradeAfterResult',
        dataIndex: 'upgradeAfterResult',
        width: 120,
        align: 'center',
        // customRender: () => ({
        //   props: { colSpan: 2 }
        // })
      },
    ],
  },
]);

// 方法
const handlePageChange = (page, pageSize) => {
  currentPage.value = page;
  console.log('页码改变:', page, '每页大小:', pageSize);
};

const handleSizeChange = (current, size) => {
  pageSize.value = size;
  console.log('每页大小改变:', size, '当前页:', current);
};
const handleCancel = () => {
  visible.value = false;
};
const open = ref(false)
const deviceId = ref()
const postData = ref({})
const currentCheckItemInfo = ref({})
const currentItemCode = ref('')
const openDetailModal = (record, key)=> {
  console.log(postData.value)
  currentItemCode.value = record.itemCode;
  postData.value.itemCode = record.itemCode;
  let checkStageNameEn = key === 'upgradeBeforeResult' ? CONFIG.preBusinessCheck : CONFIG.sufBusinessCheck
  postData.value.stageNameEn = checkStageNameEn;
  getCheckItemResult(deviceId.value,checkStageNameEn, route.params.taskId, record.itemCode).then(res=> {
    open.value = true;
    if(res.code === 0) {
      currentCheckItemInfo.value = res?.data?.checkResultInfo || {};
      // currentCheckItemInfo.value.cmdResult = res?.data?.cmdResult || {}
    } else {
      currentCheckItemInfo.value = {}
    }
  })
}

function getParams(record) {
  return { resourceCategory: '网络', vendor: '新华三' }
}
defineExpose({
  open: (record) => {
    visible.value = true;
    deviceId.value = record.id;
    postData.value = {deviceId: deviceId.value, taskId:route.params.taskId }
    checkItemCompare(deviceId.value, route.params.taskId).then(res=> {
      console.log(route.params.taskId)
      if(res.code === 0) {
        dataSource.value = res.data.map(item=> {
          let { itemName, itemGroup, itemCode, itemCategory, checkItemInfos } = item;
          let upgradeBeforeInfo = checkItemInfos.find(item=> item.stageNameEn === CONFIG.preBusinessCheck);
          let upgradeAfterInfo = checkItemInfos.find(item=> item.stageNameEn === CONFIG.sufBusinessCheck);
          stage1Stats.value = upgradeBeforeInfo.checkResultDesc;
          stage2Stats.value = upgradeAfterInfo.checkResultDesc;
          console.log(stage1Stats.value)
          return {
            itemName, itemGroup, itemCode, itemCategory,
            // upgradeBeforeResult: upgradeBeforeInfo?.itemResult === '通过' ? '通过' : upgradeBeforeInfo.itemLevel,
            // upgradeAfterResult: upgradeAfterInfo?.itemResult === '通过' ? '通过' : upgradeBeforeInfo.itemLevel,
            upgradeBeforeResult: upgradeBeforeInfo?.itemResult,
            upgradeAfterResult: upgradeAfterInfo?.itemResult,
            upgradeBeforeLevel: upgradeBeforeInfo?.itemLevel,
            upgradeAfterLevel: upgradeAfterInfo?.itemLevel,
          }
        })
        console.log(dataSource.value)
        total.value = res?.data.length || 0
      } else {
        dataSource.value = [];
        total.value = 0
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
  overflow: hidden;
}

.pagination-container {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  background: #fff;
  margin: 0 auto;
}

/* :deep(.ant-table-thead > tr > th) {
  text-align: center;
}

:deep(.ant-table-tbody > tr > td) {
  text-align: center;
} */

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