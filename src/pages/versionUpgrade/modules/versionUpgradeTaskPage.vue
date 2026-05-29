<template>
  <div class="executePage" style="height: calc(100vh - 200px)">
    <div class="executeBtn">
      <a-button type="link" @click="executeNext" :disabled="isRunningFlag || isTaskClosedFlag"
        >执行下一个阶段
        <a-tooltip title="对于所有勾选设备，执行下一阶段。（所有勾选设备的最后执行阶段、最后执行状态必须相同）">
          <QuestionCircleFilled />
        </a-tooltip>
      </a-button>
      <!-- <a-divider
        type="vertical"
        style="height: 20px; background-color: #e5e5e5"
      /> -->
      <a-button type="link" @click="autoExecuteFunc" :disabled="isRunningFlag || isTaskClosedFlag"
        >自动执行
        <a-tooltip title="执行所有勾选设备，直到执行失败或执行完成。（不会重新执行已执行成功的阶段）">
          <QuestionCircleFilled />
        </a-tooltip>
      </a-button>
      <!-- <a-divider
        type="vertical"
        style="height: 20px; background-color: #e5e5e5"
      /> -->
      <a-button type="link" @click="stopExecuteFunc" :disabled="isTaskClosedFlag || !isRunningFlag">停止执行</a-button>
      <!-- <a-divider
        type="vertical"
        style="height: 20px; background-color: #e5e5e5"
      /> -->
      <a-button type="link" @click="closeTask" danger :disabled="isRunningFlag || isTaskClosedFlag">关闭任务</a-button>
    </div>
  <div style="margin-bottom: 20px">
  <div style="margin: 20px 0;padding: 20px 10px; display: flex; align-items: center;overflow-x: auto" class="circleContent hover-scroll">
    <template v-for="(item, index) in stageData" :key="index">
      <!-- 进度条组件 -->
      <a-progress
        type="circle"
        :percent="item.isExecution ? Math.round((item.successNum / item.allNum) * 100) : 0"
        :stroke-color="getStrokeColor(item, index)"
        :size="[120, 120]"
        :class="{ 'heartbeat-effect': isLastActive(index) && isAutoExecutingFlag, 'noRunning-status': isLastActive(index) && !isAutoExecutingFlag }"
      >
        <template #format>
          <!-- 进度数值显示 -->
          <div style="margin-top: -15px" v-if="item.isExecution">
            <span :style="{ color: getTextColor(item, index), fontSize: '20px', fontWeight: '600' }">
              {{ item.successNum }}
            </span>
            <span :style="{ color: getTextColor(item, index), fontSize: '16px' }">
              /{{ item.allNum }}
            </span>
          </div>
          <div style="margin-top: -15px" v-else>--</div>
          
          <!-- 阶段名称显示（根据字数判断是否换行） -->
          <div v-if="item.stageName.length === 7" class="operateName">
            <div>{{ item.stageName.substring(0, 3) }}</div>
            <div style="font-size: 14px; margin-top: 2px">{{ item.stageName.substring(3) }}</div>
          </div>
          <div v-else class="operateName">{{ item.stageName }}</div>
        </template>
      </a-progress>
      
      <!-- 箭头图标（最后一个不显示箭头） -->
      <SvgIcon
        v-if="index < stageData.length - 1"
        :name="lastActiveIndex() > index ? '箭头' : '灰色箭头'"
        style="width: 30px; height: 30px; margin: 0 4px"
      />
    </template>
  </div>
