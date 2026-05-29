<script setup>
import { computed, createVNode, ref, watch } from 'vue'
import {
  ExclamationCircleOutlined,
  QuestionCircleFilled,
} from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { generateUUID, validStep } from '../config'
import dataCollect from './dataCollect.vue'
import echoFile from './echoFile.vue'
import businessCheck from './businessCheck.vue'
import { resetTemplate } from '@/api/versionUpgrade/index.ts'

const props = defineProps({
  value: { type: Array, default: () => ([]) },
  pageType: { type: String, default: 'template' },
  isShowStepSwitch: { type: Boolean, default: true },
  isEdit: { type: Boolean, default: true },
  templateId: { type: Number },
})
const emit = defineEmits(['update:value'])
const route = useRoute()
// 处理后的数据，用于组件内部使用
const processedData = computed(() => {
  console.log(validStep(props.value))

  // props.value?.forEach((item) => {
  //   formRefMap.value[item.stageNameEn] = undefined
  // })

  return validStep(props.value)
})

const activeKey = ref(processedData.value?.[0]?.id)

watch(processedData, (newVal) => {
}, { immediate: true })

function handleTabChange(key) {
  console.log(`切换到Tab ${key}`)
}

function resetTemplateConfig() {
  Modal.confirm({
    title: '是否确认重置模板配置?',
    closable: true,
    centered: true,
    cancelText: '取消',
    okText: '确认',
    icon: createVNode(ExclamationCircleOutlined),
    onOk() {
      resetTemplate(route.params.taskId, props.templateId).then((res) => {
        if (res.code === 0) {
          message.success(res?.message)
          const newData = validStep(res?.data || [])
          newData.forEach((item) => {
            item.id = generateUUID()
            item.resetFlag = true
          })
          emit('update:value', newData)
        }
        else {
          message.error(res?.message)
        }
      })
    },
  })
}

function updateModelValue(newData) {
  emit('update:value', validStep(newData))
}

function echoFileChange(obj) {
  const newData = processedData.value.map((item) => {
    if (item.id === obj.id) {
      return {
        ...item,
        backupPath: obj.backupPath,
        backupConfigFlag: obj.backupConfigFlag,
        backupVersionFlag: obj.backupVersionFlag,
      }
    }
    return item
  })
  updateModelValue(newData)
}

function dataCollectChange(obj) {
  const newData = processedData.value.map((item) => {
    if (item.id === obj.id) {
      const updatedItem = { ...item }
      if (updatedItem.preCmdModels) {
        updatedItem.preCmdModels = obj.data
        updatedItem.preCollectCmd = JSON.stringify(obj.data.map(item => ({
          command: item.command,
          confirmFlag: item.confirmFlag,
          note: item.note,
          enterInformation: item.enterInformation,
          echoPrompt: item.echoPrompt,
          intervalTime: item.intervalTime,
        })))
      }
      if (updatedItem.sufCmdModels) {
        updatedItem.sufCmdModels = obj.data
        updatedItem.sufCollectCmd = JSON.stringify(obj.data.map(item => ({
          command: item.command,
          confirmFlag: item.confirmFlag,
          note: item.note,
          enterInformation: item.enterInformation,
          echoPrompt: item.echoPrompt,
          intervalTime: item.intervalTime,
        })))
      }
      return updatedItem
    }
    return item
  })
  updateModelValue(newData)
}

function checkItemChange(obj) {
  const newData = processedData.value.map((item) => {
    if (item.id === obj.id) {
      const updatedItem = { ...item }
      if (updatedItem.preCheckItems) {
        updatedItem.preCheckItems = obj.data
        updatedItem.preCheckItem = obj.data.map(item => item.itemCode).join(',')
      }
      if (updatedItem.sufCheckItems) {
        updatedItem.sufCheckItems = obj.data
        updatedItem.sufCheckItem = obj.data.map(item => item.itemCode).join(',')
      }
      return updatedItem
    }
    return item
  })
  updateModelValue(newData)
}

function handleSwitchChange(checked, dataInfo) {
  const newData = processedData.value.map((item) => {
    if (item.id === dataInfo.id) {
      return { ...item, enableFlag: checked }
    }
    return item
  })
  updateModelValue(newData)
}

const formRefMap = ref({})

async function validate() {
  return formRef.value?.validate()
}

defineExpose({
  validate,
})
</script>

