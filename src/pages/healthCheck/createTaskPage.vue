<script lang="ts" setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  FolderOpenOutlined,
  LeftOutlined,
  QuestionCircleFilled,
  CloseCircleFilled
} from '@ant-design/icons-vue';
import dayjs from 'dayjs';
import { useRoute, useRouter } from 'vue-router'
import * as CONFIG from './config'
import SelectTaskModal from './components/SelectTaskModal.vue'
import SelectDeviceModal from './components/SelectDeviceModal.vue'
import desensitizationRule from './modules/desensitizationRule.vue'
import { createCollectTask,collectTaskDetail,editCollectTask } from '@/api/healthChcek/index.ts'
const deviceModalVisible = ref(false)
const taskModalVisible = ref(false)
const selectedData = ref([])
const handleDeviceSelect = (device) => {
  console.log('Selected device:', device)
  selectedData.value = device
}
const selectedTask = ref([])
const handleTaskSelect = (task) => {
  console.log('Selected task:', task)
  selectedTask.value = task
  
}
const weekDataOptions = CONFIG.weekDataOptions
const timeTypeOptions = CONFIG.timeTypeOptions
const dateOptions = CONFIG.dateOptions
const route = useRoute()
const router = useRouter()
const pageLoading = ref(false)
const layout = {
  labelCol: { span: 2 },
  wrapperCol: { span: 7 },
}
const generateTaskName = () => {
  const prefix = '健康检查任务';
  const dateStr = dayjs().format('YYYYMMDDHHmmss'); // 格式化为 20250101
  return `${prefix}${dateStr}`;
};
const formData = ref({
  taskName: generateTaskName(),
  analyseTaskName: '',
  strategy: undefined,
  fileType: [],
  autoAnalyse: true,
  selectMethod: 'cloud',
  desensitization: true,
  checkType: undefined,
  operator: undefined,
  scenarioization: undefined,
  count: 0,
  collectType: '',
  cycleType: 'day',
  cycleWeekDay: 1,
  cycleMonthDay: 1,
  cycleTime: new Date().toTimeString().split(' ')[0],
  timingExec: false,
  dataSource: '1',
  analysisType: 'cloud',
  analysisScene: 'CT通用巡检',
  analysisSecondScene: undefined,
  taskType: ['采集'],
  collectPolicy: undefined,
  executeMode: 'MANUAL',
  analysisCarrierScene: undefined,
  analysisCheckType: '通用巡检',
  analysisContractNum: '',
  analysisBomNum: '',
  scheduleDatetime: undefined,
  newEquipment: undefined,
  analysisScenarization: undefined,
  deviceList: [],
  taskList: []
})

const taksTypeOptions = ref(['采集', '分析'])
const collectTypeOptions = ref(['诊断采集', 'logfile采集', 'diagfile采集'])
const collectPolilcyOptions = ref([
  {label: '全量采集', value :1},
  {label: '基础采集', value :2},
  {label: '基础资产盘点', value :3},
  {label: '全量资产盘点', value :4},
  {label: 'Wi护航采集', value :5},
  {label: '专项采集', value :6},
  {label: '苏研移动云采集', value :7},
  {label: '中国移动核心网采集', value :8},
])
const fileInput = ref(null);
const uploadFile = ()=> {
  fileInput.value.click();
}
const handleFileChange = (event) => {
  formData.value.localFileName = event.target.files[0].name
};
const analysisSceneOptions = ref([
  {label: 'CT通用巡检',value: 'CT通用巡检'},
  {label: 'IT智慧关怀', value: 'IT智慧关怀'},
  {label: '软件产品检查', value: '软件产品检查'},
  {label: 'MVS巡检', value: 'MVS巡检'},
])
const analysisSecondSceneOptions = ref([
  {label: 'H3C服务器', value :'H3C服务器',parentId: 'IT智慧关怀'},
  {label: 'HPE服务器', value :'HPE服务器',parentId: 'IT智慧关怀'},
  {label: '3PAR存储', value :'3PAR存储',parentId: 'IT智慧关怀'},
  {label: 'SAN交换机', value :'SAN交换机',parentId: 'IT智慧关怀'},
  {label: '云智软件产品', value :'云智软件产品',parentId: '软件产品检查'},
  {label: '业软产品', value :'业软产品',parentId: '软件产品检查'},
  {label: 'ADNET解决方案', value :'ADNET解决方案',parentId: '软件产品检查'},
])
const dealOptions = ref([])
const changeScene = (val)=> {
  console.log(val)
  dealOptions.value = []
  if(val === 'IT智慧关怀' || val === '软件产品检查') {
    dealOptions.value = analysisSecondSceneOptions.value.filter(item=> item.parentId === val);
    formData.value.analysisSecondScene = formData.value.analysisScene === 'IT智慧关怀' ? 'H3C服务器' : '云智软件产品'

  } else {
    dealOptions.value = analysisSecondSceneOptions.value;
    formData.value.analysisSecondScene = undefined
  }
}
const carrierScenes = ['中国电信-5G STN场景', '中国电信-5GC FW场景', '中国电信-MSE场景', '中国移动-城域网CGN场景', '中国移动-网络云网管FW场景', '中国移动-5GC场景', '中国联通-智能城域网场景', '中国联通-5GC配套FW场景', '中国联通-5GC场景', '中国联通-BNG场景', '中国移动-基础安全基线配置检查']
const sceneInspection = [
  { label: '联通智网', value: 'unicom' },
  { label: '中移信息', value: 'mobile' },
  { label: '电信STN', value: 'stn' },
  { label: '中国移动网络云', value: 'cmcc' },
  { label: '苏研移动云', value: 'ssmc' },
  { label: '中国移动核心网', value: 'cmcn' },
  { label: '中信银行', value: 'citic' },
]
const carrierScenarioOptions = carrierScenes.map(item => ({ label: item, value: item }))
const inspectionScenarioOptions = sceneInspection

