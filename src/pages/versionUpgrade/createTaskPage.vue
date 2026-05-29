<script lang="ts" setup>
import { computed, nextTick, onMounted,onBeforeUnmount, ref,createVNode, watch} from 'vue'
import { message, Modal } from 'ant-design-vue'
import {
  ExclamationCircleOutlined,
  LeftOutlined,
  ExclamationCircleFilled
} from '@ant-design/icons-vue';
import dayjs from 'dayjs';
import { useRoute, useRouter } from 'vue-router'
import templateModal from './modules/templateModal.vue'
import templateOperate from './modules/templateOperate.vue'
import { templateData,validStep, generateUUID, isExecuting, isClosed, detailFlag, cloneFlag, editFlag, createFlag } from './config'
import PreviewModal from './modules/preview-modal.vue'
// import * as CONFIG from './config'
// import SelectTaskModal from './components/SelectTaskModal.vue'
import SelectDeviceModal from './modules/SelectDeviceModal.vue'
import { getAllTemplateListApi, uploadUpgradeFile, deleteUpgradeFile, getTemplateStateList, updateTask, upgradeTaskDetail,taskCloneNum,cloneTaskFile, taskStatistic, taskDeviceIsRunning, taskTemplatePreview } from '@/api/versionUpgrade/index.ts'
import { cloneDeep } from 'lodash-es'
// import desensitizationRule from './modules/desensitizationRule.vue'
// import { createCollectTask,collectTaskDetail,editCollectTask } from '@/api/healthChcek/index.ts'
const route = useRoute()
const router = useRouter()
const pageLoading = ref(false)
const layout = {
  labelCol: { style:{width: '90px'} },
  wrapperCol: { span: 7 },
}

const props = defineProps({
  useType: {
    type: String,
  },
  taskStatus: {
    type: Number,
  },
})
const isTaskClosed = computed(()=> {
  return route.query.taskStatus === isClosed || props.taskStatus === isClosed
})
const isStatusExecuting = computed(()=> {
  return route.query.taskStatus === isExecuting || props.taskStatus === isExecuting
})
const isExecutingFlag = ref(false)
const generateTaskName = () => {
  const prefix = '版本升级任务';
  const dateStr = dayjs().format('YYYYMMDDHHmmss'); // 格式化为 20250101
  return `${prefix}${dateStr}`;
};
const formData = ref({
  taskName: generateTaskName(),
  upgradePolicy: [],
  count: 0,
  devices: [],
  originalId: '',
  templateName: ''
})
const rules = {
  versionFile: [
    {
      validator: (_, value) => {
        // 验证 versionFileData 数组不为空
        if (versionFileData.value.length === 0) {
          return Promise.reject(new Error('请至少上传一个版本文件'));
        }
        return Promise.resolve();
      },
      trigger: 'change'
    }
  ],
  upgradePolicy: [
    {
      validator: (_, value) => {
        // 验证 upgradePolicy 数组至少选中一个
        if (formData.value.upgradePolicy.length === 0) {
          return Promise.reject(new Error('请至少选择一个升级策略'));
        }
        return Promise.resolve();
      },
      trigger: 'change'
    }
  ]
};
const upgradePolicyOptions = ref([
  {label: '设为下次启动', value: 1},
  {label: '设为备份启动', value: 2},
])

