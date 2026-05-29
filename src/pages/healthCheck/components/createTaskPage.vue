<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as CONFIG from '@/pages/device/config'
import { CT, HUAWEI_CT, IT, SW, YZ } from '@/pages/inspection/analyze/config'
import { createMaxLengthRule } from '@/pages/device/config'
import SelectDeviceModal from '@/pages/inspection/collection/components/SelectDeviceModal.vue'
import { collectTaskDetail, createTask, editCollectTask, taskStrategy } from '@/api/inspection/collection'
import desensitizationRule from '@/pages/inspection/analyze/module/desensitizationRule.vue'
import { selectByDeviceSubmit } from '@/api/inspection/analyze/index.ts'

const modeType = useModeType()
const devUuids = computed(() => {
  return JSON.parse(localStorage.getItem('devUuids') || '[]').map(item => item.uuid)
})
const route = useRoute()
const props = reactive({
  isTaskList: route.params.isTaskList,
  taskId: route.params.taskId,
  inspectionType: route.query.inspectionType,
})
const router = useRouter()
const message = useMessage()
const pageLoading = ref(false)
const SelectDeviceModalRef = ref()
const { orgUuid } = storeToRefs(useAppStore())
const analyzeScenario = ref('CT通用巡检')
const formData = ref({
  taskName: '',
  analyseTaskName: '',
  strategy: undefined,
  fileType: [],
  autoAnalyse: true,
  selectMethod: 'cloud',
  desensitize: true,
  checkType: undefined,
  operator: undefined,
  scenarioization: undefined,
  count: 0,
  collectType: '',
  execCycle: 'day',
  execWeek: 1,
  execDay: 1,
  execTime: new Date().toTimeString().split(' ')[0],
  timingExec: false,
})
const requireFileType = computed(() => formData.value.collectTypeValue === 'H3C_SERVER' || formData.value.collectTypeValue === 'HPE_SERVER')