<template>
  <div class="tab-container" style="position:relative">
    <a-button v-if="pageType === 'task'" style="position: absolute;top: 16px;left: 500px;z-index: 1000" @click="resetTemplateConfig">
      重置模板配置
      <a-tooltip placement="top" overlay-class-name="tooltipClass">
        <template #title>
          <div>将模版选入任务后，在任务中和在模版管理中对模版的修改是隔离的。</div>
          <div>点击重置模版配置，会丢弃任务中的模版配置，导入模版管理中最新的模版配置。</div>
        </template>
        <QuestionCircleFilled style="color: #999999" />
      </a-tooltip>
    </a-button>
    <a-tabs
      v-model:active-key="activeKey"
      tab-position="left"
      @change="handleTabChange"
    >
      <a-tab-pane v-for="item in processedData" :key="item.id">
        <template #tab>
          <span>{{ item.stageName }}</span>
          <a-switch
            v-if="isEdit && isShowStepSwitch && item.canDisable"
            v-model:checked="item.enableFlag"
            size="small"
            checked-children="启用"
            un-checked-children="禁用"
            :style="{ marginLeft: '12px', marginTop: '4px' }"
            @change="(checked) => handleSwitchChange(checked, item)"
          />
        </template>
        <div style="position: relative; padding-top: 20px; padding-right: 20px">
          <div class="tabTop">
            <SvgIcon :name="item.stageNameEn" class="tabIcon" />
            <span class="tabTitle">执行动作：{{ item.stageName }}</span>
          </div>
          <echoFile
            v-if="item.componentName === 'echoFile'"
            :ref="formRefMap[item.stageNameEn]"
            :key="item.stageNameEn"
            :step-id="item.id"
            :is-edit="isEdit && !item.isDisabled"
            :backup-path="item.backupPath"
            :backup-config-flag="item.backupConfigFlag"
            :backup-version-flag="item.backupVersionFlag"
            @change-success="echoFileChange"
          />
          <dataCollect
            v-else-if="item.componentName === 'dataCollect'"
            :ref="formRefMap[item.stageNameEn]"
            :key="item.stageNameEn"
            :is-edit="isEdit && !item.isDisabled"
            :step-id="item.id"
            :collect-data="item.preCmdModels || item.sufCmdModels"
            @change-success="dataCollectChange"
          />
          <businessCheck
            v-else-if="item.componentName === 'businessCheck'"
            :ref="formRefMap[item.stageNameEn]"
            :key="item.stageNameEn"
            :is-edit="isEdit && !item.isDisabled"
            :step-id="item.id"
            :check-item-data="item.preCheckItems || item.sufCheckItems"
            @change-success="checkItemChange"
          />

          <a-alert v-if="item.description" type="info" :message="item.description" banner style="margin-top: 10px" />
        </div>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<style scoped>
.tab-container {
  /* display: flex;
  height: 100%; */
  border: 1px solid rgba(0, 0, 0, 0.2);
}
.tab-container /deep/ .ant-tabs-nav {
  background: #f7f7f7;
  /* display: flex;
  height: 100%; */
}
.tab-container /deep/ .ant-tabs-tab-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.tab-container /deep/ .ant-tabs-left >.ant-tabs-nav .ant-tabs-tab+.ant-tabs-tab {
  margin: 6px 0
}
.tab-container /deep/ .ant-tabs-tab-active {
  background: #fff;

  /* display: flex;
  height: 100%; */
}

.content-container {
  flex: 1;
  padding: 16px;
  border-left: 1px solid #f0f0f0;
  margin-left: -1px;
  overflow: auto;
}

/* 调整Tabs样式 */
:deep(.ant-tabs-left > .ant-tabs-nav) {
  min-width: 120px;
}

:deep(.ant-tabs-tab) {
  text-align: left;
}

.tabTitle {
  color: #333333;
  font-size: 14px;
  font-weight: 600;
  margin-left: 6px;
}
.tabIcon {
  width: 24px;
  height: 24px;
  vertical-align: sub
}
.tabTop {
  margin-bottom: 12px
}
.tab-container :deep(.ant-switch-checked) {
  background-color: #52c41a !important;
}

:deep(.ant-switch) {
  background-color: #ff4d4f !important;
}
</style>

<style>
.tooltipClass .ant-tooltip-inner {
  width: 520px
}
</style>
