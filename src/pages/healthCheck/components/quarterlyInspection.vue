<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import checkDetail from '../modules/checkDetail.vue'
import deviceTable from '../modules/deviceTable.vue'
import deviceInfo from '../modules/deviceInfo.vue'
import * as CONFIG from '../config'
import alarmSummary from '../modules/alarmSummary.vue'
import pieTotal from '../modules/pieTotal.vue'
import lineTotal from '../modules/lineTotal.vue'
import {resultData} from '../config'
import { alalyzeDetail } from '@/api/healthChcek/index.ts'
const { NETWORK, SOLUTION, HPESERVER, H3CSERVER, ADNET, YZ, YR, SW, CT, IT, nais, underlay, STSAN, ST3PRA, question, secuirty, MVS, MVSSERVER, hardwareStatusCheck, softwareStatusCheck, MVSNETWORK, MVSSANSTORAGE, mvsCapacity } = CONFIG
// const { taskId } = defineProps({
//   taskId: {
//     type: Number,
//     required: true,
//   },
// })
const route = useRoute()
// const router = useRouter()
// const commonColumn = CONFIG.commonColumn
// const versionColumn = CONFIG.versionColumn
const solutionNaisColumn = CONFIG.solutionNaisColumn
const columnObj = CONFIG.columnObj
const STSANColumnObj = CONFIG.STSANColumnObj
const ST3PARColumnObj = CONFIG.ST3PARColumnObj
const resultCodeMap = CONFIG.resultCodeMap
const mvsCapacityResultCodeMap = CONFIG.mvsCapacityResultCodeMap
const tabArr = ref<array>([])
// const searchValue = ref('')
const activeKey = ref('')
const deviceInfoRef = ref(null) // 设备信息的ref
const deviceTabRef = ref(null) // 设备信息的ref
const detailLoading = ref(false)
function openLoaidng() {
  detailLoading.value = true
}
const tabDetailLoading = ref(false)
function openTabDetailLoading() {
  tabDetailLoading.value = true
}