const rules = computed(() => {
  return {
    analyseTaskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }, createMaxLengthRule(50)],
    fileType: [{ required: requireFileType.value, message: '请选择', trigger: 'change' }],
    strategy: [{ required: true, message: '请选择策略', trigger: 'change' }],
    autoAnalyse: [{ required: true, message: '请选择', trigger: 'change' }],
    timingExec: [
      {
        validator: (_, value) => {
          if (value) {
            console.log(formData.value.execCycle)
            // 如果勾选了，检查其他字段
            if (!formData.value.execCycle) {
              return Promise.reject(new Error('请选择执行周期'))
            }
            if (formData.value.execCycle === 'week' && !formData.value.execWeek) {
              return Promise.reject(new Error('请选择周'))
            }
            if (formData.value.execCycle === 'month' && !formData.value.execDay) {
              return Promise.reject(new Error('请选择日期'))
            }
            if (!formData.value.execTime) {
              return Promise.reject(new Error('请选择执行时间'))
            }
          }
          return Promise.resolve()
        },
        trigger: ['change', 'blur'],
      },
    ],
  }
})
const newFormData = ref({
  selectMethod: 'cloud',
  desensitization: true,
})
const collectTypeVal = ref('')
const deviceUuids = ref([])
const policyOptions = ref([])
const checkBoxOptions = ref([])
const weekDataOptions = CONFIG.weekDataOptions
const timeTypeOptions = CONFIG.timeTypeOptions
// const quarterOptions = CONFIG.quarterOptions;
// const monthOptions = CONFIG.monthOptions;
const dateOptions = CONFIG.dateOptions
const layout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 19 },
}
const rightLayout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 8 },
}
let firstScene = ''
let secondScene = ''
const formDataRef = ref(null)
// const analyzeSceneRef = ref(null)
// function analyseChange(e) {
//   if (!e.target.checked) {
//     analyzeSceneRef.value.resetForm()
//   }
// }
const disabledCreated = computed(() => props.isTaskList && !deviceUuids.value.length)
async function submitForm(type) {
  try {
    await Promise.all([formDataRef.value.validateFields()])
    console.log(formData.value)
    const { execCycle, execTime, execDay, execWeek, strategy, analyseTaskName, autoAnalyse, fileType, collectTypeValue, timingExec, desensitize } = formData.value
    const { bom, contractNum, inspectionScenario, carrierScenario, taskName, analysisCheckType, selectMethod, newEquipment } = newFormData.value
    const dealType = (key) => {
      return fileType.includes(key)
    }
    let defaultPolicyType = ''
    let defaultCheckType = ''
    // 网络设备、云智、服务器类型的数据，特殊处理
    if (firstScene === CT) {
      // 诊断文件默认勾选
      defaultPolicyType = 'NONE_CMD'
      defaultCheckType = '通用巡检'
    }
    else if (firstScene === SW && secondScene === YZ) {
      // 采集策略默认全量采集
      defaultPolicyType = 'FULL_CLOUD'
      defaultCheckType = '通用巡检'
    }
    else if (firstScene === IT) {
      // 日志采集和健康信息采集默认勾选
    }
    const postData = {
      taskId: route.params.taskId,
      areaUuid: route.query.areaUuid || orgUuid.value, // 当前局点Uuid
      deviceUuids: props.inspectionType === 'oneKey' ? devUuids.value : deviceUuids.value, // 选择的设备Id列表
      collectType: collectTypeValue, // 采集类型
      strategy: defaultPolicyType, // 选择的策略
      taskName: analyseTaskName, // 任务名称
      collectDiag: firstScene === CT || collectTypeValue === HUAWEI_CT, // 网络设备-是否勾选诊断文件 @lianglulu确认采集类型 HUAWEI_CT 默认collectDiag 传true
      collectLogfile: dealType('collectLogfile'), // 网络设备-是否勾选日志文件
      collectDiagFile: dealType('collectDiagFile'), // 网络设备-是否勾选诊断日志
      collectServerLog: firstScene === IT, // 服务器-是否勾选日志采集
      collectServerInfo: firstScene === IT, // 服务器-是否勾选服务器日志采集
      collectCloudAll: dealType('collectCloudAll'), // 云数-是否收集全部信息
      autoAnalyse: true, // 是否勾选采集完成自动分析
      desensitize: modeType.value === 'ONLINE' ? desensitize : false, // 网络设备、解决方案-是否脱敏上传
      start: type === 'start', // 是否创建并且开始
      analyseTaskName, // 分析任务名称
      scene: firstScene, // 选择的分析场景
      secondScene, // 选择的二级分析场景
      analysisType: modeType.value === 'ONLINE' ? 'cloud' : 'offline', // 选择的分析方式
      checkType: defaultCheckType, // 网络设备、软件产品-选择的检查类型
      carrierScenario, // 网络设备-选择的运营商配置合规
      inspectionScenario, // 网络设备-选择的场景化巡检
      contractNum, // IT智慧关怀-合同号
      bomNum: bom, // IT智慧关怀（3Par、SAN）-BOM号
      timingExec,
      execCycle,
      execDay,
      execTime,
      execWeek,
      execMonth: '',
      execQuarter: '',
      newEquipment,
    }
    pageLoading.value = true
    const updateApi = route.params.taskId ? editCollectTask : createTask
    updateApi(postData)
      .then((res) => {
        if (res.code === 0) {
          message.success(res?.message)
          router.push({ name: 'InspectionCollection' })
        }
        else {
          message.error(res?.message || '一键巡检失败')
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
function checkboxChange(e) {
  if (e.target.checked) {
    Object.assign(formData.value, {
      execCycle: 'day',
      execWeek: 1,
      execDay: 1,
      execTime: new Date().toTimeString().split(' ')[0],
    })
  }
  else {
    Object.assign(formData.value, {
      execCycle: '',
      execWeek: '',
      execDay: '',
      execTime: '',
    })
  }
}

function goback() {
  router.back()
}
function selectDevice() {
  SelectDeviceModalRef.value?.open(orgUuid.value, props.taskId, deviceUuids.value)
}
function submitSuccess(res, uuids) {
  const { scene, sceneName, count, collectType, strategyList = [], checkBoxList = [], collectTypeValue } = res
  policyOptions.value = strategyList.map(m => ({ label: m.display, value: m.value }))
  checkBoxOptions.value = checkBoxList
  deviceUuids.value = uuids
  analyzeScenario.value = sceneName ? `${scene}-${sceneName}` : scene
  firstScene = scene
  secondScene = sceneName
  Object.assign(formData.value, { count, collectType, collectTypeValue })
}

function getTaskStrategy() {
  taskStrategy(devUuids.value)
    .then((res) => {
      if (res.code === 0) {
        const { count, collectType, collectTypeValue, strategyList = [], checkBoxList = [] } = res.data
        policyOptions.value = strategyList.map(m => ({ label: m.display, value: m.value }))
        checkBoxOptions.value = checkBoxList
        Object.assign(formData.value, { count, collectType, collectTypeValue })
        // 执行获取分析场景的接口
        const param = JSON.parse(localStorage.getItem('devUuids')).map(item => ({ deviceCollectType: formData.value.collectType, deviceType: item.type2 }))
        selectByDeviceSubmit(param).then((res) => {
          console.log(res)
          if (res.code === 0) {
            const { scene, sceneName } = res?.data
            analyzeScenario.value = sceneName ? `${scene}-${sceneName}` : scene
            firstScene = res?.data?.scene
            secondScene = res?.data?.sceneName
          }
        })
      }
      else {
        message.error(res.message)
      }
    })
    .catch((error) => {
      console.log(error, 'error')
    })
    .finally(() => {})
}

const desensitizationRuleRef = ref(null)
function viewDesensitizationRule() {
  // 查询脱敏规则数据
  nextTick(() => {
    desensitizationRuleRef.value.getDesensitizationRuleData()
  })
}
onMounted(() => {
  if (props.inspectionType === 'oneKey') {
    // 一键巡检执行的代码
    getTaskStrategy()
  }
  // 处理编辑进来的回显
  if (route.params.taskId) {
    collectTaskDetail(route.params.taskId).then((res) => {
      deviceUuids.value = res.data.deviceUuids
      firstScene = res.data.scene
      secondScene = res.data.secondScene
      Object.assign(formData.value, { ...res.data, count: deviceUuids.value.length, collectTypeValue: res.data.collectType })
    })
  }
})
window.addEventListener('storage', (event) => {
  if (event.key === 'devUuids') {
    if (!event.newValue) {
      router.push({ name: 'Device' })
    }
  }
})
onBeforeUnmount(() => {
  localStorage.removeItem('devUuids')
})
</script>

<template>
  <!-- <page-container> -->
    <a-spin :spinning="pageLoading">
      <a-card :bordered="false" style="min-height: calc(100vh - 190px);">
        <a-form v-bind="layout" ref="formDataRef" :model="formData" :rules="rules">
          <a-row style="height: 100%">
            <a-col :span="7" :offset="1">
              <div>
                <a-form-item :colon="false" class="title" :label-col="{ span: 6 }">
                  <template #label>
                    <div class="content">
                      {{ route.params.taskId ? '编辑任务' : '创建任务' }}
                    </div>
                  </template>
                </a-form-item>
                <a-form-item label="选择设备">
                  <a-button v-if="props.inspectionType !== 'oneKey'" type="primary" style="margin-right: 10px" @click="selectDevice">
                    选择设备
                  </a-button>
                  <span v-if="formData.collectType">{{ route.params.taskId ? formData.collectTypeDesc : formData.collectType }}：{{ formData.count }}</span>
                </a-form-item>
                <a-form-item v-if="modeType === 'ONLINE'" label="脱敏上传" name="desensitize">
                  <a-switch v-model:checked="formData.desensitize" />
                </a-form-item>
                <a-form-item v-if="modeType === 'ONLINE'" :colon="false" label=" ">
                  <a-alert type="info" show-icon :banner="true">
                    <template #message>
                      开启后，对IP、Sysname等脱敏处理，分析结果及报告相关内容将被修改。<span
                        class="link"
                        @click="viewDesensitizationRule"
                      >点击查看脱敏规则</span>
                    </template>
                  </a-alert>
                </a-form-item>
                <a-form-item label="定时执行" name="timingExec">
                  <div>
                    <a-checkbox v-model:checked="formData.timingExec" style="margin: 8px 0" @change="checkboxChange" />
                  </div>
                  <a-form-item-rest v-if="formData.timingExec">
                    <a-select v-model:value="formData.execCycle" style="width: 80px" :options="timeTypeOptions" />
                    <!-- <a-select
                      v-model:value="formData.execQuarter"
                      style="width: 80px;margin: 0 5px"
                      :options="quarterOptions"
                    ></a-select> -->
                    <!-- <a-select
                      v-model:value="formData.execMonth"
                      style="width: 80px;margin: 0 5px"
                      :options="monthOptions"
                    ></a-select> -->
                    <a-select v-if="formData.execCycle === 'week'" v-model:value="formData.execWeek" style="width: 80px; margin: 0 5px" :options="weekDataOptions" />
                    <a-select v-if="formData.execCycle === 'month'" v-model:value="formData.execDay" style="width: 80px; margin: 0 5px" :options="dateOptions" />
                    <a-time-picker v-model:value="formData.execTime" value-format="HH:mm:ss" style="margin-left: 5px" :allow-clear="false" />
                  </a-form-item-rest>
                </a-form-item>
                <a-form-item label="任务名称" name="analyseTaskName">
                  <a-input v-model:value="formData.analyseTaskName" placeholder="请输入任务名称" autocomplete="off" />
                </a-form-item>
              </div>
            </a-col>
          </a-row>
        </a-form>
        <div class="button-group">
          <a-space>
            <a-alert v-if="disabledCreated" message="选择设备后才能创建" banner />
            <a-button @click="goback">
              取消
            </a-button>
            <a-button type="primary" :disabled="disabledCreated" @click="submitForm()">
              {{ route.params.taskId ? '确定' : '创建' }}
            </a-button>
            <a-button type="primary" :disabled="disabledCreated" @click="submitForm('start')">
              {{ route.params.taskId ? '确定并开始' : '创建并开始' }}
            </a-button>
          </a-space>
        </div>
        <SelectDeviceModal ref="SelectDeviceModalRef" @submit-success="submitSuccess" />
        <!-- 查看脱敏规则的modal -->
        <desensitization-rule ref="desensitizationRuleRef" />
      </a-card>
    </a-spin>
  <!-- </page-container> -->
</template>

<style scoped>
.title.ant-form-item {
  margin-bottom: 16px !important;
}
.title .content {
  font-size: 16px;
  font-weight: 600;
}
.button-group {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid var(--pro-ant-color-border-secondary);
  padding-top: 20px;
  position: absolute;
  right: 24px;
  bottom: 24px;
}
.link {
  color: blue;
  cursor: pointer;
}
</style>