</div>
    <div class="topContent">
      <div class="left">
         <a-button type="link" @click="validConnect" :disabled="isVerifying"
        ><SvgIcon  name="测试连通性" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px"/>测试连通性</a-button>
        <a-divider
        type="vertical"
        style="height: 16px; background-color: #e5e5e5"
        />
        <a-button type="link" @click="viewAllExecuteResult"
        ><SvgIcon  name="查看执行结果" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px"/>查看全部执行结果</a-button>
        
      </div>
      <div class="right">
        <!-- <a-input
          v-model:value="formValue.taskName"
          style="width: 200px"
          placeholder="请输入IP/设备名称"
        />
        <span>执行状态：</span>
        <a-select
          v-model:value="formValue.status"
          style="width: 120px; margin-right: 12px"
          :options="options1"
          @change="handleChange"
        ></a-select>
        <a-button type="primary" @click="uploadFile">查询</a-button>
        <a-button @click="uploadFile">重置</a-button> -->
        <a-form layout="inline" :model="queryParams">
        <a-form-item :colon="false">
          <a-input
            v-model:value="queryParams.deviceNameOrDeviceIp"
            placeholder="请输入输入IP/设备名称"
            style="width: 200px"
          />
        </a-form-item>
        <!-- <a-form-item :colon="false">
          <div class="select-addon-container">
            <span class="selectLabel">所属分组</span>
            <a-tree-select
              :key="queryParams.groupUuid"
              v-model:value="queryParams.groupUuid"
              show-search
              style="width: 200px"
              :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
              placeholder="请选择"
              allow-clear
              tree-default-expand-all
              :tree-data="groupOptions"
              tree-node-filter-prop="name"
              :field-names="{ label: 'name', value: 'uuid', children: 'children' }"
              /> -->
              <!-- @change="handleSearch(true)" -->
          <!-- </div>
        </a-form-item> -->
        <a-form-item :colon="false">
          <div class="select-addon-container">
            <span class="selectLabel">设备连通性</span>
            <a-select
              v-model:value="queryParams.connectFlag"
              style="width: 120px"
              :options="connectStatusOptions"
              :allow-clear="true"
              size="small"
            />
          </div>
        </a-form-item>

        <a-form-item :colon="false">
          <div class="select-addon-container">
            <span class="selectLabel">执行状态</span>
            <a-select
              v-model:value="queryParams.lastStatus"
              style="width: 120px"
              :options="executeStatusOption"
              :allow-clear="true"
              size="small"
            />
          </div>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="handleSearch">查询</a-button>
          <a-button style="margin-left: 8px" @click="resetForm">重置</a-button>
        </a-form-item>
      </a-form>
      </div>
    </div>
    <a-spin :spinning="tableLoading" size="large">
    <a-table
      :row-selection="rowSelection"
      :columns="columns"
      :data-source="data"
      size="small"
      class="tableStyle"
      rowKey="id"
      :pagination="false"
    >
      <template #bodyCell="{ column, text, record }">
        <template v-if="column.key === 'action'">
          <div class="tableBtn">
            <a-tooltip placement="top" title="查看全部日志">
              <SvgIcon  name="查看全部日志" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px" @click="viewExecuteLog(record)"/>
            </a-tooltip>
            <a-tooltip placement="top" title="连接设备">
              <SvgIcon  name="连接设备" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px" @click="connectDevice(record)"/>
            </a-tooltip>
            <a-tooltip placement="top" title="命令对比" v-if="isHasCollectStage(record.lastStageEn)">
              <SvgIcon  name="命令对比" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px" @click="commandCompareFunc(record)"/>
            </a-tooltip>
            <a-tooltip placement="top" title="检查项对比" v-if="isHasCheckStage(record.lastStageEn)">
              <SvgIcon  name="检查项对比" class="svg-icon" style="width: 16px;height: 16px;margin-right: 4px" @click="checkItemCompareFunc(record)"/>
            </a-tooltip>
          </div>
        </template>
        <template v-if="column.key === 'connectFlag'">
          <span :style="{color: getConnectStatusTextColor(text)}">{{ getConnectStatusText(text) }}</span>
        </template>
        <template v-if="column.key === 'deviceName'">
          <span v-if="record.isUnmanagedFlag"
            >{{ text }}
            <a-tooltip title="该设备已取消纳管，无法备份配置" placement="right">
              <WarningFilled style="color: red; margin-left: 6px" />
            </a-tooltip>
          </span>
          <span v-else>{{ text }}</span>
        </template>
        <template v-if="column.key === 'executeResult'"> </template>
        <template v-else-if="column.key === 'lastStatus'">
          <template v-if="text">
            <span v-if="[executeSuccess].includes(text)" :style="{color: dealStageStatus(text).textColor,'text-decoration': 'underline',cursor: 'pointer'}" @click="viewResult(record)">{{ dealStageStatus(text).label }}</span>
            <span v-else-if="[executeError].includes(text)" :style="{color: dealStageStatus(text).textColor,'text-decoration': 'underline',cursor: 'pointer'}" @click="viewResult(record)">
              <a-tooltip :title="record.lastResult">
                {{ dealStageStatus(text).label }}
              </a-tooltip>
            </span>
            <span v-else :style="{color: dealStageStatus(text).textColor}">{{ dealStageStatus(text).label }}</span>
          </template>
          <template v-else>
            --
          </template>
        </template>
      </template>
    </a-table>
    </a-spin>
    <div style="position: absolute;bottom: 0;width: 100%">
      <new-pagination
        :total="total"
        v-model:current="currentPage"
        v-model:pageSize="pageSize"
        @getData="getTableData"
        @clear-select="clearSelect"
      />
    </div>

    <checkItemCompare ref="checkItemCompareRef" />
    <executeLogModal ref="executeLogModalRef" />
    <viewCheckItemModal ref="viewCheckItemModalRef" />
    <!-- 全部执行结果 -->
    <allExecuteResultModal ref="allExecuteResultModalRef" />   
    <!-- 命令对比 -->
    <CompareDiffInfoModal ref="CompareDiffInfoModalRef" />   
    <promptModal ref="promptModalRef" @sureSubmit="sureSubmit"/>
  </div>
