<script lang="ts" setup>
import { onMounted, ref, onBeforeUnmount } from 'vue'
import { alalyzeDeviceList } from '@/api/healthChcek/index.ts'
import newPagination from '@/components/newpagination/index.vue'

const { taskId } = defineProps({
  taskId: {
    type: Number,
    required: true,
  },
})
const emit = defineEmits(['getRightDetail', 'openLoaidng'])

const data = ref<array>([])
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const activeTab = ref('all');
const search = ref('');
const clickUuid = ref<string>('')
let timer = null;
function changeKeyWord(e) {
  console.log(e.target.value)
  clearTimeout(timer); // 清除之前的计时器
  timer = setTimeout(() => {
      getDevTableData('search')
  }, 300);
}
function viewDeviceDetail(record) {
  clickUuid.value = record.uuid
  emit('getRightDetail', record, data.value)
}

function getDevTableData(type) {
  const postData = {
    search: search.value,
    page: {
      pageNum: currentPage.value,
      size: pageSize.value,
    },
    taskId,
    alarm: activeTab.value === 'all' ? '' : 'alarm'
  }
  emit('openLoaidng')
  alalyzeDeviceList(postData).then((res) => {
    if (res.code === 0) {
      data.value = res?.data?.content || []
      total.value = res?.data?.totalElements || 0
      if (type !== 'search' && data.value.length) {
        viewDeviceDetail(data.value[0])
      }
    }
  }).catch(() => {
    data.value = []
    total.value = 0
  })
}
const selectTab = (type)=> {
  activeTab.value = type;
  getDevTableData('search')
}

onMounted(() => {
  getDevTableData()
})
onBeforeUnmount(() => {
  clearTimeout(timer);
});
</script>

<template>
  <div class="device-list-container">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <div class="tab-container">
        <span 
          class="tab-item" 
          :class="{ active: activeTab === 'all' }"
          @click="selectTab('all')">
          全部
        </span>
        <span 
          class="tab-item" 
          :class="{ active: activeTab === 'critical' }"
          @click="selectTab('critical')">
          严重&重要告警
        </span>
      </div>
      
      <!-- 搜索框部分 -->
      <a-input 
        v-model:value="search" 
        placeholder="请输入关键词" 
        style="width: calc(100% - 220px)" @change="changeKeyWord">
        <template #prefix>
          <SvgIcon name="放大镜" style="width: 14px;height: 14px" />
        </template>
      </a-input>
    </div>
    
    <!-- 设备列表 -->
    <div class="device-list">
      <div 
        v-for="(item, index) in data" 
        :key="index"
        class="device-item"
        :class="{ 'active': item.uuid === clickUuid }"
        @click="viewDeviceDetail(item)"
      >
        <div class="device-info">
          <a-row :gutter="16" class="compact-row">
            <a-col :span="6">
              <span class="label">名称：</span>
              
              <a-tooltip  :title="item.model">
                <span class="value text-ellipsis">{{ item.name }}</span>
              </a-tooltip>
            </a-col>
            <a-col :span="6">
              <span class="label">IP：</span>
              <a-tooltip  :title="item.model">
                <span class="value text-ellipsis" style="width: calc(100% - 26px);">{{ item.ip }}</span>
              </a-tooltip>
            </a-col>
            <a-col :span="4">
              <span class="label">厂商：</span>
              <span class="value text-ellipsis">{{ item.vendor }}</span>
            </a-col>
            <a-col :span="8">
              <span class="label">型号：</span>
              <a-tooltip  :title="item.model">
                <span class="value text-ellipsis">{{ item.model }}</span>
              </a-tooltip>
            </a-col>
            <a-col :span="12" class="snClass">
              <span class="label">SN：</span>
              <span class="value text-ellipsis">{{ item.sn }}</span>
            </a-col>
          </a-row>
          <div 
            class="deviceAlarmNum"
            :style="{
                background: (item.fatal > 0 || item.important > 0) 
                  ? 'linear-gradient(90deg, #FA4444 0%, rgba(253, 84, 6, 0.5) 100%)'
                  : 'linear-gradient(90deg, #91A1B5 0%, rgba(173, 186, 202, 0.5) 100%)'
              }"
          >
            <span>严重告警： {{ item.fatal }}</span>
            <span>重要告警： {{ item.important }}</span>
          </div>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div v-if="!data.length" class="empty-state">
        <a-empty description="暂无设备数据" />
      </div>
    </div>
    
    <div style="position: absolute;bottom: -36px;width: 100%">
   <new-pagination
        v-model:current="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :is-show-select="false"
        @get-data="getDevTableData('search')"
      />
  </div>
  </div>
</template>

<style scoped lang="less">
.compact-row .label {
  font-size: 14px;
}
.device-info /deep/ .ant-col {
  padding-right: 0px !important;
}
.text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: calc(100% - 45px);
  display: inline-block;
  vertical-align: bottom;
}
.compact-row .value {
  margin-top: 4px;
}
.compact-row /deep/ .ant-col {
  height: 24px !important;
  line-height: 24px
}
.device-list-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 16px;
  position: relative
}

.search-box {
  margin-bottom: 16px;
  text-align: right;
}

.device-list {
  // flex: 1;
  overflow-y: auto;
}

.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  margin-bottom: 8px;
  border-radius: 5px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  cursor: pointer;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: #F7F9FA;
}

.device-item:hover {
  box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.1);
}

.device-item.active {
  background: #FFFFFF;
  border: 1px solid #2487FF;
  /deep/ .ant-col span {
    color: #2487FF !important;
  }
}

.device-info {
  flex: 1;
  position: relative
}

.device-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.device-ip, .device-model {
  color: rgba(0, 0, 0, 0.65);
  font-size: 12px;
}

.device-action {
  margin-left: 16px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.pagination {
  margin-top: 16px;
  text-align: right;
}

.deviceAlarmNum {
  display: flex;
  justify-content: space-between;
  position: absolute;
  right: -8px;
  bottom: -6px;
  width: 200px;
  height: 24px;
  border-radius: 12px 0px 4px 0px;
  color: #fff;
  font-size: 12px;
  padding: 0 10px;
  line-height: 24px
}


.tab-container {
  display: flex;
  width: 200px;
  gap: 8px;
}

.tab-item {
  padding: 2px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

// .tab-item:hover {
//   background-color: #f0f0f0;
// }

.tab-item.active {
  background: #494949;
  color: #fff;
  border-radius: 104px;
}
</style>