const changeTaskType = (val)=> {
  console.log(val)
  if(val.length === 0) {
    formData.value.taskType = echoTaskType.value
    return message.warning('至少选择一种任务类型！')
  }
}
const echoTaskType = ref([])
watch(
  () => formData.value.taskType,
  (newVal, oldVal) => {
    echoTaskType.value = newVal
  },
  { deep: true,immediate: true } // 必须开启深度监听
);
function goback() {
  router.back()
}
const formDataRef = ref()
async function submitForm() {
  try {
    await formDataRef.value.validate()
    if(!formData.value.count && formData.value.taskType.includes('采集')) {
      return message.error('请选择设备')
    }
    if(!formData.value.taskList.length && formData.value.taskType.includes('分析') && formData.value.taskType.length === 1) {
      return message.error('请选择任务')
    }
    console.log(formData.value)
    const { deviceList, cycleTime, cycleMonthDay, cycleWeekDay, fileType, collectTypeValue,collectPolicy,taskName,analysisSecondScene,analysisScene,analysisType,analysisCheckType,analysisCarrierScene,analysisScenarization,newEquipment,analysisContractNum,analysisBomNum,executeMode,scheduleDatetime, taskType,desensitization,cycleType, taskList } = formData.value
    // const { bom, contractNum, inspectionScenario, carrierScenario, desensitization, selectMethod } = newFormData.value
    const dealType = (key) => {
      return fileType.includes(key)
    }
    const newDeviceList = deviceList.map(item=> {
      return {deviceUuid: item.uuid, deviceName: item.name, deviceIp: item.ip, deviceType1: item.type1Code, deviceType2: item.type2Code, deviceVersion: item.version, deviceModel: item.model, deviceVendor: item.vendor}
    })
    let dealTaskType = 0;
    if(taskType.length === 2) {
      dealTaskType = 1;
    } else {
      if(taskType[0] === '采集') {
        dealTaskType = 0;
      } else {
        dealTaskType = 2;
      }
    }
    const postData = {
      taskId: route.params.taskId || undefined,
      taskName, // 任务名称
      deviceList: newDeviceList, // 选择的设备Id列表
      collectType: collectTypeValue, // 采集类型
      collectPolicy, // 选择的策略
      collectDiag: dealType('collectDiag'), // 网络设备-是否勾选诊断文件
      collectLogfile: dealType('collectLogfile'), // 网络设备-是否勾选日志文件
      collectDiagFile: dealType('collectDiagFile'), // 网络设备-是否勾选诊断日志
      collectServerLog: dealType('collectServerLog'), // 服务器-是否勾选日志采集
      collectServerInfo: dealType('collectServerInfo'), // 服务器-是否勾选服务器日志采集
      // collectCloudAll: dealType('collectCloudAll'), // 云数-是否收集全部信息
      analysisScene,  //选择的第一分析场景
      analysisSecondScene,  //选择的第二分析场景
      analysisType, // 选择的分析方式
      desensitization, //网络设备、解决方案-是否脱敏上传
      analysisCheckType, //网络设备、软件产品-选择的检查类型
      analysisCarrierScene, // 网络设备-选择的运营商配置合规
      analysisScenarization, // 网络设备-选择的场景化巡检
      newEquipment,  //中移信息-是否新入网设备
      analysisContractNum, // IT智慧关怀-合同号
      analysisBomNum, // IT智慧关怀（3Par、SAN）-BOM号
      taskType: dealTaskType,    //(0-仅采集, 1-采集后立即分析, 2-关联已有采集再分析）
      relatedCollectId: taskList.map(item=> item.id),
      executeMode, //执行类型: manual-手动, immediately -立即, scheduled -定时, cycle -周期
      scheduleDatetime: executeMode === 'SCHEDULED' ? scheduleDatetime : undefined, //定时执行时间yyyy-MM-dd HH:mm:ss
      // autoAnalyse, // 是否勾选采集完成自动分析
      // desensitize: desensitization, // 网络设备、解决方案-是否脱敏上传
      // start: type === 'start', // 是否创建并且开始
      // analyseTaskName: taskName, // 分析任务名称
      // scene: firstScene, // 选择的分析场景
      // secondScene, // 选择的二级分析场景
      // checkType: analysisCheckType, // 网络设备、软件产品-选择的检查类型
      // timingExec,
      // execCycle,
      cycleType: executeMode === 'CYCLE' ? cycleType : undefined,
      cycleMonthDay: executeMode === 'CYCLE' ? cycleMonthDay : undefined,
      cycleTime: executeMode === 'CYCLE' ? cycleTime : undefined,
      cycleWeekDay: executeMode === 'CYCLE' ? cycleWeekDay : undefined,
      // execMonth: '',
      // execQuarter: '',
    }

    // let analyzeDefaultData = {
    //   analysisType: 'cloud',
    //   analysisScene: 'CT通用巡检',
    //   analysisSecondScene: undefined,
    //   desensitization: true,
    //   analysisScenarization: '',
    //   analysisCarrierScene: '',
    //   analysisCheckType: '通用巡检',
    //   newEquipment: undefined,
    // }
    console.log(postData, 'postData')
    pageLoading.value = true
    const updateApi = route.params.taskId ? editCollectTask : createCollectTask
    updateApi(postData)
      .then((res) => {
        if (res.code === 0) {
          message.success(res?.message)
          router.push({ name: 'HealthCheck' })
        }
        else {
          message.error(res?.message)
        }
      })
      .finally(() => {
        pageLoading.value = false
      })
  }
  catch (error) {
    console.log(error)
  }
}
const desensitizationRuleRef = ref(null)
function viewDesensitizationRule() {
  // 查询脱敏规则数据
  nextTick(() => {
    desensitizationRuleRef.value.getDesensitizationRuleData()
  })
}
const SelectDeviceModalRef = ref()
function selectDevice() {
  SelectDeviceModalRef.value?.open(route.params.taskId, devices.value)
}
const SelectTaskModalRef = ref(null)
function selectTask() {
  SelectTaskModalRef.value?.open(formData.value.taskList, formData.value.taskId)  //传递任务列表进行回显
}
const policyOptions = ref([])
const checkBoxOptions = ref([])
function submitSuccess(res) {
  const { analysisScene, analysisSecondScene, count, collectType, strategyList = [], checkBoxList = [], collectTypeValue, deviceList = [] } = res
  policyOptions.value = strategyList.map(m => ({ label: m.display, value: m.value }))
  checkBoxOptions.value = checkBoxList.map(m => ({ label: m.display, value: m.value }));
  // analyzeScenario.value = sceneName ? `${scene}-${sceneName}` : scene
  changeScene(analysisScene)
  Object.assign(formData.value, { count, collectType, collectTypeValue, analysisScene, analysisSecondScene, deviceList })
  console.log(policyOptions.value, formData.value)
}
function submitTaskSuccess(res) {
  const { analysisScene,analysisSecondScene,deviceCount, taskList = [] } = res
  changeScene(analysisScene)
  Object.assign(formData.value, { count:deviceCount, analysisScene, analysisSecondScene, taskList })
}
function deleteSelectTask(id) {
  formData.value.taskList = formData.value.taskList.filter(item=> item.id !== id);
}