const panes = ref([])
const devActiveKey = ref('')
const deviceTableRef = ref(null)
const lineRef = ref(null)
const pieRef = ref(null)
const checkDetailRef = ref(null)
const deviceType = ref('')
// 显示搜索部分
function showSearch(devType, secondScene, item, devInfo) {
  const isSW = devType === SW
  const isSceneYZ = secondScene === YZ
  const isSceneYR = secondScene === YR
  const isSceneADNET = secondScene === ADNET
  const isItemNais = item === CONFIG.nais
  const isSolution = devInfo.type1 === SOLUTION

  if (isSW && ((isSceneYZ && isItemNais) || isSceneYR || (isSceneADNET && isSolution))) {
    return false
  }
  return true
}
// 显示饼图
function showPie(devType, secondScene, devInfo, item, dealPieData) {
  const isSW = devType === SW
  const isSceneYZ = secondScene === YZ
  const isSceneYR = secondScene === YR
  const isSceneADNET = secondScene === ADNET
  const isSolution = devInfo.type1 === SOLUTION

  // 条件判断封装
  const shouldReturnUndefined
    = isSW
    && (isSceneYZ || isSceneYR || (isSceneADNET && isSolution))

  // 根据条件返回相应的值
  console.log(shouldReturnUndefined
    ? undefined
    : {
        data: dealPieData(item),
        title: `${item}结果统计`,
      })
  return shouldReturnUndefined
    ? undefined
    : {
        data: dealPieData(item),
        title: `${item}结果统计`,
      }
}
// 显示柱状图
function showLine(devType, secondScene, devInfo, item, dealLineData) {
  const isUnderlayCheck = item === underlay
  const isSecuirty = item === secuirty
  const isNaisCT = item === nais && devType === CT
  const isSWYZ = devType === SW && secondScene === YZ
  const isSWYR = devType === SW && secondScene === YR
  const isSWADNETSolution = devType === SW && secondScene === ADNET && devInfo.type1 === SOLUTION
  const isMvsNetworkCapacity = secondScene === MVSNETWORK && item === mvsCapacity // MVS网络中的容量页签不显示柱状图
  const shouldReturnUndefined = isNaisCT || isSWYZ || isSWYR || isSWADNETSolution || isUnderlayCheck || isSecuirty || isMvsNetworkCapacity

  if (shouldReturnUndefined) {
    return undefined
  }
  const dataCategory = 'itemGroup'
  return {
    data: dealLineData(item, dataCategory),
    title: `${item}分组统计`,
  }
}
function getRightDetail(devInfo, deviceData) {
  deviceType.value = devInfo.type1
  if (!panes.value.find(item => item.uuid === devInfo.uuid)) { // tab页签中不存在，才添加
    panes.value.push(devInfo)
  }
  devActiveKey.value = panes.value.find(item => item.uuid === devInfo.uuid)?.uuid
  panes.value.forEach(item => item.closable = panes.value.length !== 1) // 只有一个tab页时不可关闭
  detailLoading.value = true
  deviceInfoRef.value.getDevInfo(devInfo)
  alalyzeDetail(devInfo.uuid, route.query.taskId).then((res) => {
  console.log(res)
    const { secondScene, devType } = route.query
    tabArr.value = Object.keys(res.data.resultMap).map((item) => {
      return {
        label: item,
        column: dealColumn(item, devInfo),
        tabKey: item,
        data: res.data.resultMap[item],
        ishowSort: true,
        isShowSearch: showSearch(devType, secondScene, item, devInfo),
        pieParam: showPie(devType, secondScene, devInfo, item, dealPieData),
        lineParam: showLine(devType, secondScene, devInfo, item, dealLineData),
        tableIsShowScroll: item === question || (secondScene === MVSSERVER && [hardwareStatusCheck, softwareStatusCheck].includes(item)),
      }
    })
    const isSWYZ = devType === SW && secondScene === YZ
    const isSWYR = devType === SW && secondScene === YR
    if (!isSWYZ && !isSWYR) { // 软件的云智和业软都不显示告警汇总
      tabArr.value.unshift({ label: '告警汇总', column: dealColumnObj(devInfo, Object.keys(res.data?.total || {})), tabKey: '告警汇总', data: res.data?.total || {} })
    }
    detailLoading.value = false
    tabDetailLoading.value = false
    // 处理图表数据
    function dealLineData(key, groupKey) {
      let pieData = []
      const resultMap = {};

      (res.data.resultMap[key] || []).forEach((item) => {
        const group = item[groupKey]
        if (!Object.prototype.hasOwnProperty.call(resultMap, group)) {
          resultMap[group] = 0
        }

        // 只有在 resultCode === '1' 时，才会累积计数
        if (item.resultCode === '1') {
          resultMap[group]++
        }
      })

      pieData = Object.keys(resultMap).map(group => ({
        name: group,
        value: resultMap[group],
      }))

      return pieData
    }

    function dealPieData(key) {
      const resultMap = {}
      let lineData = []

      const sortedData = (res.data.resultMap[key] || []).sort((a, b) => {
        return Number(a.resultCode) - Number(b.resultCode)
      })
      const isMvsCapacity = key === mvsCapacity && secondScene === MVSNETWORK
      const newResultCodeMap = isMvsCapacity ? mvsCapacityResultCodeMap : resultCodeMap
      // 处理排序后的数据
      sortedData.forEach((item) => {
        const resultCode = item.resultCode
        const resultText = newResultCodeMap[resultCode]

        if (resultText) {
          if (resultMap[resultText]) {
            resultMap[resultText]++
          }
          else {
            resultMap[resultText] = 1
          }
        }
      })
      lineData = Object.keys(resultMap).map(key => ({
        name: key,
        value: resultMap[key],
      }))
      return lineData
    }
    // tabArr.value = [
    //   { label: '告警汇总', column: columnObj, tabKey: 'alarmSummary', data: res.data?.total || {} },
    //   { label: '技术公告扫描', column: naisColumn, tabKey: 'nais', data: res.data?.nais || [], ishowSort: true, pieParam: { data: dealPieData('nais'), title: '技术公告检查结果统计' } },
    //   { label: '硬件', column: commonColumn, tabKey: 'hardware', data: res.data?.hardware || [], ishowSort: true, pieParam: { data: dealPieData('hardware'), title: '硬件状态检查结果统计' }, lineParam: { data: dealLineData('hardware'), title: '硬件状态检查告警分组统计' } },
    //   { label: '版本已知问题', column: versionColumn, tabKey: 'issue', data: res.data?.issue || [], ishowSort: true, pieParam: { data: dealPieData('issue'), title: '已知问题检查结果统计' }, lineParam: { data: dealLineData('issue'), title: '已知问题告警所属模块统计' } },
    //   { label: '软件', column: commonColumn, tabKey: 'software', data: res.data?.software || [], ishowSort: true, pieParam: { data: dealPieData('software'), title: '软件状态检查结果统计' }, lineParam: { data: dealLineData('software'), title: '软件状态检查告警分组统计' } },
    //   { label: '协议', column: commonColumn, tabKey: 'protocol', data: res.data?.protocol || [], ishowSort: true, pieParam: { data: dealPieData('protocol'), title: '协议状态检查结果统计' }, lineParam: { data: dealLineData('protocol'), title: '协议状态检查告警分组统计' } },
    //   { label: '诊断', column: commonColumn, tabKey: 'diag', data: res.data?.diag || [], ishowSort: true, pieParam: { data: dealPieData('diag'), title: '诊断信息检查结果统计' }, lineParam: { data: dealLineData('diag'), title: '诊断信息检查告警分组统计' } },
    //   { label: '配置', column: commonColumn, tabKey: 'config', data: res.data?.config || [], ishowSort: true, pieParam: { data: dealPieData('config'), title: '配置规范检查结果统计' }, lineParam: { data: dealLineData('config'), title: '配置规范检查告警分组统计' } },
    //   { label: '安全', column: commonColumn, tabKey: 'security', data: res.data?.security || [], ishowSort: true, pieParam: { data: dealPieData('security'), title: '安全状态检查结果统计' }, lineParam: { data: dealLineData('security'), title: '安全状态检查告警分组统计' } },
    //   // {label: '日志', column: column},
    //   // { label: '维保', column: CONFIG.mainColumn, tabKey: 'main', data: res.data?.main || [],count:(res.data?.main || []).length, },
    // ]
    // 处理显示的数字
    tabArr.value.forEach((item) => {
      if (item.tabKey !== '告警汇总') {
        item.count = item.data.filter(el => el.resultCode === '1').length
      }
    })
    // 过滤没有数据的tab页签
    tabArr.value = tabArr.value.filter((item) => {
      return (Array.isArray(item.data) && item.data.length > 0) || item.tabKey === '告警汇总'
    })
    nextTick(() => {
      if (pieRef.value) {
        pieRef.value[0].init()
      }
      if (lineRef.value) {
        lineRef.value[0].init()
      }
      if (checkDetailRef.value) {
        checkDetailRef.value[0].initData()
      }
    })
    activeKey.value = tabArr.value[0].label || ''
  }).finally(() => {
    detailLoading.value = false
    tabDetailLoading.value = false
  })
}