</template>

<script lang="ts" setup>
import {
  PlusCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  ToolOutlined,
  DesktopOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  ExclamationCircleOutlined,
  QuestionCircleFilled,
  WarningFilled,
} from "@ant-design/icons-vue";
import { ref, createVNode, computed, onMounted,onBeforeUnmount } from "vue";
import type { SelectProps, UploadProps, TableProps } from "ant-design-vue";
import { message } from "ant-design-vue";
import type { Rule } from "ant-design-vue/es/form";
import { Modal } from "ant-design-vue";
import { useRoute, useRouter } from "vue-router";
import newPagination from "@/components/newpagination/index.vue";
import checkItemCompare from "./checkItemCompare.vue";
import executeLogModal from "./executeLogModal.vue";
import viewCheckItemModal from "./viewCheckItemModal.vue";
import allExecuteResultModal from "./allExecuteResultModal.vue";
import CompareDiffInfoModal from "./CompareDiffInfoModal.vue";
import promptModal from "./promptModal.vue";
import { validDeviceConnectStatus,taskDeviceList, taskStatistic, executeNextStep, autoExecute, taskDeviceIsRunning, stopExecute, closeTaskApi, getAutoExecuteProgress, delAutoExecuteProgress } from '@/api/versionUpgrade/index.ts'
import { executeStatusOptions, preCollect, sufCollect, preBusinessCheck, sufBusinessCheck, isClosed, connectStatusMap, connect, executeError, executeSuccess } from '../config.ts'
import dayjs from "dayjs";
onMounted(() => {
  // getTableData();
  // getTaskStatistic()
});
const emit = defineEmits(['getTaskDetail'])
const stageData = ref([])
const getTaskStatistic = ()=> {
  taskStatistic(route.params.taskId).then(res=> {
    if(res.code === 0) {
      console.log(res)
      stageData.value = res?.data || [];
      // 此处优化为第一阶段为执行中，或者所有设备所有阶段都执行成功，这两种情况需要重新查询任务状态
      if(stageData.value[0].isExecution || stageData.value.every(item=> item.isExecution && item.allNum === item.successNum)) {
        emit('getTaskDetail')
      }
    }
  })
}
const dealStageStatus = (text)=> {
  return executeStatusOptions.find(item=> item.value === text) || {}
}
const previousStages = (lastStageEn)=> {
  const index = stageData.value.findIndex(
    s => s.stageNameEn === lastStageEn
  );
  return index > 0 ? stageData.value.slice(0, index + 1) : [];
}
const isHasCollectStage = (lastStageEn)=> {
  return previousStages(lastStageEn).find(item=> item.stageNameEn === preCollect) || previousStages(lastStageEn).find(item=> item.stageNameEn === sufCollect)
}
const isHasCheckStage = (lastStageEn)=> {
  console.log(previousStages(lastStageEn))
  return previousStages(lastStageEn).find(item=> item.stageNameEn === sufBusinessCheck) || previousStages(lastStageEn).find(item=> item.stageNameEn === preBusinessCheck)
}
const getStrokeColor = (item, index) => {
  // 检查当前阶段是否执行中且未完成 100%
  const currentNotComplete = !item.isExecution || Math.round((item.successNum / item.allNum) * 100) !== 100;
  
  // 检查前面是否有任何阶段未完成 100%
  const hasPreviousIncomplete = stageData.value.slice(0, index).some(
    stage => !stage.isExecution || Math.round((stage.successNum / stage.allNum) * 100) !== 100
  );

  // 如果当前未完成，或者前面有未完成的阶段，就显示黄色
  if (currentNotComplete || hasPreviousIncomplete) {
    return { '0%': '#ffd25a', '100%': '#ffa837' };
  }

  // 否则（当前已完成且前面全部已完成），显示绿色
  return { '0%': '#3FCDAE', '100%': '#3FCD52' };
};
// 根据执行动作类型获取文字颜色
const getTextColor = (item, index)=> {
  // 检查当前阶段是否执行中且未完成 100%
  const currentNotComplete = !item.isExecution || Math.round((item.successNum / item.allNum) * 100) !== 100;
  
  // 检查前面是否有任何阶段未完成 100%
  const hasPreviousIncomplete = stageData.value.slice(0, index).some(
    stage => !stage.isExecution || Math.round((stage.successNum / stage.allNum) * 100) !== 100
  );

  // 如果当前未完成，或者前面有未完成的阶段，就显示黄色
  if (currentNotComplete || hasPreviousIncomplete) {
    return '#fda13d';
  }

  // 否则（当前已完成且前面全部已完成），显示绿色
  return '#3fcd52';
}
const lastActiveIndex = ()=> {
  let lastIndex = -1;
  stageData.value.forEach((item, index) => {
    if (item.isExecution) lastIndex = index;
  });
  return lastIndex;
}
const isLastActive = (index)=> {
  return index === lastActiveIndex()
}
const props = defineProps({
  taskDetailObj: {
    type: Object,
  },
})
const data = ref([]);
const taskDetailData = ref({})
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
watch(
  () => props.taskDetailObj,
  (newVal, oldVal) => {
    console.log(newVal);
    // data.value = newVal.taskDevice;
    taskDetailData.value = {...newVal};
  },
  { deep: true,immediate: true }
);
const route = useRoute();
const router = useRouter();
const isDeviceRunningFlag = ref(false)
const queryParams = ref({
  deviceNameOrDeviceIp: "",
  connectFlag: 3,
  lastStatus: 0,
  // groupUuid: ""
});
const groupOptions = ref([])
const executeStatusOption = ref(executeStatusOptions)
const connectStatusOptions = connectStatusMap;
const getConnectStatusTextColor = (text)=> {
  return connectStatusOptions.find(item=> item.value === text)?.textColor || '#999999'
}
const getConnectStatusText = (text)=> {
  return connectStatusOptions.find(item=> item.value === text)?.label || '--'
}
const selectedRowKeys = ref([]);
console.log(selectedRowKeys.value, selectedRowKeys.value);