const handleDateTimeChange = (date) => {
  if (date) {
    // 将输入的日期字符串转为 dayjs 对象
    const selectedDate = dayjs(date, 'YYYY-MM-DD HH:mm:ss');
    const now = dayjs();
    
    if (selectedDate.isBefore(now)) {
      // 如果时间早于当前时间
      formData.value.scheduleDatetime = null;
      message.error('不能选择过去的时间，请重新选择！');
    }
  }
};
const devices = ref([])
const tasks = ref([])
onMounted(() => {
  // 处理编辑进来的回显
  if (route.params.taskId) {
      collectTaskDetail(route.params.taskId).then((res) => {
        let { deviceList,relatedTaskList,taskType, collectType, collectDiag, collectLogfile, collectDiagFile, collectServerLog, collectServerInfo,strategyList, checkBoxList } = res.data  || {}
        devices.value = (deviceList || []).map(item=>{
          let { deviceIp, deviceModel,deviceName,deviceType1,deviceType2,deviceUuid,deviceVendor, deviceVersion } = item
          return ({ip: deviceIp, model: deviceModel,name: deviceName, type1Code: deviceType1, type2Code: deviceType2, vendor: deviceVendor,deviceVversionersion: deviceVersion , uuid: deviceUuid})
        } )
        // 处理选择的设备或任务
        tasks.value = (relatedTaskList || []).map(item=> ({id: item.id, collectType: item.collectType,taskName: item.taskName}))
        // 处理任务类型的回显
        let newTaskType = []
        if(taskType === 0) {
          newTaskType = ['采集']
        } else if(taskType === 1) {
          newTaskType = ['采集', '分析']
        } else {
          newTaskType = ['分析']
        }
        policyOptions.value = strategyList.map(m => ({ label: m.display, value: m.value }));
        checkBoxOptions.value= checkBoxList.map(m => ({ label: m.display, value: m.value }));
        // 处理采集策略
        const fileTypes = { collectDiag, collectLogfile, collectDiagFile, collectServerLog, collectServerInfo };
        const newFileType = Object.entries(fileTypes)
          .filter(([_, value]) => value)
          .map(([key]) => key);
        Object.assign(formData.value, { ...res.data,taskList: tasks.value,taskType: newTaskType,fileType: newFileType,  count: deviceList.length, collectTypeValue: collectType, deviceList: devices.value })
      })
  }
})
</script>