function dealColumn(item, devInfo) {
  const { secondScene, devType } = route.query
  if (devType === CT) { // 网络
    // return item === '技术公告扫描' ? naisColumn : item === '已知问题排查' ? versionColumn : commonColumn
    return columnObj[item]
  }
  else if (devType === IT) { // 计算或者存储
    if ([H3CSERVER, HPESERVER].includes(secondScene)) { // 计算
      // return item === '隐患分析' ? CONFIG.hazardAnalysisColumn : CONFIG.firmwareVersion
      return CONFIG.ITColumnObj[item]
    }
    else { // 存储
      return secondScene === STSAN ? STSANColumnObj[item] : ST3PARColumnObj[item]
    }
  }
  else if (devType === SW) { // 软件 分为解决方案   网络设备(解决方案)(就是解决方案类型的设备和网络设备一起分析出来的数据)  业务软件  云智软件
    if (secondScene === YZ) {
      return CONFIG.yzSoftwareColumnObj[item]
    }
    else if (secondScene === YR) {
      return CONFIG.businessSoftwareColumn[item]
    }
    else { // 解决方案
      if (devInfo.type1 === NETWORK) { // 网络设备
        return { ...columnObj, ...CONFIG.deviceConfigCheckColumn }[item]
      }
      else { // 解决方案设备
        return item === nais ? solutionNaisColumn : CONFIG.solutionOtherColumn
      }
    }
  }
  else if (devType === MVS) {
    if (secondScene === MVSSERVER) { // MVS服务器
      return CONFIG.mvsColumnObj[item]
    }
    else if (secondScene === MVSNETWORK) { // MVS网络
      return CONFIG.mvsNetworkColumnObj[item]
    }
    else if (secondScene === MVSSANSTORAGE) {
      return STSANColumnObj[item] // MVS存储，设备类型为SAN类型的，复用原厂的
    }
  }
}

