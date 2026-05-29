<script setup lang="ts">
import { onMounted, reactive, watch } from "vue";
import { useMessageStore, useAiDataStore } from "@/stores/messageStore";
import VProcessLine from "@/pages/aiPost/modules/VProcessLine.vue";
import topologyCom from "../../aiPost/modules/topologyCom.vue";
import { sseService } from "../../aiPost/services/sseService";
import { message } from 'ant-design-vue';
const messageStore = useMessageStore();
const aiDataStore = useAiDataStore();

// 保存定时器ID
const timeoutIds = ref<number[]>([]);

const data = reactive({
  processNumber: 0,
  process: 0,
  equipmentList: null as any,
  visibleLines: [] as number[], // 控制逐行显示的可见行
  showTopologyDiagram: false, // 控制是否显示拓扑图
  showConfigInfo: false, // 控制是否显示配置信息
  showPlanningComplete: false, // 控制是否显示"已完成组网规划"
  showConfigGenerating: false, // 控制是否显示"正在生成CLI配置脚本，请稍等"
  showConfigModified: false, // 控制是否显示"已修改信息，重新正式"
});

// 清除所有定时器
const clearAllTimeouts = () => {
  timeoutIds.value.forEach((id) => clearTimeout(id));
  timeoutIds.value = [];
};

// 重置组件函数
const resetComponent = () => {
  // 清除所有定时器
  clearAllTimeouts();

  // 重置编辑状态
  editStates.value = {};
  editableContent.value = {};
  configGenerateFlag.value = false;

  // 重置所有响应式数据到初始状态
  data.processNumber = 0;
  data.process = 0;
  data.visibleLines = [];
  data.showTopologyDiagram = false;
  data.showConfigInfo = false;
  data.showPlanningComplete = false;
  data.showConfigGenerating = false;
  data.showConfigModified = false;

  // 重置设备列表到初始状态
  data.equipmentList = [];
  topologyData.value = {};
  tableData.value = [];
  configPlanData.value = [];
  configGenerateData.value = [];
};

watch(
  () => messageStore.process,
  (newFlag: number) => {
    // 处理重置逻辑
    if (newFlag === 0) {
      resetComponent();
      return;
    }
    data.process = newFlag;
  }
);

function startLineByLineAnimation(immediateShowAll: boolean = false) {
  // 重置状态前先清除之前的定时器
  clearAllTimeouts();

  // 如果是立即显示全部（回看情况）
  if (immediateShowAll) {
    // 直接显示所有行
    data.visibleLines = Array.from(
      { length: data.equipmentList.length },
      (_, i) => i
    );
    return;
  }

  data.visibleLines = []; // 重置可见行

  data.equipmentList.forEach((_: string, index: number) => {
    const lineTimeoutId = setTimeout(() => {
      data.visibleLines.push(index);
    }, index * 100) as unknown as number; // 每行间隔100ms显示

    // 保存定时器ID
    timeoutIds.value.push(lineTimeoutId);
  });
}

const tableData = ref([]) as any;
const configPlanData = ref([]) as any;

const updateDataFromStore = async (
  newVal: any,
  dataType: string,
  immediateShowAll: boolean = false
) => {
  if (!newVal) return;

  const message = newVal?.message;
  if (!message) return;

  switch (dataType) {
    case "topoInfo":
      data.equipmentList = message.split("<br/>");
      startLineByLineAnimation(immediateShowAll);
      break;
    case "deviceConnection":
      tableData.value = message;
      break;
    case "configPlan":
      configPlanData.value = message.split("<br/>");
      break;
  }
};

// 简化 watcher
watch(
  () => aiDataStore.latestStepTopoInfo,
  (newVal) => updateDataFromStore(newVal, "topoInfo")
);

watch(
  () => aiDataStore.latestDeviceConnectionData,
  (newVal) => updateDataFromStore(newVal, "deviceConnection")
);

watch(
  () => aiDataStore.latestConfigPlanData,
  (newVal) => updateDataFromStore(newVal, "configPlan")
);