const columns = ref([
  {
    title: "设备名称",
    dataIndex: "deviceName",
    key: "deviceName",
    width: 200
  },
  {
    title: "IP地址",
    dataIndex: "deviceIp",
    key: "deviceIp",
    // customRender: ({ text }) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    width: 120,
  },
  // {
  //   title: "所属分组",
  //   dataIndex: "groupName",
  //   key: "groupName",
  // },
  {
    title: "设备子类",
    key: "deviceCategory",
    dataIndex: "deviceCategory",
    width: 100
  },

  {
    title: "设备型号",
    key: "deviceModel",
    dataIndex: "deviceModel",
    customRender: ({ text }) => text || '--',
    width: 160,
    ellipsis: true
  },
  {
    title: "连通性",
    key: "connectFlag",
    dataIndex: "connectFlag",
    width: 140,
  },
  {
    title: "当前版本",
    key: "deviceVersion",
    dataIndex: "deviceVersion",
    width: 140,
    customRender: ({ text }) => text || '--',
    ellipsis: true
  },
  {
    title: "当前补丁",
    key: "devicePatch",
    dataIndex: "devicePatch",
    width: 100,
    customRender: ({ text }) => text || '--',
    ellipsis: true
  },
  {
    title: "当前阶段",
    key: "lastStage",
    dataIndex: "lastStage",
    width: 140,
  },
  {
    title: "执行结果",
    key: "lastStatus",
    dataIndex: "lastStatus",
    width: 100,
  },
  {
    title: "操作",
    key: "action",
    align: "center",
    width: 120
  },
]);
const editData = (column) => {
  console.log(column);
};
const delDataFunc = (record) => {
  Modal.confirm({
    title: "是否确认删除所选择的数据?",
    closable: true,
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      console.log("OK");
    },
    onCancel() {
      console.log("Cancel");
    },
  });
};
const addUpgradeTask = () => {
  router.push({ path: "/setup/index", query: { id: "12" } });
};