function dealColumnObj(devInfo, totalArr) {
  const { secondScene, devType } = route.query
  if (devType === CT) { // 网络
    return columnObj
  }
  else if (devType === IT) { // 计算或者存储
    if ([H3CSERVER, HPESERVER].includes(secondScene)) { // 计算
      return CONFIG.ITColumnObj
    }
    else { // 存储
      return secondScene === STSAN ? STSANColumnObj : ST3PARColumnObj
    }
  }
  else if (devType === SW) { // 软件 分为解决方案   网络设备(解决方案)(就是解决方案类型的设备和网络设备一起分析出来的数据)  业务软件  云智软件
    if (secondScene === YZ) {
      return CONFIG.yzSoftwareColumnObj
    }
    else if (secondScene === YR) {
      return CONFIG.businessSoftwareColumn
    }
    else { // 解决方案  要根据点击的设备类型来区分页签数据
      if (devInfo.type1 === NETWORK) { // 网络设备
        return { ...columnObj, ...CONFIG.deviceConfigCheckColumn }
      }
      else { // 解决方案设备
        const solutionColumnObj = {}
        totalArr.forEach((el) => {
          solutionColumnObj[el] = el === nais ? solutionNaisColumn : CONFIG.solutionOtherColumn
        })
        return solutionColumnObj
      }
    }
  }
  else if (devType === MVS) {
    if (secondScene === MVSSERVER) { // MVS服务器
      return CONFIG.mvsColumnObj
    }
    else if (secondScene === MVSNETWORK) { // MVS网络)
      return CONFIG.mvsNetworkColumnObj
    }
    else if (secondScene === MVSSANSTORAGE) {
      return STSANColumnObj // MVS存储，设备类型为SAN类型的，复用原厂的
    }
  }
}
function add() {
}

function remove(targetKey: string) {
  let lastIndex = 0
  panes.value.forEach((pane, i) => {
    if (pane.key === targetKey) {
      lastIndex = i - 1
    }
  })
  panes.value = panes.value.filter(pane => pane.uuid !== targetKey)
  panes.value.forEach(item => item.closable = panes.value.length !== 1)
  console.log(panes.value)

  if (panes.value.length && devActiveKey.value === targetKey) {
    if (lastIndex >= 0) {
      devActiveKey.value = panes.value[lastIndex].uuid
    }
    else {
      devActiveKey.value = panes.value[0].uuid
    }
  }
  deviceTableRef.value.viewDeviceDetail(panes.value.find(item => item.uuid === devActiveKey.value))
}

function onEdit(targetKey: string | MouseEvent, action: string) {
  if (action === 'add') {
    add()
  }
  else {
    remove(targetKey as string)
  }
}
function clickTab(selectTab) {
  if (selectTab !== devActiveKey.value) {
    deviceTableRef.value.viewDeviceDetail(panes.value.find(item => item.uuid === selectTab))
  }
}

onMounted(() => {
})
</script>

<script lang="ts">
export default {
  name: 'Detail',
}
</script>