watch(
  () => aiDataStore.selectCurrentStep,
  () => {
    const currentMsg = aiDataStore.getCurrentData([
      "topoInfo",
      "deviceConnection",
      "configPlan",
    ]);
    currentMsg.forEach((item) => {
      if (item && item.answerType) {
        data.process = item.currentStep;
        updateDataFromStore(item, item.answerType, true);
      }
    });
  }
);

let configGenerateData = ref([]) as any;
watch(
  () => aiDataStore.latestConfigGenerateData,
  (val) => {
    if (val) {
      configGenerateData.value = aiDataStore.configGenerateData();
    }
  }
);

const topologyData = ref({});
// 监听 store 中的 console 数据变化
watch(
  () => aiDataStore.topologyData.length,
  (newVal, oldVal) => {
    console.log(newVal, oldVal, '拓扑图数据变化')
    if (newVal && newVal > oldVal) {
      topologyData.value = aiDataStore.latestTopologyData?.message || {};
      console.log(topologyData.value, '第一步')
    }
  },
  { deep: true }
);
function findClosestPreviousStep(data, currentStep) {
  let closest = null;
  let maxStep = -Infinity;

  for (const item of data) {
    if (item.currentStep <= currentStep && item.currentStep > maxStep) {
      maxStep = item.currentStep;
      closest = item;
    }
  }

  return closest;
}
watch(
  () => aiDataStore.selectCurrentStep,
 async (newVal) => {
    if (newVal) {
      topologyData.value = findClosestPreviousStep(
        aiDataStore.topologyData,
        newVal
      )?.message;
      configGenerateData.value = await aiDataStore.configGenerateData(newVal);
      configGenerateFlag.value = false
      if (!configGenerateFlag.value) {
        configGenerateFlag.value = true;
        const newConfigData = {
          message: '配置生成智能体，已生成配置脚本',
          flag: true,
          answerType: 'configGenerate'
        };
        configGenerateData.value.unshift(newConfigData);
      }
    }
  },
  { immediate: true }
);

// 组件卸载前清除所有定时器
import { onBeforeUnmount } from "vue";
import { message } from "ant-design-vue";
onBeforeUnmount(() => {
  clearAllTimeouts();
});

onMounted(() => {});
// 添加用于管理编辑状态的响应式数据
const editStates = ref<Record<string, boolean>>({});
const editableContent = ref<Record<string, string>>({});

// 初始化编辑状态的函数
const initEditState = (key: string, content: string) => {
  editStates.value[key] = false;
  editableContent.value[key] = convertBrToNewline(content);
};

const convertBrToNewline = (content: string): string => {
  if (!content) return "";
  return content.replace(/<br\/?>/g, "\n");
};

const convertNewlineToBr = (content: string): string => {
  if (!content) return "";
  return content.replace(/\n/g, "<br/>");
};

// 切换编辑状态的函数
const toggleEdit = (key: string, content: string) => {
  // 特殊处理设备连接表格
  if (key === "deviceConnection") {
    toggleTableEdit();
    return;
  }

  // 如果第一次点击，初始化状态
  if (editStates.value[key] === undefined) {
    initEditState(key, content);
  }
  // 如果当前是编辑状态，点击应该是保存
  if (editStates.value[key]) {
    saveEdit(key);
  } else {
    // 如果当前不是编辑状态，切换到编辑状态
    editStates.value[key] = true;
    // 确保内容是最新的，并转换 <br/> 为换行符
    if (key === "topologyDescription" || key === "topologyDescription2") {
      editableContent.value[key] = convertBrToNewline(
        data.equipmentList?.join("<br/>") || ""
      );
    } else if (key === "configPlan") {
      editableContent.value[key] = convertBrToNewline(
        configPlanData.value?.join("<br/>") || ""
      );
    } else if (key === "configGenerate") {
      editableContent.value[key] = convertBrToNewline(
        configGenerateData.value?.map((item: any) => item.message).join("\n") ||
          ""
      );
    } else {
      // 对于其他情况，也进行转换
      editableContent.value[key] = convertBrToNewline(content);
    }
  }
};