const handleSearch = (value, event) => {
  currentPage.value = 1;
  getTableData()
};
const resetForm = ()=> {
  currentPage.value = 1;
  queryParams.value = {
    deviceNameOrDeviceIp: "",
    connectFlag: 3,
    lastStatus: 0,
    // groupUuid: ""
  }
  getTableData();
}

const isVerifying = ref(false)
const tableLoading = ref(false)
const getTableData = (funcType) => {
  console.log(taskDetailData.value)
  let { lastStatus, connectFlag, deviceNameOrDeviceIp } = queryParams.value
  let postData = {
    lastStatus,taskId: Number(route.params.taskId),connectFlag,deviceNameOrDeviceIp,
    pageModel: {
      pageNum: currentPage.value - 1,
      size: pageSize.value
    }
  }
  if (funcType !== 'validConnectivity' && funcType !== 'executeNext') {
    tableLoading.value = true
  }
  taskDeviceList(postData).then(res=> {
    if(res.code === 0) {
      data.value = res?.data?.deviceList?.content;
      total.value = res?.data?.deviceList?.totalElements;
      isVerifying.value = res.data.isVerifying;
      if(!isVerifying.value) {
        clearInterval(timer.value)
        // selectedRowKeys.value = []
        // selectedRows.value = [];
      }
    }
    tableLoading.value = false
  })
};
// watch(isVerifying, (newValue, oldValue) => {
//   if (!newValue) {
//     console.log(newValue, 'newValue')
//     clearInterval(timer)
//     selectedRowKeys.value = []
//     selectedRows.value = [];
//   }
//   else {
//     getTableData('validConnectivity')
//     timer = setInterval(() => {
//       getTableData('validConnectivity')
//     }, 3000)
//   }
// })
const selectedRows = ref<object[]>([]); // 存储选中行的数组