<template>
  <!-- <page-container> -->
    <a-spin :spinning="pageLoading">
      <a-card :bordered="false" class="cardContent" style="height: calc(100vh - 56px);overflow-y: auto">
         <a-form v-bind="layout" ref="formDataRef" :model="formData">
          <!-- <a-row style="height: 100%"> -->
            <!-- <a-col :span="8"> -->
              <div>
                <a-form-item :colon="false" class="title" :label-col="{ span: 3 }">
                  <template #label>
                    <a-button @click="router.back()" size="small" style="margin-right: 10px"><LeftOutlined style="font-size: 10px"/>返回</a-button>
                    <div class="content">
                      {{ route.params.taskId ? '编辑任务' : '创建检查任务' }}
                    </div>
                  </template>
                </a-form-item>
                <a-form-item label="任务名称" name="taskName" :rules="[{required: true, message: '请输入', trigger: 'blur'}]">
                      <a-input
                        v-model:value="formData.taskName"
                        placeholder="请输入任务名称"
                      />
                    </a-form-item>
                <a-form-item  label="执行周期" name="executeMode" :rules="[{required: true, message: '请选择', trigger: 'change'}]">
                  <a-radio-group v-model:value="formData.executeMode">
                    <a-radio value="MANUAL">手动执行</a-radio>
                    <a-radio value="SCHEDULED">定时执行</a-radio>
                    <a-radio value="CYCLE">周期执行</a-radio>
                    <a-radio value="IMMEDIATELY">立即执行</a-radio>
                  </a-radio-group>
                </a-form-item>
                <a-form-item  label="选择周期" name="cycleType" v-if="formData.executeMode === 'CYCLE'" class="execCycleCom" :required="true">
                 <a-radio-group v-model:value="formData.cycleType">
                    <a-radio value="day">天</a-radio>
                    <a-radio value="week">周</a-radio>
                    <a-radio value="month">月</a-radio>
                  </a-radio-group>
                </a-form-item>
                 <a-form-item :colon="false"  label=" " name="execCycle" v-if="formData.executeMode === 'CYCLE'" style="margin-left: -8px" >
                  <a-form-item-rest>
                    <!-- <a-select v-model:value="formData.execCycle" style="width: 80px" :options="timeTypeOptions" /> -->
                    <a-select v-if="formData.cycleType === 'week'" v-model:value="formData.cycleWeekDay" style="width: 200px; margin: 0 5px" :options="weekDataOptions" />
                    <a-select v-if="formData.cycleType === 'month'" v-model:value="formData.cycleMonthDay" style="width: 200px; margin: 0 5px" :options="dateOptions" />
                    <a-time-picker v-model:value="formData.cycleTime" value-format="HH:mm:ss"  :style="{ width: formData.cycleType === 'day' ? '100%' : '200px', marginLeft: '5px'}"  :allow-clear="false" />
                  </a-form-item-rest>
                </a-form-item>
                <a-form-item :colon="false"  label=" " name="scheduleDatetime" v-if="formData.executeMode === 'SCHEDULED'" style="margin-top: -16px" :rules="[{ required: true, message: '请选择时间！' }]">
                  <a-date-picker
                    v-model:value="formData.scheduleDatetime"
                    show-time
                    format="YYYY-MM-DD HH:mm:ss"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    @change="handleDateTimeChange"
                    style="width: 100%"
                  />
                </a-form-item>
                <a-form-item  :colon="false" label="任务类型:" :rules="[{required: true, message: '请选择', trigger: 'change'}]">
                  <a-checkbox-group v-model:value="formData.taskType" :options="taksTypeOptions"  @change="changeTaskType" :disabled="route.params.taskId"/>
                </a-form-item> 
              </div>
            <!-- </a-col> -->
          <!-- </a-row> -->
          <a-form-item :colon="false" label=" " class="cardContent" :label-col="{ span: 2 }" :wrapper-col="{ span: 15 }" v-if="formData.taskType.includes('采集')">
            <a-card title="采集配置 " :bordered="false">
              <a-form-item
                label="选择设备"
                :label-col="{ span: 3 }"
                :wrapper-col="{ span: 21 }"
                :required="true"
              >
                <a-button type="primary" style="margin-right: 10px" @click="selectDevice">
                  选择设备
                </a-button>
                <span v-if="formData.count">共 {{ formData.count }} 台</span>
              </a-form-item>

              <a-form-item
                label="采集策略"
                :label-col="{ span: 3 }"
                :wrapper-col="{ span: 21 }"
                v-if="policyOptions.length || checkBoxOptions.length"
                :required="policyOptions.length"
                class="specialItem"
              >
                <div class="custom-form-row">
                  <a-form-item
                    name="collectPolicy"
                    :rules="[{ required: !!policyOptions.length, message: '请选择策略！' }]"
                    v-if="policyOptions.length"
                    style="margin-bottom: 0"
                  >
                    <a-select
                      v-model:value="formData.collectPolicy"
                      :options="policyOptions"
                      placeholder="请选择"
                      style="width: 160px"
                    />
                  </a-form-item>

                  <!-- :rules="[{ required: !!checkBoxOptions.length, message: '请至少选择一项！', type: 'array', min: 1 }]" -->
                  <a-form-item
                    name="fileType"
                    v-if="checkBoxOptions.length"
                    style="margin-bottom: 0"
                  >
                    <a-checkbox-group
                      v-model:value="formData.fileType"
                      :options="checkBoxOptions"
                    />
                  </a-form-item>
                </div>
              </a-form-item>
            </a-card>
          </a-form-item>
            <a-form-item :colon="false" label=" " class="cardContent" :label-col="{ span: 2 }" :wrapper-col="{ span: 15 }" v-if="formData.taskType.includes('分析') && formData.taskType.length === 1">
            <a-card title="分析数据源" :bordered="false">
              <a-form-item label="数据源" name="dataSource" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" :required="true">
                <a-radio-group v-model:value="formData.dataSource">
                    <a-radio value="1">历史任务</a-radio>
                    <a-radio value="2">本地文件</a-radio>
                  </a-radio-group>
              </a-form-item>
              <a-form-item label="任务名称" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" :required="true">
                <a-button  type="primary" style="margin-right: 10px" @click="selectTask" v-if="formData.dataSource === '1'">
                  选择任务
                </a-button>
                 <div class="selected-tasks" v-if="formData.taskList.length > 0">
                    <div class="task-item" v-for="(task, index) in formData.taskList" :key="task.id">
                      <span style="color: #666666;font-size: 12px">{{ task.taskName }}</span>
                      <!-- <a-button type="text" danger @click="removeTask(index)"> -->
                        <CloseCircleFilled style="color: #cccccc" @click="deleteSelectTask(task.id)"/>
                      <!-- </a-button> -->
                    </div>
                  </div>
                <!-- <span v-if="formData.dataSource === '1'">{{ route.params.taskId ? formData.collectTypeDesc : formData.collectType }}：{{ formData.count }}</span> -->
                 <a-input-search
                    v-model:value="formData.localFileName"
                    @search="uploadFile"
                    style="width: 300px;margin-right: 8px"
                    readonly
                    v-if="formData.dataSource === '2'"
                  >
                    <template #enterButton>
                      <FolderOpenOutlined />浏览
                    </template>
                  </a-input-search>
                  <a-tooltip color="#4b4b4b" placement="right"  v-if="formData.dataSource === '2'">
                    <template #title>在本软件无法纳管设备的情况下，可以使用人工采集的结果进行离线巡检。请选择存放诊断文件(display diagnostic-information或命令回显文件的路径</template>
                    <QuestionCircleFilled style="color:#2487ff"/>
                  </a-tooltip>
                  <input 
                      ref="fileInput"
                      type="file"
                      style="display: none"
                      multiple
                      @change="handleFileChange"
                    >
              </a-form-item>
            </a-card>
          </a-form-item>
          <a-form-item :colon="false" label=" " class="cardContent" :label-col="{ span: 2 }" :wrapper-col="{ span: 15 }" v-if="formData.taskType.includes('分析')">
            <a-card title="分析配置 " :bordered="false">
              <a-form-item label="分析方式" name="dataSource" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" :required="true">
                <a-radio-group v-model:value="formData.analysisType">
                    <a-radio value="cloud">云端分析</a-radio>
                    <a-radio value="local" :disabled="true">本地分析</a-radio>
                  </a-radio-group>
                  <a-tooltip color="#4b4b4b" placement="right">
                    <template #title>本功能仅高级激活可用，点击右上角用户图标查看激活方式，跳转激活</template>
                    <QuestionCircleFilled style="color:#2487ff"/>
                  </a-tooltip>
              </a-form-item>
              <a-form-item label="分析场景" name="analysisScene" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" :required="true">

                <a-form-item-rest label="分析场景" >
                  <a-select
                  v-model:value="formData.analysisScene"
                  :options="analysisSceneOptions"
                    placeholder="请选择"
                    style="width: 160px;margin-right: 12px"
                    @change="changeScene"
                    :disabled="true"
                  />
                  <a-select
                    v-if="['IT智慧关怀','软件产品检查'].includes(formData.analysisScene)"
                    v-model:value="formData.analysisSecondScene"
                    :options="dealOptions"
                    placeholder="请选择"
                    style="width: 160px;margin-right: 12px"
                    :disabled="true"
                    />
                  </a-form-item-rest>
                </a-form-item>
                <template v-if="formData.analysisScene === 'CT通用巡检'">
                  <a-form-item label="脱敏上传" name="desensitization" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" :required="true">
                    <a-switch v-model:checked="formData.desensitization" style="margin-right: 8px"/>
                     <a-tooltip color="#4b4b4b" placement="right">
                      <template #title>开启后，对IP、Sysname等脱敏处理，分析结果及报告相关内容将被修改，<span
                          class="link"
                          @click="viewDesensitizationRule"
                        >点击查看</span>脱敏规则</template>
                      <QuestionCircleFilled style="color:#2487ff"/> 
                    </a-tooltip>
                  </a-form-item>
                  <a-form-item label="运营商配置合规" name="analysisCarrierScene" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }" >
                    <a-select
                      v-model:value="formData.analysisCarrierScene"
                      :options="carrierScenarioOptions"
                      placeholder="请选择运营商配置合规"
                      style="width: 40%"
                    />
                  </a-form-item>
                  <a-form-item label="场景化巡检" name="analysisScenarization" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }"> 
                    <a-select
                      v-model:value="formData.analysisScenarization"
                      :options="inspectionScenarioOptions"
                      placeholder="请选择场景化巡检"
                      @change="inspectionScenarioChange"
                      style="width: 40%"
                    />
                    <a-form-item-rest>
                      <a-radio-group
                        v-if="formData.analysisScenarization === 'mobile'"
                        v-model:value="formData.newEquipment"
                        style="margin-top: 10px; margin-left: 10px"
                      >
                        <a-radio :value="true">
                          新入网设备
                        </a-radio>
                        <a-radio :value="false">
                          已落地设备
                        </a-radio>
                      </a-radio-group>
                    </a-form-item-rest>
                  </a-form-item>
                </template>
                <template v-if="formData.analysisScene === 'IT智慧关怀'">
                  <a-form-item
                    label="合同号"
                    name="analysisContractNum"
                    :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }"
                  >
                    <a-input
                      v-model:value="formData.analysisContractNum"
                      placeholder="请输入合同号"
                      style="width: 40%"
                    />
                  </a-form-item>
                  <a-form-item
                      label="BOM"
                      name="analysisBomNum"
                      v-if="formData.analysisSecondScene === '3PAR存储' || formData.analysisSecondScene === 'SAN交换机'"
                      :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }"
                      :required="true"
                    >
                      <a-input v-model:value="formData.analysisBomNum" placeholder="请输入BOM" style="width: 40%"/>
                    </a-form-item>
                </template>
                <template v-if="['软件产品检查', 'CT通用巡检'].includes(formData.analysisScene)">
                  <a-form-item label="检查类型" name="analysisCheckType" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }">
                      <a-radio-group v-model:value="formData.analysisCheckType">
                          <a-radio value="通用巡检">通用巡检</a-radio>
                          <a-radio value="专项巡检">专项巡检</a-radio>
                          <a-radio value="交维检查-新增项目">交维检查-新增项目</a-radio>
                          <a-radio value="交维检查-扩容项目">交维检查-扩容项目</a-radio>
                          <a-radio value="变更检查">变更检查</a-radio>
                        </a-radio-group>
                    </a-form-item>
                    <a-form-item label="脱敏上传" name="desensitization" v-if="formData.analysisSecondScene === 'ADNET解决方案'" :label-col="{ span: 3 }" :wrapper-col="{ span: 21 }">
                      <a-switch v-model:checked="formData.desensitization" style="margin-right: 8px"/>
                      <a-tooltip color="#4b4b4b" placement="right">
                      <template #title>开启后，对IP、Sysname等脱敏处理，分析结果及报告相关内容将被修改，<span
                          class="link"
                          @click="viewDesensitizationRule"
                        >点击查看</span>脱敏规则</template>
                      <QuestionCircleFilled style="color:#2487ff"/> 
                    </a-tooltip>
                    </a-form-item>
                </template>
            </a-card>
          </a-form-item>
        </a-form>
      </a-card>
      <div style="display: flex;justify-content: center;padding: 12px;position: absolute;bottom: -56px;box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);background: #fff;width: 100%">
        <a-button type="primary"  @click="submitForm">
          {{ route.params.taskId ? '确定' : '创建'}}
        </a-button>
        <a-button style="margin-left: 10px" @click="goback">
          取消
        </a-button>
      </div>

      <SelectDeviceModal
        ref="SelectDeviceModalRef" @submit-success="submitSuccess"
      />
      
      <SelectTaskModal
        ref="SelectTaskModalRef"
        @submit-success="submitTaskSuccess"
      />
      <desensitization-rule ref="desensitizationRuleRef" />
    </a-spin>
  <!-- </page-container> -->
</template>

<style scoped>
.title .content {
  font-size: 16px;
  font-weight: 600;
}
.cardContent :deep(.ant-card) {
  background-color: #f7f7f7;
}
.cardContent :deep(.ant-card .ant-card-head) {
  background-color: #f7f7f7;
  border-bottom: 1px solid #e8e8e8;
  min-height: 40px;
  font-size: 14px;
  font-weight: 600
}
.cardContent :deep(.ant-form-item.execCycleCom) {
  margin-bottom: 0px;
}
 .link {
  color: #2487FF;
  cursor: pointer;
}

.selected-tasks {
  margin-top: 10px;
}

.task-item {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 4px;
  width: 50%
}

.task-item span {
  flex: 1;
}

.task-item button {
  margin-left: 8px;
}

.custom-form-row {
  display: flex;          
  align-items: center;    
  gap: 12px;              
}

.cardContent /deep/ .specialItem.ant-form-item {
  margin-bottom: 0
}
</style>