<template>
  <!-- <page-container> -->
    <a-spin :spinning="detailLoading">
      <a-row style="height: calc(100vh);" :gutter="20">
        <!-- 80指的是顶部的高度，根据项目修改 -->
        <!-- 左侧布局 (宽度为6/24) -->
        <a-col :span="7" class="leftContent" style="height: 100%;">
          <!-- 这里可以放置左侧内容 -->
          <a-card style="height: 100%">
            <!-- <a-input-search
          v-model:value="searchValue"
          placeholder="input search text"
          style="width: 200px;margin-bottom: 12px"
        /> -->
            <div style="height: calc(100% - 40px)" class="test">
              <device-table ref="deviceTableRef" :task-id="route.query.taskId" @get-right-detail="getRightDetail" @open-loading="openLoaidng" @open-tab-detail-loading="openTabDetailLoading" />
            </div>
          </a-card>
        </a-col>
        <!-- 右侧布局 (宽度为18/24) -->
        <a-col :span="17" style="height: calc(100% - 40px);">
          <div class="rightDetail">
            <a-tabs v-model:active-key="devActiveKey" type="editable-card" hide-add size="small" @edit="onEdit" @tab-click="clickTab">
              <a-tab-pane v-for="pane in panes" :key="pane.uuid" :tab="pane.name" :closable="pane.closable" />
            </a-tabs>
          </div>
          <a-row style="height: 100%;" :gutter="[0, 10]">
            <!-- 右侧上部分 (高度为8/24) -->
            <a-col :span="24" style="height: 34%" class="rightTop">
              <a-card style="height: 100%;overflow-y: auto;">
                <device-info ref="deviceInfoRef" />
              </a-card>
            </a-col>
            <!-- <div style="height: 5%"></div> -->
            <!-- 右侧下部分 (高度为16/24) -->
            <!-- <a-spin :spinning="tabDetailLoading"> -->
            <a-col :span="24" style="height: calc(66% - 10px);" class="rightBottom">
              <a-card style="height: 100%">
                <a-tabs v-model:active-key="activeKey" style="height: 100%;">
                  <a-tab-pane v-for="item in tabArr" :key="item.label" style="height: 100%;overflow-y: auto;overflow-x: hidden">
                    <template #tab>
                      <div style="display: flex; align-items: center;">
                        <span>{{ item.label }}</span>
                        <a-badge
                          v-if="item.count > 0"
                          :count="item.count"
                          :number-style="{
                            backgroundColor: '#ff4d4f',
                            color: '#fff',
                            verticalAlign: 'middle',
                            marginLeft: '4px',
                          }"
                        />
                      </div>
                    </template>
                    <a-row>
                      <a-col v-if="item.pieParam" :span="8">
                        <pie-total ref="pieRef" :key="item.tabKey + activeKey" :pie-data="item.pieParam" />
                      </a-col>
                      <a-col v-if="item.lineParam" :span="16">
                        <line-total ref="lineRef" :key="item.tabKey + activeKey" :line-data="item.lineParam" />
                      </a-col>
                    </a-row>
                    <alarm-summary v-if="item.tabKey === '告警汇总'" :key="item.tabKey + activeKey" :column-obj="item.column" :table-data="item.data" :dev-type="devType" :second-scene="secondScene" :device-type="deviceType" />
                    <!-- <maintance v-else-if="item.tabKey === 'main'" :key="item.tabKey + activeKey" :columns="item.column" :table-data="item.data" /> -->
                    <check-detail v-else ref="checkDetailRef" :key="item.tabKey + activeKey" :columns="item.column" :type="item.tabKey" :table-data="item.data" :is-show-search="item.isShowSearch" :ishow-sort="item.ishowSort" :dev-type="devType" :second-scene="secondScene" :device-type="deviceType" :table-is-show-scroll="item.tableIsShowScroll" />
                  </a-tab-pane>
                </a-tabs>
              </a-card>
            </a-col>
            <!-- </a-spin> -->
          </a-row>
        </a-col>
      </a-row>
    </a-spin>
  <!-- </page-container> -->
</template>

<style scoped>
/* 自定义样式，确保布局的高度和宽度正确 */
.leftContent :deep(.ant-card-body) {
  height: 100%;
}
:deep(.ant-card-body) {
  padding: 12px;
}
.rightBottom :deep(.ant-card-body) {
  height: 100%;
}
.rightBottom :deep(.ant-tabs-content) {
  height: 100%;
}
.rightBottom :deep(.ant-tabs-content-holder) {
  height: 100%;
}
:deep(.ant-btn-link span) {
  text-decoration: underline;
}
.rightDetail :deep(.ant-tabs >.ant-tabs-nav) {
  margin: 0;
}
</style>