// 保存编辑内容的函数
const saveEdit = async (key: string) => {
  // 获取当前步骤
  const messageStore = useMessageStore();
  const currentStep = messageStore.process;
  
  // 这里可以添加保存逻辑，例如调用API或更新本地数据
  switch (key) {
    case "topologyDescription":
    case "topologyDescription2":
      // 更新拓扑说明数据，将换行符转换为 <br/> 分割
      data.equipmentList = editableContent.value[key].split("\n");
      
      // 更新 store 中的数据
      const topoInfoData = aiDataStore.allData.find(data => 
        data.currentStep === 1 && data.answerType === 'topoInfo'
      );
      if (topoInfoData) {
        const newMessage = editableContent.value[key].replace(/\n/g, '<br/>');
        aiDataStore.updateDataMessage(
          topoInfoData.sessionId,
          topoInfoData.currentStep,
          'topoInfo',
          newMessage
        );
      }
      
      nextTick(() => {
        startLineByLineAnimation(true);
      });
      break;
    case "configPlan":
      // 更新配置规划数据
      configPlanData.value = editableContent.value[key].split("\n");
      
      // 更新 store 中的数据
      const configPlanDataItem = aiDataStore.allData.find(data => 
        data.currentStep === 2 && data.answerType === 'configPlan'
      );
      if (configPlanDataItem) {
        const newMessage = editableContent.value[key].replace(/\n/g, '<br/>');
        aiDataStore.updateDataMessage(
          configPlanDataItem.sessionId,
          configPlanDataItem.currentStep,
          'configPlan',
          newMessage
        );
      }
      break;
    case "deviceConnection":
      // 更新设备连接数据（如果需要）
      break;
    case "configGenerate":
      // 更新配置生成数据（如果需要）
      break;
    default:
      break;
  }

  // 切换回非编辑状态
  editStates.value[key] = false;
  if (!configGenerateFlag.value) {
    configGenerateFlag.value = true;
    const newConfigData = {
      message: '配置生成智能体，已生成配置脚本',
      flag: true,
      answerType: 'configGenerate'
    };
    configGenerateData.value.unshift(newConfigData);
  }

};

// 重置编辑状态
const resetEdit = (key: string, originalContent: string) => {
  editableContent.value[key] = originalContent;
  editStates.value[key] = false;
};

// 添加表格编辑相关状态和函数
const isTableEditing = ref(false);
const editableTableData = ref<any[]>([]);

// 初始化表格编辑数据
const initEditableTableData = () => {
  editableTableData.value = JSON.parse(JSON.stringify(tableData.value));
};

// 切换表格编辑状态
const toggleTableEdit = () => {
  // 如果当前是编辑状态，点击应该是保存
  if (isTableEditing.value) {
    saveTableEdit();
  } else {
    // 进入编辑模式
    isTableEditing.value = true;
    // 初始化可编辑数据
    initEditableTableData();
  }
};

// 保存表格编辑
const saveTableEdit = async () => {
  // 更新原始数据
  tableData.value = JSON.parse(JSON.stringify(editableTableData.value));

  // 更新 aiDataStore.allData 中对应的数据项
  const messageStore = useMessageStore();
  const currentStep = messageStore.process;
  
  // 使用 store 的 updateDataItem 方法更新数据
  const deviceConnectionData = aiDataStore.allData.find(data => 
    data.currentStep === 2 && data.answerType === 'deviceConnection'
  );
  
  if (deviceConnectionData) {
    aiDataStore.updateDataMessage(
      deviceConnectionData.sessionId,
      deviceConnectionData.currentStep,
      'deviceConnection',
      JSON.parse(JSON.stringify(editableTableData.value))
    );
  }

  // 退出编辑模式
  isTableEditing.value = false;

  if (!configGenerateFlag.value) {
    configGenerateFlag.value = true;
    const newConfigData = {
      message: '配置生成智能体，已生成配置脚本',
      flag: true,
      answerType: 'configGenerate'
    };
    configGenerateData.value.unshift(newConfigData);
  }

};

// 添加更新表格单元格数据的函数
const updateTableCell = (rowIndex: number, field: string, value: string) => {
  if (editableTableData.value[rowIndex]) {
    editableTableData.value[rowIndex][field] = value;
  }
};
let configGenerateFlag = ref(false) as any