const rowSelection = computed(() => ({
  selectedRowKeys: selectedRows.value.map((item) => item.id),

  onChange: (selectedRowKeys: string[], selectedRowsList: any[]) => {
    console.log("Selected Row Keys:", selectedRowKeys);
    console.log("Selected Rows:", selectedRowsList);

    selectedRows.value = selectedRowsList;
  },

  onSelect: (record: any, selected: boolean) => {
    if (selected) {
      selectedRows.value.push(record);
    } else {
      const index = selectedRows.value.findIndex((row) => row.id === record.id);
      if (index > -1) {
        selectedRows.value.splice(index, 1);
      }
    }
    console.log("Current Selected Rows:", selectedRows.value);
  },

  // 全选或全不选事件
  onSelectAll: (
    selected: boolean,
    selectedRowsList: any[],
    changeRows: any[]
  ) => {
    if (selected) {
      selectedRows.value = selectedRows.value.concat(
        changeRows.filter(
          (row) => !selectedRows.value.some((item) => item.id === row.id)
        )
      );
    } else {
      selectedRows.value = selectedRows.value.filter(
        (item) => !changeRows.some((row) => row.id === item.id)
      );
    }
    console.log("Current Selected Rows:", selectedRows.value);
  },
}));
const clearSelect = () => {
  selectedRows.value = [];
};
const executeTimer = ref(null)
const autoExecuteFunc = () => {
  if (!selectedRows.value.length) {
    return message.warning('请先勾选数据')
  };
  const isHasNoConnectDevice = selectedRows.value.some(item=> item.connectFlag !== connect);
  let deviceIds = selectedRows.value.map(item=> item.id)
  if(isHasNoConnectDevice) {
    Modal.confirm({
      title: '所勾选设备中存在未联通或者未验证的设备，是否继续进行自动执行?',
      closable: true,
      centered: true,
      cancelText: '取消',
      okText: '确认',
      icon: createVNode(ExclamationCircleOutlined),
      onOk() {
        autoExecute({taskId: props.taskDetailObj.id, deviceIds}).then(res=> {
          console.log(res)
          if(executeTimer.value) {
              clearInterval(executeTimer.value)
            }
          isAutoExecuteProgress()
          autoExecuteTimer.value = setInterval(async()=> {
            isAutoExecuteProgress()
          }, 2000)
        })
      },
    })
  } else {
    autoExecute({taskId: props.taskDetailObj.id, deviceIds}).then(res=> {
      console.log(res)
      // if(executeTimer.value) {
      //     clearInterval(executeTimer.value)
      //   }
      isAutoExecuteProgress()
      autoExecuteTimer.value = setInterval(async()=> {
        isAutoExecuteProgress()
      }, 2000)
    })
  }
};
const stopExecuteFunc = () => {
  Modal.confirm({
    title: '是否确认停止该任务?',
    closable: true,
    centered: true,
    cancelText: '取消',
    okText: '确认',
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      stopExecute(props.taskDetailObj.id).then(res=> {
        if(res.code === 0) {
          if(executeTimer.value) {
            clearInterval(executeTimer.value)
          }
          isAutoExecuteProgress()
          autoExecuteTimer.value = setInterval(async()=> {
            isAutoExecuteProgress()
          }, 2000)
          message.success(res?.message);
        } else {
          message.error(res?.message);
        }
      })
    },
  })
};
const executeNext = () => {
  if (!selectedRows.value.length) {
    return message.warning('请先勾选数据')
  }
  let deviceIds = selectedRows.value.map(item=> item.id)
  console.log(selectedRows, 'selectedRows')
  let isAllowExecuteFlag = selectedRows.value.every(item=> (item.lastStageEn === selectedRows.value[0].lastStageEn) && (item.lastStatus === selectedRows.value[0].lastStatus));
  if(!isAllowExecuteFlag) return message.error('所勾选设备的最后执行阶段、最后执行状态必须相同，才可执行下一阶段')
  executeNextStep({taskId: props.taskDetailObj.id, deviceIds}).then(res=> {
    if(executeTimer.value) {
      clearInterval(executeTimer.value)
    }
    message.success(res?.message);
    isAutoExecuteProgress()
    autoExecuteTimer.value = setInterval(async()=> {
      isAutoExecuteProgress()
    }, 2000)
    console.log(res)
  })
};
const promptModalRef = ref();
const closeTask = () => {
  promptModalRef.value.open("closeTask");
};
const validConnect = (record) => {
  let selectNum = 0;
  if (record.id) {
    selectNum = 1;
  } else {
    if (!selectedRows.value.length) {
      return message.warning('请先勾选数据')
    }
    selectNum = selectedRows.value.length;
  }
  promptModalRef.value.open("validConnect", selectNum);
};
const sureSubmit = (type)=> {
  if(type === 'validConnect') {
    validDeviceConnect()
  } else {
    closeTaskApi(props.taskDetailObj.id).then(res=> {
      if(res.code === 0) {
        emit('getTaskDetail');
        promptModalRef.value.close();
        message.success(res.message)
      } else {
        message.error(res.message)
        promptModalRef.value.close();
      }
    })
  }
}

const connectDevice = (record)=> {
  
}
const allExecuteResultModalRef = ref();
const viewAllExecuteResult = () => {
  allExecuteResultModalRef.value.open(stageData.value, data.value);
  // checkItemCompareRef.value.open();
};
const executeLogModalRef = ref();
const viewExecuteLog = (record) => {
  executeLogModalRef.value.open({deviceId:record.id, taskId: props.taskDetailObj.id}, 'all');
};