const changeTaskType = (val)=> {
  console.log(val)
  if(val.length === 0) {
    formData.value.upgradePolicy = echoTaskType.value
    return message.warning('至少选择一种升级策略！')
  }
}
const echoTaskType = ref([])
watch(
  () => formData.value.upgradePolicy,
  (newVal, oldVal) => {
    echoTaskType.value = newVal
  },
  { deep: true,immediate: true }
);
function deleteAllFile() {
  if(versionFileData.value.length) {
    deleteUpgradeFile(versionFileData.value).then(res=> {
    })
  }
}
const isEditPage = ()=> route.query.operateType === editFlag;
const iscreatePage = ()=> route.query.operateType === createFlag;
const isClonePage = ()=> route.query.operateType === cloneFlag;
const isDetailPage = ()=> route.query.operateType === detailFlag;
function goback() {
  if(!isEditPage() && !isDetailPage()) {
    deleteAllFile()
  }
  router.push({ name: 'VersionUpgrade', query: { tabKey: 'upgradeTask' } })
}
const formDataRef = ref()
async function submitForm() {
  try {
    await formDataRef.value.validate()
    if(!formData.value.count) {
      return message.error('请选择设备')
    }
    if(formData.value.upgradePolicy.length === 0) {
      return message.warning('至少选择一种升级策略！')
    }
    if(!versionFileData.value.length) {
      return message.warning('请上传版本文件')
    }
    const allMd5Valid = versionFileData.value.every(item => {
      if (item.newMd5 && item.newMd5 !== item.md5) {
        message.error(`文件名称为"${item.fileName}"的md5值不正确，请修改`);
        return false; // 发现错误，终止循环
      }
      return true;
    });

    if (!allMd5Valid) {
      return
    }
    const { deviceList, originalId,templateName,taskName, upgradePolicy,taskTemplateId } = formData.value;
    console.log(deviceList, 'deviceList')
    if(!originalId) {
      return message.warning('请选择配置模板')
    }
    const newDeviceList = deviceList.map(item=> {
      return {uuid: item.uuid, deviceName: item.name, deviceIp: item.ip, deviceCategory: item.type2, deviceVersion: item.version, deviceModel: item.model, devicePatch: item.patch, connectInfo: '未验证',connectFlag: 2, id: item.id}
    })
    let dealTaskType = 0;
    if(upgradePolicy.length === 2) {
      dealTaskType = 2;
    } else {
      if(upgradePolicy[0] === 1) {
        dealTaskType = 0;
      } else {
        dealTaskType = 1;
      }
    }

    versionFileData.value.forEach(item=> {
      item.fileOrder = item.number;
      item.md5 = item.newMd5 || undefined;
      if(item.resetFlag || isClonePage() || iscreatePage()) {
        item.id = null
      }
    });
    const needDeleteFileData = versionFileData.value.filter(item=> {
      return item.deleteFlag
    })

    const stageList = cloneDeep(templateStateList.value);
    if(isClonePage() || iscreatePage()) {
      newDeviceList.forEach(item=> {
        item.id = undefined
      })
      stageList.forEach(item=> {
        item.id = undefined
      })
    }
    const postData = {
      id: isEditPage() ? route.params.taskId : undefined,
      cloneTaskId: isClonePage() ? route.params.taskId : undefined,
      taskTemplateId: isEditPage() ? taskTemplateId: undefined,
      taskName, // 任务名称
      originalId, //模板id
      templateName, //模板名称
      devices: newDeviceList, // 选择的设备Id列表
      upgradePolicy: dealTaskType,//升级策略(0:设为下次启动,1:设为备份启动2:两个都选）
      taskStages: stageList,
      taskFiles: versionFileData.value
    }
    console.log(postData)
    pageLoading.value = true
    updateTask(postData)
      .then((res) => {
        if (res.code === 0) {
          message.success(res?.message)
          deleteUpgradeFile(needDeleteFileData).then(()=> {
          })
          router.push({ name: 'VersionUpgrade' })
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
const SelectDeviceModalRef = ref()
const devices = ref([])
function selectDevice() {
  SelectDeviceModalRef.value?.open(route.params.taskId, devices.value)
}
function submitSuccess(res) {
  const { analysisScene, analysisSecondScene, count, collectType,collectTypeValue, deviceList = [] } = res
  console.log(deviceList, 'deviceList')
  Object.assign(formData.value, { count, collectType, collectTypeValue, analysisScene, analysisSecondScene, deviceList })
  console.log(formData.value)
}

 const isRunnningFunc = async()=> { 
  let response = await taskDeviceIsRunning(route.params.taskId);
    if(!response.data) {  //如果设备通信中，所有阶段禁用
      stageData.value.forEach(item=> {
        item.isDisabled = true 
      })

    } else {  //没有设备通信中的话，那就以taskStatistic接口中返回的数据为准
      let res = await taskStatistic(route.params.taskId)
      stageData.value = res?.data || [];
      stageData.value.forEach(item=> {
        if(item.isExecution && item.successNum) {
          item.isDisabled = true
        }
      })
      clearInterval(executeTimer.value)
    }
    isExecutingFlag.value = !response.data;
}
const echoFormData = ref({})
const echoFormDataFunc = (data)=> {
  console.log(formData, 'formData')
  let { taskDevice,taskFiles,taskName, taskTemplate, taskTemplateStages, upgradePolicy } = data  || {}
        devices.value = (taskDevice || []).map(item=>{
          let { deviceIp, deviceModel,deviceName,deviceCategory,uuid,deviceVendor, deviceVersion, ...restVal } = item
          return ({ip: deviceIp, model: deviceModel,name: deviceName, type2: deviceCategory, vendor: deviceVendor,deviceVversionersion: deviceVersion , uuid,...restVal})
        } )
        // 处理升级策略的回显
        let newTaskType = []
        if(upgradePolicy === 0) {
          newTaskType = [1]
        } else if(upgradePolicy === 1) {
          newTaskType = [2]
        } else {
          newTaskType = [1,2]
        }
        console.log(taskTemplateStages, 'taskTemplateStages', stageData.value)
        templateStateList.value = taskTemplateStages.map(item=> {
          return {
            ...item,
            id: isClonePage() ? undefined: item.id,
            taskTemplateId: isClonePage() ? undefined: item.taskTemplateId, //克隆后的阶段信息中id和taskTemplateId也置空
            isDisabled: isStatusExecuting.value ? (stageData.value.find(stage=> stage.stageNameEn === item.stageNameEn)?.isDisabled || false) : false
          }
        });
        console.log(templateStateList.value);
        if(!isClonePage()) { //克隆不使用克隆对象的文件列表
          versionFileData.value = taskFiles;
        }
        Object.assign(formData.value, { ...data, deviceList: devices.value,upgradePolicy: newTaskType, count: taskDevice.length, templateName: taskTemplate.templateName, originalId:taskTemplate.originalId,taskTemplateId:taskTemplate.id  })
}
const resetFormData = ()=> {
  echoFormDataFunc(echoFormData.value);
  const changeFileData = echoFormData.value.filter(item=> versionFileData.value.find(file=> file.filePath !== item.filePath));
  if(changeFileData.length) {
    // 放弃修改需要删除的文件情况  1、新增文件  2、新增文件在删除
     deleteUpgradeFile(changeFileData.filter(item=> !item.id)).then(()=> {})
  }
  
}
onBeforeUnmount(() => {
  localStorage.removeItem('upgradeFileList')
})
const allTemplateList = ref([])
const stageData = ref([])
const executeTimer = ref(null)
onMounted(async() => {
  versionFileData.value = JSON.parse(localStorage.getItem('upgradeFileList') || '[]')
  getAllTemplateListApi({}).then(res=> {
    if(res.code === 0) {
      allTemplateList.value = res?.data || [];
    } else {
      allTemplateList.value = []
    }
  })

  // 处理编辑进来的回显
  if (route.params.taskId) {
      if(isStatusExecuting.value) {
        // let res = await taskStatistic(route.params.taskId)
        // stageData.value = res?.data || [];
        // stageData.value.forEach(item=> {
        //   if(item.isExecution && item.successNum) {
        //     item.isDisabled = true
        //   }
        // })
        isRunnningFunc()
        executeTimer.value = setInterval(async()=> {
          isRunnningFunc()
        }, 2000)
      }
      upgradeTaskDetail(route.params.taskId).then((res) => {
        echoFormData.value = cloneDeep(res?.data || {})
        console.log(res)
        echoFormDataFunc(res?.data || {})
        // let { taskDevice,taskFiles,taskName, taskTemplate, taskTemplateStages, upgradePolicy } = res.data  || {}
        // devices.value = (taskDevice || []).map(item=>{
        //   let { deviceIp, deviceModel,deviceName,deviceCategory,uuid,deviceVendor, deviceVersion, ...restVal } = item
        //   return ({ip: deviceIp, model: deviceModel,name: deviceName, type2Code: deviceCategory, vendor: deviceVendor,deviceVversionersion: deviceVersion , uuid,...restVal})
        // } )
        // // 处理升级策略的回显
        // let newTaskType = []
        // if(upgradePolicy === 0) {
        //   newTaskType = [1]
        // } else if(upgradePolicy === 1) {
        //   newTaskType = [2]
        // } else {
        //   newTaskType = [1,2]
        // }
        // console.log(taskTemplateStages, 'taskTemplateStages', stageData.value)
        // templateStateList.value = taskTemplateStages.map(item=> {
        //   return {
        //     ...item,
        //     isDisabled: isStatusExecuting.value ? (stageData.value.find(stage=> stage.stageNameEn === item.stageNameEn)?.isDisabled || false) : false
        //   }
        // });
        // console.log(templateStateList.value)
        // versionFileData.value = taskFiles;
        // Object.assign(formData.value, { ...res.data, deviceList: devices.value,upgradePolicy: newTaskType, count: taskDevice.length, templateName: taskTemplate.templateName, originalId:taskTemplate.originalId,taskTemplateId:taskTemplate.id  })
        console.log(formData.value)
        if(isClonePage()) {
          taskCloneNum(route.params.taskId).then(res=> {
            if(res.code === 0) {
              formData.value.taskName = `${formData.value.taskName}_${res.data + 1}`;
            } else {
              formData.value.taskName = `${formData.value.taskName}`;
            }
          })
          cloneTaskFile(route.params.taskId).then(res=> {
            if(res.code === 0) {
              versionFileData.value = res?.data || []
            } else {
              versionFileData.value = [];
            }
          })
        }
      })
  }
})

onBeforeUnmount(()=> {
  clearInterval(executeTimer.value)
})
const versionFileData = ref([]);
const isUploading = ref(false)
const handleFileChange = async(event) => {
  const files = event.target.files;
  console.log(files)
 if (!files || files.length === 0) return;

  //文件格式校验
  const allowedExtensions = ['.ipe', '.bin'];
  const invalidFiles = Array.from(files).filter(
    file => !allowedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
  );

  if (invalidFiles.length > 0) {
    message.error('只能上传 .ipe 或 .bin 格式的文件！');
    return; 
  }
  try {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('file', files[i]);
    }
    isUploading.value = true;
    const res = await uploadUpgradeFile(formData);
    isUploading.value = false;
    if(res.code === 0) {
      versionFileData.value.push({...res.data, number: versionFileData.value.length + 1, newMd5: ''})
      addNumberToData()
    } else {
      message.error(res.message || '文件上传失败');
    }
    event.target.value = '';
    
  } catch (error) {
    console.error('文件上传失败:', error);
    message.error('文件上传失败');
    isUploading.value = false;
  }
};
const addNumberToData = ()=> {
  versionFileData.value.forEach((item, index)=> {
    item.number = index + 1
  })
  localStorage.setItem('upgradeFileList', JSON.stringify(versionFileData.value));
}
const deleteFileFunc = (record)=> {
  let { fileName, fileSize, fileType, md5, filePath } = record;
  Modal.confirm({
    title: '是否确认删除所选择的文件?',
    closable: true,
    centered: true,
    cancelText: '取消',
    okText: '确认',
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      // 前端删除，确认的时候在调用接口
      message.success('删除成功');
      // versionFileData.value = versionFileData.value.filter(item=> item.filePath !== filePath);
      versionFileData.value.forEach(item=> {
        if(item.filePath === filePath) {
          item.deleteFlag = true;
        }
      })
      // deleteUpgradeFile([{fileName, fileSize, fileType, md5, filePath}]).then(res=> {
      //   if(res.code === 0) {
      //     addNumberToData()
      //   } else {
      //     message.error(res?.message);
      //   }
      // })
    },
  })
}
const moveUp = (record) => {
  const currentIndex = versionFileData.value.findIndex(item => item.filePath === record.filePath);
  if (currentIndex <= 0) return; // 已经在最上面，不能上移
  
  // 交换当前行和上一行的位置
  const temp = versionFileData.value[currentIndex - 1];
  versionFileData.value[currentIndex - 1] = versionFileData.value[currentIndex];
  versionFileData.value[currentIndex] = temp;
  addNumberToData()
};

const moveDown = (record) => {
  const currentIndex = versionFileData.value.findIndex(item => item.filePath === record.filePath);
  if (currentIndex >= versionFileData.value.length - 1) return; // 已经在最下面，不能下移
  
  // 交换当前行和下一行的位置
  const temp = versionFileData.value[currentIndex + 1];
  versionFileData.value[currentIndex + 1] = versionFileData.value[currentIndex];
  versionFileData.value[currentIndex] = temp;
  addNumberToData()
};

const shouldShowFileData = computed(()=> {
  return versionFileData.value.filter(item=> !item.deleteFlag)
})
// watch(versionFileData, (newVal, oldVal)=> {
//   addNumberToData();
// }, {deep: true})
watch(
  () => [...versionFileData.value], // 返回新数组确保引用变化
  (newVal, oldVal) => {
    addNumberToData();
    console.log(newVal, oldVal)
    if (newVal.length !== oldVal.length) {
      console.log('长度变化:', oldVal.length, '→', newVal.length);
      formDataRef.value?.validateFields('versionFile');
    }
  }, {deep: true}
);
const netRules = {
  // password: [{ required: true, message: '请输入密码', trigger: 'blur' }, createMaxLengthRule(50)],
  // username: [{ required: true, message: '请输入用户名', trigger: 'blur' }, createMaxLengthRule(50)],
  // ip: [{ required: true, validator: validateIP, trigger: 'blur' }],
  // name: [{ required: true, validator: validateFolderName, trigger: 'blur' }],
}
const fileTypeOptions = ref(['ipe', 'boot', 'system', 'feature', 'patch'].map(item=> ({label: item, value: item})))
const netDevColumns = [
  {
    title: '序号',
    dataIndex: 'number',
    key: 'number',
    width: 160
  },
  {
    title: '版本文件',
    dataIndex: 'fileName',
    key: 'fileName',
  },
  {
    title: '版本文件容量',
    dataIndex: 'fileSize',
    key: 'fileSize',
    width: 160,
     customRender: ({ value }) =>
      value > 1024 ? ((value / 1024).toFixed(1) + 'MB') : (value + 'KB'),
  },
  {
    title: '版本文件类型',
    dataIndex: 'fileType',
    key: 'fileType',
    width: 300,
  },
  {
    title: 'MD5值',
    dataIndex: 'newMd5',
    key: 'newMd5',
    width: 360
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    className: 'specialCell',
  },
]
const fileInput = ref(null);
const uploadFile = ()=> {
  fileInput.value.click();
}
const templateModalRef = ref()
const openTemplateModal = ()=> {
  templateModalRef.value.openModal('select', allTemplateList.value, {templateId: formData.value.originalId, templateName: formData.value.templateName})
}
const templateStateList = ref([])
const selectTemplateSuccess = (templateInfo)=> {
  console.log(templateInfo)
  formData.value.templateName = templateInfo.templateName;
  formData.value.originalId = templateInfo.templateId;
  getTemplateStateList(templateInfo.templateId).then(res=> {
    if(res.code === 0) {
      templateStateList.value = res?.data || [];
      templateStateList.value.forEach(item=> {
        item.id = generateUUID()
      })
      console.log(validStep(templateStateList.value))
    } else {
      templateStateList.value = []
    }
  })
}

const dealTitle = ()=> {
  return isDetailPage() ? '查看任务' : isClonePage() ? '克隆任务' : iscreatePage() ? '创建任务' : '编辑任务'
}
console.log(isStatusExecuting.value)
const previewModalRef = ref()
const previewOperate = ()=> {
  if(!formData.value.originalId) {
    return message.error('未选择模板，无法查看操作预览')
  } else {
    let stageList = cloneDeep(templateStateList.value);
    stageList.forEach(item=> {
      item.id = null
    })
    previewModalRef.value?.open({taskFiles: versionFileData.value, stages: stageList }, taskTemplatePreview)
  }
}
const allTemplateStepData = ref([])
const getAllTemplateStepData = (data)=> {
  console.log(123,data)
  allTemplateStepData.value = [...data]
}

const isDetailEdit = computed(()=> {
  return props.useType === 'detailEdit'
})
</script>

<template>
  <!-- <page-container> -->
    <a-spin :spinning="pageLoading">
      <a-card :bordered="false" class="cardContent" :style="isDetailEdit || isDetailPage() ? {} : {height: 'calc(100vh - 56px)','overflow-y': 'auto'}">
         <a-form v-bind="layout" ref="formDataRef" :model="formData" :rules="rules">
          <!-- <a-row style="height: 100%"> -->
            <!-- <a-col :span="8"> -->
                <a-form-item :colon="false" class="title" :label-col="{ style: {width: '160px'}}" :wrapper-col="{ span: 24 }"  v-if="!isDetailEdit">
                  <template #label>
                    <a-button @click="goback" size="small" style="margin-right: 10px"><LeftOutlined style="font-size: 10px"/>返回</a-button>
                    <div class="content">
                      {{ dealTitle() }}
                    </div>
                  </template>
                    <a-button @click="previewOperate" type="primary" style="margin-right: 10px;float: right">升级期间对设备操作预览</a-button>
                </a-form-item>
                <div style="margin-right: 10px;float: right;margin-top: -60px;position: relative; z-index: 1000"  v-if="isDetailEdit">
                    <a-button @click="previewOperate" type="primary">升级期间对设备操作预览</a-button>
                    <a-button type="primary"  @click="submitForm" style="margin-left: 10px" :disabled="isExecutingFlag || isTaskClosed">保存</a-button>
                     <a-button type="link" danger style="margin-left: 10px" :disabled="isExecutingFlag || isTaskClosed" @click="resetFormData">放弃修改</a-button>
                  </div>
                <a-alert type="info" style="width: 600px;margin-bottom: 16px;color:#999999"  v-if="isDetailEdit">
                  <template #message>
                  <ExclamationCircleFilled style="color: #2487FF;margin-right: 6px"/>说明：
                    <div>1. 如果任务正在和设备通信，不能编辑任务。 </div>
                      <div>2. 如果任务已经开始执行，则设备列表、升级策略和版本文件不能再修改。 </div>
                      <div>3. 如果一个阶段已经有设备执行成功了，则该阶段的配置不能再修改。</div>
                  </template>
                </a-alert>
                <a-form-item label="任务名称" name="taskName" :rules="[{required: true, message: '请输入', trigger: 'blur'}]">
                  <a-input
                    v-model:value="formData.taskName"
                    placeholder="请输入任务名称"
                    :disabled="isStatusExecuting || isDetailPage()"
                  />
                </a-form-item>
                <a-form-item
                  label="选择设备"
                  :required="true"
                >
                  <a-button type="primary" style="margin-right: 10px" @click="selectDevice" :disabled="isStatusExecuting || isDetailPage()">
                    选择设备
                  </a-button>
                  <span v-if="formData.count">共 {{ formData.count }} 台</span>
                </a-form-item>
                <a-form-item  :colon="false" label="升级策略:" name="upgradePolicy">
                  <a-checkbox-group v-model:value="formData.upgradePolicy" :options="upgradePolicyOptions" @change="changeTaskType" :disabled="isStatusExecuting || isDetailPage()"/>
                </a-form-item> 
                <a-form-item  label="版本文件" name="versionFile" :wrapper-col="{ span: 24 }">
                  <div  class="mask-layer" v-if="isStatusExecuting || isDetailPage()">
                  </div>
                   <a-form ref="netFormRef" :model="shouldShowFileData" :rules="netRules" class="fileTable">
                    <!-- style="overflow-y: auto; max-height: 500px" -->
                        <div>
                          <a-table :data-source="shouldShowFileData" :pagination="false" :columns="netDevColumns" size="small">
                             <template #headerCell="{ column }">
                              <template v-if="column.key === 'newMd5'">
                                <span>
                                  MD5
                                  <a-tooltip placement="top" title="如果输入了MD5值，系统会根据该值校验版本文件">
                                    <SvgIcon name="感叹号"  style="width: 14px;height: 14px;cursor: pointer"/>
                                  </a-tooltip>
                                </span>
                              </template>
                            </template>
                            <template #bodyCell="{ column, index, record, text }">
                              <template v-if="column.key === 'action'">
                                <div class="tableBtn">
                                  <a-tooltip  placement="top" title="删除">
                                      <SvgIcon name="删除"  style="width: 18px;height: 18px" @click="deleteFileFunc(record)"/>
                                  </a-tooltip>
                                  <a-tooltip placement="top" title="上移" v-if="index !== 0">
                                      <SvgIcon name="上移" style="width: 18px;height: 18px;margin-left: 4px" @click="moveUp(record)"/>
                                  </a-tooltip>
                                  <a-tooltip placement="top" title="下移" v-if="index !== shouldShowFileData.length - 1">
                                      <SvgIcon name="下移" style="width: 18px;height: 18px;margin-left: 4px" @click="moveDown(record)"/>
                                  </a-tooltip>
                                </div>
                              </template>
                                <template v-if="column.key === 'fileType'">
                                  <a-form-item class="fileTypeClass" :colon="false" label=" " :key="record.key" :name="[index, column.key]" :rules="netRules[column.key]" required>
                                    <a-select
                                      v-model:value="shouldShowFileData[index][column.key]"
                                      :options="fileTypeOptions"
                                    />
                                  </a-form-item>
                                </template>
                                <template v-if="column.key === 'newMd5'">
                                  <a-form-item
                                    :key="record.key"
                                    :name="[index, column.key]"
                                    :rules="netRules[column.key]"
                                  >
                                    <a-input
                                      v-if="column.key === 'username'"
                                      v-model:value.trim="shouldShowFileData[index][column.key]"
                                    />
                                    <a-input
                                      v-else
                                      v-model:value="shouldShowFileData[index][column.key]"
                                    />
                                  </a-form-item>
                                </template>
                              </template>
                          </a-table>
                          <a-button type="primary" ghost  style="width: 100%;margin-top: 12px" @click="uploadFile" :disabled="isUploading"><IconFont type="icon-plus" />添加</a-button>
                          <input 
                            ref="fileInput"
                            type="file"
                            style="display: none"
                            @change="handleFileChange"
                          >
                        </div>
                      </a-form>
                </a-form-item>
            <!-- </a-col> -->
          <!-- </a-row> -->
          <a-form-item  label="配置模板" name="templateName" :rules="[{required: true, message: '请选择配置模板', trigger: 'change'}]">
            <a-input-search
              v-model:value="formData.templateName"
              placeholder=""
              enter-button="选择模板"
              @search="openTemplateModal"
              readonly
              :disabled="isStatusExecuting || isDetailPage()"
            />
          </a-form-item>
          <templateOperate v-model:value="templateStateList"  v-if="formData.templateName" :isShowStepSwitch="false" :isEdit="!isDetailPage()" pageType="task" :templateId="formData.originalId"/>
        </a-form>
      </a-card>
      <div style="display: flex;justify-content: center;padding: 12px;position: absolute;bottom: -56px;box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);background: #fff;width: 100%" v-if="!isDetailEdit && !isDetailPage()">
        <a-button type="primary"  @click="submitForm" :disabled="isExecutingFlag || isTaskClosed" v-if="!isDetailPage()">
          {{ route.params.taskId ? '确定' : '创建'}}
        </a-button>
        <a-button style="margin-left: 10px" @click="goback">
          {{isDetailPage() ?'返回' : '取消'}}
        </a-button>
      </div> 

      <SelectDeviceModal
        ref="SelectDeviceModalRef" @submit-success="submitSuccess"
      />
      
      <desensitization-rule ref="desensitizationRuleRef" />
      <templateModal ref="templateModalRef" @select-success="selectTemplateSuccess"/>
      <PreviewModal ref="previewModalRef" />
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

.cardContent /deep/ .specialItem.ant-form-item {
  margin-bottom: 0
}

.fileTable /deep/ .ant-btn-primary {
  border: 1px dashed #2487FF
}
.cardContent .fileTable .ant-form-item {
  margin-bottom: 0px !important;
}
.cardContent /deep/ .fileTypeClass .ant-form-item-required  {
  margin-left: -8px !important;
}

.mask-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%; 
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: not-allowed
}
.cardContent :deep(.ant-card-body) {
  padding: 6px !important;
}
</style>

<style scoped>
/* 修改禁用表单项的样式 */
.cardContent
  :deep(.ant-select-disabled.ant-select:not(.ant-select-customize-input) .ant-select-selector),
.cardContent :deep(.ant-input[disabled]),
.cardContent :deep(.ant-radio-disabled + span),
.cardContent :deep(.ant-checkbox-disabled + span) {
  color: rgba(0, 0, 0, 0.85);
}
.cardContent
  :deep(.ant-select-disabled.ant-select:not(.ant-select-customize-input) .ant-select-selector),
.cardContent :deep(.ant-input[disabled]),
.cardContent :deep(.ant-radio-disabled .ant-radio-inner),
.cardContent :deep(.ant-checkbox-disabled .ant-checkbox-inner) {
  background-color: #fff;
  border-color: #d9d9d9;
}
.cardContent :deep(.ant-radio-checked.ant-radio-disabled .ant-radio-inner),
.cardContent :deep(.ant-checkbox-checked.ant-checkbox-disabled .ant-checkbox-inner) {
  border-color: #2487ff !important;
}
.cardContent :deep(.ant-radio-disabled.ant-radio-checked .ant-radio-inner::after),
.cardContent :deep(.ant-checkbox-checked.ant-checkbox-disabled .ant-checkbox-inner) {
  background-color: #2487ff !important;
}
.cardContent :deep(.ant-checkbox-disabled.ant-checkbox-checked .ant-checkbox-inner::after) {
  border-color: #fff;
}
</style>