watch(() => aiDataStore.newData,

(newData) => { 
    if (newData && newData[newData.length-1].message.includes('已生成')) {
      message.success('配置生成成功');
    }

    
},
{ deep: true }
)
const subimt = async () => { 
    let params = {
    "topoInfo": data.equipmentList.join('<br/>'),
    "configPlan": configPlanData.value.join('<br/>'),
    "deviceConnection": editableTableData.value.length>0?JSON.stringify(editableTableData.value):JSON.stringify(tableData.value),
  }
  
  sseService.establishConnection2(params);
  message.warning('配置生成中请稍后');
};
</script>

<template>
  <div class="ai-post-content-box" style="padding: 0" v-show="data.process > 0">
    <div class="box-one">
      <div class="header-title"></div>
      <VProcessLine />
      <template v-if="data.process == 1">
        <!-- 网络拓扑图 -->
        <div class="topology-diagram">
          <div style="padding-left: 10px; margin-bottom: 10px">
            推荐组网拓扑如下:
          </div>
          <div class="tuopuone">
            <div class="titleHeight">
              <span>拓扑说明</span>
              <span
                style="
                  color: #fff;
                  cursor: pointer;
                  background-color: #1677ff;
                  padding: 2px 10px;
                  border-radius: 4px;
                "
                @click="
                  toggleEdit(
                    'topologyDescription',
                    data.equipmentList?.join('<br/>') || ''
                  )
                "
              >
                {{ editStates.topologyDescription ? "保存" : "编辑" }}
              </span>
            </div>
            <div class="tuoputwo">
              <template v-if="editStates.topologyDescription">
                <textarea
                  v-model="editableContent.topologyDescription"
                  style="
                    width: 100%;
                    height: 100px;
                    background: #081f3b;
                    color: #fff;
                    border: none;
                  "
                ></textarea>
              </template>
              <template v-else>
                <div
                  v-for="(value, index) in data.equipmentList"
                  :key="value"
                  v-show="data.visibleLines.includes(index)"
                  style="color: #fff"
                >
                  {{ value }}
                </div>
              </template>
            </div>
          </div>
        </div>
        <div class="topology-diagram">
          <div style="width: 100%">
            <div class="titleHeight"></div>
            <div class="tuoputhree">
              <topologyCom :topologyData="topologyData"  v-if="Object.keys(topologyData).length > 0"/>
            </div>
          </div>
        </div>
      </template>

      <template v-if="data.process > 1">
        <div style="display: flex">
          <div style="width: 50%">
            <div class="topology-diagram">
              <div style="padding-left: 10px; margin-bottom: 10px">
                推荐组网拓扑如下:
              </div>
              <div class="tuopu">
                <div class="titleHeight">
                  <span>拓扑说明</span>
                  <span
                    style="
                      color: #fff;
                      cursor: pointer;
                      background-color: #1677ff;
                      padding: 2px 10px;
                      border-radius: 4px;
                    "
                    @click="
                      toggleEdit(
                        'topologyDescription2',
                        data.equipmentList?.join('<br/>') || ''
                      )
                    "
                  >
                    {{ editStates.topologyDescription2 ? "保存" : "编辑" }}
                  </span>
                </div>
                <div class="tuopuonenei">
                  <template v-if="editStates.topologyDescription2">
                    <textarea
                      v-model="editableContent.topologyDescription2"
                      style="
                        width: 100%;
                        height: 70px;
                        background: #081f3b;
                        color: #fff;
                        border: none;
                      "
                    ></textarea>
                  </template>
                  <template v-else>
                    <div
                      v-for="(value, index) in data.equipmentList"
                      :key="value"
                      v-show="data.visibleLines.includes(index)"
                      style="color: #fff"
                    >
                      {{ value }}
                    </div>
                  </template>
                </div>
              </div>
            </div>
            <div class="topology-diagram teshu">
              <div style="width: 100%">
                <div class="titleHeight"></div>
                <div class="tuopuPic">
                  <topologyCom :topologyData="topologyData" />
                </div>
              </div>
            </div>
          </div>

          <!-- 配置规划内容 -->
          <div class="config-planning">
            <!-- 配置规划如下 -->
            <div class="planning-section">
              <div class="section-header">
                <span>配置规划如下:</span>
              </div>
              <div class="edit-button">
                <span
                  style="
                    color: #fff;
                    cursor: pointer;
                    background-color: #1677ff;
                    padding: 2px 10px;
                    border-radius: 4px;
                  "
                  @click="
                    toggleEdit(
                      'configPlan',
                      configPlanData?.join('<br/>') || ''
                    )
                  "
                >
                  {{ editStates.configPlan ? "保存" : "编辑" }}
                </span>
              </div>
              <div class="section-content">
                <template v-if="editStates.configPlan">
                  <textarea
                    v-model="editableContent.configPlan"
                    style="
                      width: 100%;
                      height: 100px;
                      background: #081f3b;
                      color: #fff;
                      border: none;
                    "
                  ></textarea>
                </template>
                <template v-else>
                  <div
                    class="config-item"
                    v-for="(item, index) in configPlanData"
                    :key="index"
                  >
                    <span class="config-value">{{ item }}</span>
                  </div>
                </template>
              </div>
            </div>

            <!-- 设备互连规划如下 -->
            <div class="planning-section" style="margin-bottom: 40px">
              <div class="section-header" style="margin-top: 10px">
                <span>设备互连规划如下:</span>
              </div>
              <div class="edit-button">
                <span
                  style="
                    color: #fff;
                    cursor: pointer;
                    background-color: #1677ff;
                    padding: 2px 10px;
                    border-radius: 4px;
                  "
                  @click="toggleEdit('deviceConnection', '')"
                >
                  {{ isTableEditing ? "保存" : "编辑" }}
                </span>
                <span
                  v-if="isTableEditing"
                  style="
                    color: #fff;
                    cursor: pointer;
                    background-color: #6c757d;
                    padding: 2px 10px;
                    border-radius: 4px;
                    margin-left: 10px;
                  "
                  @click="cancelTableEdit"
                >
                  取消
                </span>
              </div>
              <div class="section-content">
                <div class="connection-table">
                  <div class="table-header">
                    <div class="col">源设备</div>
                    <div class="col">源端口</div>
                    <div class="col">目标设备</div>
                    <div class="col">目标端口</div>
                    <div class="col">备注</div>
                  </div>
                  <div>
                    <template v-if="isTableEditing">
                      <!-- 编辑模式 -->
                      <div
                        class="table-row"
                        v-for="(item, index) in editableTableData"
                        :key="item.id"
                      >
                        <div class="col">
                          <input
                            v-model="editableTableData[index].sourceDevice"
                            style="
                              width: 100%;
                              background: transparent;
                              color: white;
                              border: 1px solid #4a90e2;
                              border-radius: 4px;
                              padding: 2px;
                            "
                            @input="
                              updateTableCell(
                                index,
                                'sourceDevice',
                                $event.target.value
                              )
                            "
                          />
                        </div>
                        <div class="col">
                          <input
                            v-model="editableTableData[index].sourcePort"
                            style="
                              width: 100%;
                              background: transparent;
                              color: white;
                              border: 1px solid #4a90e2;
                              border-radius: 4px;
                              padding: 2px;
                            "
                            @input="
                              updateTableCell(
                                index,
                                'sourcePort',
                                $event.target.value
                              )
                            "
                          />
                        </div>
                        <div class="col">
                          <input
                            v-model="editableTableData[index].targetDevice"
                            style="
                              width: 100%;
                              background: transparent;
                              color: white;
                              border: 1px solid #4a90e2;
                              border-radius: 4px;
                              padding: 2px;
                            "
                            @input="
                              updateTableCell(
                                index,
                                'targetDevice',
                                $event.target.value
                              )
                            "
                          />
                        </div>
                        <div class="col">
                          <input
                            v-model="editableTableData[index].targetPort"
                            style="
                              width: 100%;
                              background: transparent;
                              color: white;
                              border: 1px solid #4a90e2;
                              border-radius: 4px;
                              padding: 2px;
                            "
                            @input="
                              updateTableCell(
                                index,
                                'targetPort',
                                $event.target.value
                              )
                            "
                          />
                        </div>
                        <div class="col">
                          <input
                            v-model="editableTableData[index].remark"
                            style="
                              width: 100%;
                              background: transparent;
                              color: white;
                              border: 1px solid #4a90e2;
                              border-radius: 4px;
                              padding: 2px;
                            "
                            @input="
                              updateTableCell(
                                index,
                                'remark',
                                $event.target.value
                              )
                            "
                          />
                        </div>
                      </div>
                  
                    </template>
                    <template v-else>
                      <!-- 显示模式 -->
                      <div
                        class="table-row"
                        v-for="item in tableData"
                        :key="item.id"
                      >
                        <div class="col">{{ item.sourceDevice }}</div>
                        <div class="col">{{ item.sourcePort }}</div>
                        <div class="col">{{ item.targetDevice }}</div>
                        <div class="col">{{ item.targetPort }}</div>
                        <div class="col">{{ item.remark }}</div>
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
    <!-- 底部配置策略解析 -->
    <div class="bottom-module">
      <div class="module config-analysis">
        <div class="module-header">
          <span class="module-title"></span>
        </div>
        <div class="module-content">
          <p
            style="margin-top: 10px;padding: 0 10px; display: flex;justify-content: space-between; align-items: center"
            v-for="(item, index) in configGenerateData"
            :key="index"
          >
            <span>{{ item.message }}</span>
            <span @click="subimt" v-if="item.flag" style="color: #fff;height: 30px; padding: 0 5px; cursor: pointer;display: flex;align-items: center;justify-content: center; margin-left: 8px; background:#3d576f;border-radius: 4px;">已修改信息，点击生成</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.tuopu {
  width: 100%;
  height: 140px;
  .tuopuonenei {
    height: 110px;
    background: #081f3b;
    border-radius: 0px 0px 10px 10px;
    padding: 10px 20px;
    overflow-y: auto;
  }
}
.ai-post-content-box {
  width: 1073px;
  height: 100%;
  color: #ffffff;
  // padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  .box-one {
    height: 606px;
    border: 0.5px solid rgba(27, 145, 242, 0.85);
    margin-top: 20px;
    /deep/ .fully-custom-timeline {
      justify-content: center;
    }
  }
  .tuopuPic {
    background: #081f3b;
    border-radius: 0px 0px 10px 10px;
    padding: 20px;
    height: 235px;
    width: 100%;
  }
  .tuopu1 {
    width: 450px;
    height: 285px;
    background: url("../img/tuopu1.png") no-repeat;
    background-size: 100% 100%;
    margin: 0 auto;
  }

  .config-planning {
    width: 50%;
    padding-right: 20px;
    box-sizing: border-box;
    .planning-section {
      // margin-bottom: 20px;

      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        // padding: 10px 0;
        font-size: 16px;
        font-weight: bold;
        color: #ffffff;
        margin-bottom: 10px;

        .step-number {
          background: #ff4757;
          color: #ffffff;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        }
      }

      .section-content {
        background: #081f3b;
        border-radius: 0 0 10px 10px;
        padding: 5px 20px;
        position: relative;
        height: 160px;
        overflow-y: auto;

        .config-item {
          display: flex;
          margin-bottom: 8px;
          font-size: 14px;

          .config-label {
            color: rgba(255, 255, 255, 0.7);
            min-width: 80px;
          }

          .config-value {
            color: #fff;
          }
        }

        .connection-table {
          .table-header {
            display: flex;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px 4px 0 0;

            .col {
              width: 20%;
              flex: 0 0 20%;
              padding: 8px 12px;
              font-size: 12px;
              font-weight: bold;
              color: #ffffff;
              border-right: 1px solid rgba(255, 255, 255, 0.1);
              word-wrap: break-word;
              word-break: break-all;

              &:last-child {
                border-right: none;
              }
            }
          }

          .table-row {
            display: flex;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);

            &:last-child {
              border-bottom: none;
            }

            .col {
              width: 20%;
              flex: 0 0 20%;
              padding: 8px 12px;
              font-size: 12px;
              color: rgba(255, 255, 255, 0.8);
              border-right: 1px solid rgba(255, 255, 255, 0.1);
              word-wrap: break-word;
              word-break: break-all;
              line-height: 1.4;

              &:last-child {
                border-right: none;
              }
            }
          }
        }
      }
    }
  }
  .header-title {
    text-align: center;
    // margin-bottom: 20px;
    width: 100%;
    height: 40px;
    background: url("../img/Rectangle.png") no-repeat;
    background-size: 100% 100%;
    h2 {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
      color: #00d4ff;
    }
  }

  .steps-container {
    padding: 20px 40px;
    margin-bottom: 10px;
    padding-top: 0px;

    .custom-steps {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      gap: 350px;

      .step-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        &:nth-child(2) .step-line {
          left: calc(100% - 10px) !important;
        }
        .step-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
          border: 2px solid #3e6182;
          background: transparent;

          .step-number {
            font-size: 14px;
            font-weight: bold;
            color: #3e6182;
          }
        }

        .step-title {
          font-size: 14px;
          margin-bottom: 10px;
          color: #ffffff;
          text-align: center;
          white-space: nowrap;
        }

        .step-line {
          position: absolute;
          top: 42px;
          right: -60px;
          width: 385px;
          height: 2px;
          background: #3d607f;
        }

        &.completed {
          .step-circle {
            background: #1677ff;
            border-color: #1677ff;

            .step-number {
              color: #ffffff;
            }
          }

          .step-line {
            background: #1677ff;
          }
        }

        &.current {
          .step-circle {
            background: #1677ff;
            border-color: #1677ff;
            // box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.2);

            .step-number {
              color: #ffffff;
            }
          }

          .step-title {
            // color: #1677FF;
            font-weight: 700;
            // font-size: 16px;
          }
        }
      }
    }
  }
  .titleHeight {
    width: 100%;
    height: 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #112b4a;
    padding: 0 20px;
    border-radius: 10px 10px 0 0;
  }
  .teshu {
    margin-top: 30px;
  }
  .tuopuone {
    width: 100%;
    height: 180px;
  }
  .tuoputwo {
    background: #081f3b;
    border-radius: 0px 0px 10px 10px;
    padding: 20px;
    height: 150px;
    overflow-y: auto;
  }
  .tuoputhree {
    background: #081f3b;
    border-radius: 0px 0px 10px 10px;
    padding: 20px;
    height: 200px;
    width: 100%;
  }

  .topology-diagram {
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 20px;
    padding: 0 20px;
    box-sizing: border-box;

    .topology-content {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .network-topology {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 30px;

        .device-row {
          display: flex;
          gap: 20px;
          align-items: center;

          .device {
            width: 80px;
            height: 60px;
            background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            color: #1a2332;
            position: relative;

            &.firewall {
              background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
              color: white;
            }

            &.wireless-controller {
              background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%);
              color: white;
            }

            // 连接线
            &:not(:last-child):after {
              content: "";
              position: absolute;
              right: -20px;
              top: 50%;
              width: 20px;
              height: 2px;
              background: #00d4ff;
              transform: translateY(-50%);
            }
          }
        }

        // 垂直连接线
        .device-row:not(:last-child):after {
          content: "";
          width: 2px;
          height: 30px;
          background: #00d4ff;
        }
      }
    }
  }

  .bottom-module {
    width: 100%;
    flex: 1;
    margin-top: 20px;
    margin-bottom: 20px;
    background: linear-gradient(
      180deg,
      rgba(27, 167, 242, 0.2039) 0%,
      rgba(27, 160, 242, 0.0001) 100%
    );
    box-sizing: border-box;
    // border: 0.5px solid rgba(27, 145, 242, 0.85);
    border: 0.5px solid rgba(27, 145, 242, 0.85);
    .module {
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.3);

      .module-header {
        margin-bottom: 10px;
        background: url(../img/titl3.png) no-repeat;
        background-size: 100% 100%;
        width: 100%;
        height: 40px;

        .module-title {
          font-size: 16px;
          font-weight: bold;
          color: #00d4ff;
        }
      }

      .module-content {
        padding: 5px 15px;
        p {
          width: 100%;
          height: 50px;
          background: rgba(0, 0, 0, 0.26);
          border-radius: 10px;
          line-height: 50px;
          padding-left: 20px;
          margin: 0;
          font-size: 14px;
          color: #fff;
        }
      }
    }
  }
  .edit-button {
    width: 100%;
    height: 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgb(17, 43, 74);
    padding: 0px 20px;
    border-radius: 10px 10px 0px 0px;
    text-align: right;
    display: flex;
    justify-content: flex-end;
  }
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