// 命令对比
const CompareDiffInfoModalRef = ref()
const commandCompareFunc = (record)=> {
  CompareDiffInfoModalRef.value.open(record);
}
// 检查项对比
const checkItemCompareRef = ref()
const checkItemCompareFunc = (record)=> {
  checkItemCompareRef.value.open(record);
}

const viewCheckItemModalRef = ref();
const viewCheckItem = () => {
  viewCheckItemModalRef.value.open();
};
let timer = ref(null)
const validDeviceConnect = ()=> {
  let deviceIds = selectedRows.value.map(item=> item.id)
  validDeviceConnectStatus({taskId: props.taskDetailObj.id, deviceIds}).then(res=> {
    if(res.code === 0) {
      console.log(res)
      promptModalRef.value.close();
      getTableData();
      if(timer.value) {
        clearInterval(timer.value)
      }
      timer.value = setInterval(() => {
        getTableData()
      }, 3000)
    }
  })
}

const viewResult = (record)=> {
  if(record.lastStageEn === preBusinessCheck || record.lastStageEn === sufBusinessCheck) {
    viewCheckItemModalRef.value.open(record.id, record.lastStageEn);
  } else {
    executeLogModalRef.value.open({deviceId:record.id, stageNameEn:record.lastStageEn, taskId:route.params.taskId }, 'one')
  }
}
const isAutoExecutingFlag = ref(false)
const isRunningFlag = computed(()=> {
  return isDeviceRunningFlag.value || isAutoExecutingFlag.value;
})
const isTaskClosedFlag = computed(()=> {
  return taskDetailData.value.taskStatus === isClosed
})

 const isRunnningFunc = async()=> { 
  let response = await taskDeviceIsRunning(route.params.taskId);
    if(!response.data) {  //如果设备通信中，所有阶段禁用
        getTableData('executeNext');
        getTaskStatistic();

    } else {  //没有设备通信中的话，那就以taskStatistic接口中返回的数据为准
      // 此时在查询下设备信息和阶段信息
      getTableData('executeNext');
      getTaskStatistic();
      if(executeTimer.value) {
        clearInterval(executeTimer.value)
      }
    }
    isDeviceRunningFlag.value = !response.data;
}
const isAutoExecuteProgress = ()=> {
  getAutoExecuteProgress(route.params.taskId).then(res=> {
    if(res.code === 0) {
      isAutoExecutingFlag.value = res?.data === 'running';
      if(isAutoExecutingFlag.value) {
        getTableData('executeNext');
        getTaskStatistic();
      } else {
        clearInterval(autoExecuteTimer.value)
        delAutoExecuteProgress(route.params.taskId).then(res=> {})
        getTableData('executeNext');
        getTaskStatistic();
      }
    } else {
      isAutoExecutingFlag.value = false;
      clearInterval(autoExecuteTimer.value)
    }
  })
}
const autoExecuteTimer = ref(null)
onMounted(async() => {
  // taskDeviceIsRunning(route.params.taskId).then(res=> {
  //   if(!res.data) {
  //     if(executeTimer.value) {
  //       clearInterval(executeTimer.value)
  //     }
  //     executeTimer.value = setInterval(()=> {
  //       getTableData('executeNext');
  //       getTaskStatistic();
  //     }, 2000)
  //   }
  //   isDeviceRunningFlag.value = !res.data
  // })
  let res = await getAutoExecuteProgress(route.params.taskId);
  if(res.data === 'running') {
    getTableData('executeNext');
    getTaskStatistic();
    autoExecuteTimer.value = setInterval(async()=> {
      isAutoExecuteProgress()
    }, 2000)
  } else {
    delAutoExecuteProgress(route.params.taskId).then(res=> {})
    // isRunnningFunc()
    // executeTimer.value = setInterval(async()=> {
    //   isRunnningFunc()
    // }, 2000)
    getTableData('executeNext');
    getTaskStatistic();
    if(autoExecuteTimer.value) {
      clearInterval(autoExecuteTimer.value)
    }
  }
})
onBeforeUnmount(()=> {
  clearInterval(executeTimer.value)
  clearInterval(autoExecuteTimer.value)
})
</script>
<style lang="less" scoped>
// .right {
//   background-color: yellow;
// }
.right button {
  margin-right: 8px;
}
.topContent {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
}
.input-container .ant-form-item-feedback {
  margin-left: -20%; /* 调整图标的位置，具体值可以根据需要调整 */
}
.uploadModal .ant-form-item-has-feedback .ant-form-item-children-icon {
  right: 20% !important;
}
.tableStyle {
  margin: 12px;
}
.tableBtn span {
  margin-left: 6px;
  color: #0052d9;
  font-size: 16px;
}

.topDetail {
  background: linear-gradient(180deg, #f3f7fc 0%, #f8fbff 100%);
  box-sizing: border-box;
  border: 1px solid #c4daff;
  border-radius: 4px;
  width: 100%;
  height: 40px;
}
.topDetail /deep/ .ant-descriptions-row > td {
  padding: 8px 0 !important;
}

.executeBtn {
  width: 500px;
  margin-top: -72px;
  float: right;
  margin-right: -95px;
  position: relative;
  z-index: 999;
}

.executeBtn .ant-btn-link {
  position: relative;
  padding: 0 12px;
}

/* 为除第一个按钮外的所有按钮添加竖线 */
.executeBtn .ant-btn-link:not(:first-child)::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 14px;
  background-color: #d9d9d9;
}

.executePage /deep/ .ant-btn {
  // padding: 4px 6px !important;
}

.circleContent /deep/ .ant-progress-circle {
  border-radius: 50% !important;
}
.circleContent /deep/ .ant-progress-inner {
  background: #edf1f5;
}
.circleContent /deep/ .ant-progress-status-success .ant-progress-text {
  color: #333;
}
.circleContent /deep/ svg.ant-progress-circle {
  /* transform: rotate(-270deg) */
}
.circleContent /deep/ .ant-progress-text {
  display: inline-block;
  width: 80px;
  height: 80px;
  margin: 0px 0 0 20px;
  border-radius: 50%;
  background: linear-gradient(180deg, #eef2f6 0%, #f2f6f9 100%);
  box-shadow: -2px -2px 4px 0px #ffffff, 2px 2px 4px 0px rgba(42, 55, 77, 0.1);
  display: flex;
  align-items: center;
  flex-direction: column;
  align-items: ecnter;
  justify-content: center;
}

.operateName {
  font-size: 14px;
  margin-top: 12px;
  color: #333
}


.selectLabel {
  line-height: 30px;
  background: #f3f3f3;
  border-bottom: 1px solid #f3f3f3;
  display: inline-block;
  padding: 0 6px;
  color: #6d6a6a;
}
:deep(.select-addon-container .ant-select-selector) {
  border: none !important;
}
.select-addon-container {
  border: 1px solid #ccc;
  border-radius: 3px;
  margin-right: 12px;
}
/* WebKit 浏览器（Chrome/Safari/Edge） */
.circleContent::-webkit-scrollbar {
  height: 8px;               /* 水平滚动条高度 */
}

.circleContent::-webkit-scrollbar-track {
  background: #f0f0f0;       /* 轨道颜色（浅灰色） */
  border-radius: 4px;        /* 圆角 */
}

.circleContent::-webkit-scrollbar-thumb {
  background: #a8a8a8;          /* 滑块颜色（灰色） */
  border-radius: 4px;        /* 圆角 */
  // &:hover {
  //   background: #555;        /* 悬停时颜色加深 */
  // }
}

/* Firefox 浏览器 */
.circleContent {
  scrollbar-width: thin;     /* "auto" | "thin" | "none" */
  scrollbar-color: #a8a8a8 #f0f0f0;  /* 滑块颜色 轨道颜色 */
}


@keyframes heartbeat {
  0% {
    box-shadow: 0px 0px 12px 0px rgba(36, 135, 255, 0.4);
  }
  50% {
    box-shadow: 0px 0px 16px 4px rgba(36, 135, 255, 0.6);
  }
  100% {
    box-shadow: 0px 0px 12px 0px rgba(36, 135, 255, 0.4);
  }
}

.heartbeat-effect {
  animation: heartbeat 2s ease-in-out infinite;
}
.noRunning-status {
  box-shadow: 0px 0px 16px 0px rgba(36, 135, 255, 0.5)
}
</style>
