// stores/messageStore.ts
import { defineStore } from 'pinia';

export type AnswerType = 'conversation' |
 'topology' |
  'troubleshooting' |
  'config' |
  'stepName' |
  'stepContent' | 
  'stepCommand' | 
  'curveData' | 
  'summary' | 
  'topoInfo' |
  'deviceConnection' |
  'configPlan' |
  'searchDocument' |
  'versionDocument' | 
  'resultDocument' |
  'hardware' |
  'configGenerate'
;

export interface AIResponseData {
  sessionId: string;
  questionNo: string;
  answerType: AnswerType;
  answerStatus: string;
  currentStep: number;
  message: string;
  content?: string; // 流式数据内容
}

export const useMessageStore = defineStore('message', {
  /**
   * @messageProcess: 状态
   * 0: 默认状态
   * 1: 发送消息 && 等待消息回复
   * 2: 回复后显示初始化拓扑
   * 3：启动确定流量走向故障排查智能体
   * 4：启动确定流量走向故障处理中
   * 5：启动ping测试丢包情况故障排查智能体
   * 6：启动ping测试丢包情况故障处理中
   * 7：沿途流量统计
   * 8：深度故障分析结束需要展示接口流量监控
   * 9：沿途流量统计故障中分析完成
   * 10：智能故障处置
   * 11：智能故障ai回复结束
   * 12：点击确认下发后
   * 13：故障处置总结
   * 20：设备采购咨询流程
   * 21：设备清单上传后方案生成流程
   */
  state: () => ({
    messageProcess: 0,
    process: 0, // 步骤状态
    msg: '',
    component: '', // 诊断，开局
  }),
  actions: {
    setProcess(process: number) {
      this.messageProcess = process;
    },
    setProcessItem(process: number) {
      this.process = process;
    },
    setMsg(val: string) {
      this.msg = val;
    },
    setComponent(val: string) {
      this.component = val;
    }
  }
});

export const useAiDataStore = defineStore('aiData', {
  state: () => ({
    // 存储所有接收到的数据
    allData: [] as AIResponseData[],
    
    // 当前正在处理的流式消息
    currentStreamingMessage: null as AIResponseData | null | string,

    sessionData: {} as any,

    selectCurrentStep: null as any, // 选中显示的步骤

    agentData: {} as any,

    newData: [] as any,
  }),
  
  actions: {
    addNewData(data: any) { 
      this.newData.push(data);
    },
    removeNonConversationData() {
      this.allData = this.allData.filter(data => data.answerType === 'conversation');
    },

    // 或者如果你想要更灵活的方法，可以传入要保留的类型
    removeDataExcept(types: AnswerType | AnswerType[]) {
      const typeArray = Array.isArray(types) ? types : [types];
      this.allData = this.allData.filter(data => typeArray.includes(data.answerType));
    },
    

    configGenerateData(step: any=null) {
      const messageStore = useMessageStore();
      return this.allData.filter(data => 
        data.answerType === 'configGenerate' && 
        data.currentStep === (step !== null ? step : messageStore.process)
      ).reverse();
    },
    // 添加数据
   async addData(data: any) {
      const messageStore = useMessageStore();

      let processedData: any = { ...data };

      // 处理 message 字段 - 验证 JSON 但保持字符串格式
      if (processedData.message && typeof processedData.message === 'string') {
        try {
          const trimmedMessage = processedData.message.trim();
          if ((trimmedMessage.startsWith('{') || trimmedMessage.startsWith('['))) {
           processedData.message = JSON.parse(trimmedMessage); // 验证 JSON 有效性
          }
        } catch (e) {
          // 无效的 JSON，不影响处理流程
        }
        this.currentStreamingMessage = processedData.message;
      } else {
        this.currentStreamingMessage = processedData.message || null;
      }

      // 更新步骤状态
      if (processedData.answerType == 'stepName') {
        messageStore.setProcessItem(processedData.currentStep);
      }

      // 步骤命令处理 - 后端已获取设备回显，前端直接展示
      if (processedData.answerType == 'stepCommand' && Array.isArray(processedData.message?.commands) && processedData.message.commands.length > 0) {
        this.allData.push(processedData);
      } else if (processedData.answerType == 'stepCommand' && processedData.message?.deviceCommds?.length > 0) {
        let convertedCommands = processedData.message.deviceCommds.map((item: any, index: number) => ({
          index: index,
          command: Array.isArray(item.command) ? item.command.join('\n') : (item.command || ''),
          echo: ''
        }));
        processedData.message = {
          commands: convertedCommands,
          sessionId: processedData.sessionId
        };
        this.allData.push(processedData);
      } else {
        this.allData.push(processedData);
      }
    },

    setCurrentStep(currentStep: any) {
      this.selectCurrentStep = currentStep
    },

    getCurrentData(types: AnswerType | AnswerType[]) {
      const typeArray = Array.isArray(types) ? types : [types];
      
      if (this.selectCurrentStep === null || this.selectCurrentStep === undefined) {
        return [];
      }
      
      // 收集所有匹配类型的数据
      const allMatchedData: AIResponseData[] = [];
      
      // 查找所有指定类型的数据
      for (const type of typeArray) {
        const filteredData = this.allData.filter(data => 
          data.currentStep === this.selectCurrentStep && data.answerType === type
        );
        
        // 将匹配的数据添加到结果数组中
        allMatchedData.push(...filteredData);
      }
      
      // 按照数据在 allData 中的原始顺序排序
      allMatchedData.sort((a, b) => {
        return this.allData.indexOf(a) - this.allData.indexOf(b);
      });
      
      return allMatchedData;
    },

     // 新增方法：更新 allData 中特定数据项
    updateDataItem(sessionId: string, currentStep: number, answerType: AnswerType, updatedData: Partial<AIResponseData>) {
      const index = this.allData.findIndex(data => 
        data.sessionId === sessionId && 
        data.currentStep === currentStep && 
        data.answerType === answerType
      );
      
      if (index !== -1) {
        // 创建新的对象而不是直接修改原对象
        this.allData[index] = {
          ...this.allData[index],
          ...updatedData
        };
      }
    },

    // 新增方法：更新特定数据项的 message 字段
    updateDataMessage(sessionId: string, currentStep: number, answerType: AnswerType, newMessage: any) {
      this.updateDataItem(sessionId, currentStep, answerType, { message: newMessage });
    },
    
    // 根据 answerType 获取数据
    getDataByAnswerType(type: AnswerType) {
      return this.allData.filter(data => data.answerType === type);
    },
    
    // 获取最新特定类型的数据
    getLatestDataByAnswerType(type: AnswerType) {
      const filteredData = this.allData.filter(data => data.answerType === type);
      return filteredData.length > 0 ? filteredData[filteredData.length - 1] : null;
    },
    
    // 获取特定会话的所有数据
    getSessionData(sessionId: string) {
      return this.sessionData[sessionId] || [];
    },
    
    // 获取特定会话的特定类型数据
    getSessionDataByType(sessionId: string, type: AnswerType) {
      const sessionData: AIResponseData[] = this.sessionData[sessionId] || [];
      return sessionData.filter(data => data.answerType === type);
    },
    
    // 清除特定会话的数据
    clearSessionData(sessionId: string) {
      delete this.sessionData[sessionId];
      // 同时从 allData 中移除该会话的数据
      this.allData = this.allData.filter(data => data.sessionId !== sessionId);
    },
    
    // 重置所有数据
    resetAll() {
      this.allData = [];
      this.currentStreamingMessage = null;
      this.sessionData = {};
    }
  },
   
  getters: {
    // 获取所有控制台类型数据
    consoleData: (state) => {
      return state.allData.filter(data => data.answerType === 'conversation');
    },
    
    // 获取所有拓扑图类型数据
    topologyData: (state) => {
      return state.allData.filter(data => data.answerType === 'topology');
    },
    
    // 获取所有故障排查类型数据
    troubleshootingData: (state) => {
      return state.allData.filter(data => data.answerType === 'troubleshooting');
    },
    
    // 获取所有配置类型数据
    configData: (state) => {
      return state.allData.filter(data => data.answerType === 'config');
    },

    // 获取所有步骤名称类型数据
    stepNameData: (state) => {
      return state.allData.filter(data => data.answerType === 'stepName');
    },

    // 获取所有步骤内容类型数据
    stepContentData: (state) => {
      return state.allData.filter(data => data.answerType === 'stepContent');
    },

    // 获取所有步骤命令类型数据
    stepCommandData: (state) => {
      return state.allData.filter(data => data.answerType === 'stepCommand');
    },

    // 获取曲线图数据
    curveDataData: (state) => {
      return state.allData.filter(data => data.answerType === 'curveData');
    },
    
    // 获取最新的各类型数据
    latestConsoleData: (state) => {
      const consoleData = state.allData.filter(data => data.answerType === 'conversation');
      return consoleData.length > 0 ? consoleData[consoleData.length - 1] : null;
    },
    
    latestTopologyData: (state) => {
      const topologyData = state.allData.filter(data => data.answerType === 'topology');
      return topologyData.length > 0 ? topologyData[topologyData.length - 1] : null;
    },
    
    latestTroubleshootingData: (state) => {
      const troubleshootingData = state.allData.filter(data => data.answerType === 'troubleshooting');
      return troubleshootingData.length > 0 ? troubleshootingData[troubleshootingData.length - 1] : null;
    },
    
    latestConfigData: (state) => {
      const configData = state.allData.filter(data => data.answerType === 'config');
      return configData.length > 0 ? configData[configData.length - 1] : null;
    },

    latestSteptNameData: (state) => {
      const stepNameData = state.allData.filter(data => data.answerType === 'stepName');
      return stepNameData.length > 0 ? stepNameData[stepNameData.length - 1] : null;
    },

    latestStepContentData: (state) => {
      const stepContentData = state.allData.filter(data => data.answerType === 'stepContent');
      return stepContentData.length > 0 ? stepContentData[stepContentData.length - 1] : null;
    },

    latestStepCommandData: (state) => {
      const stepCommandData = state.allData.filter(data => data.answerType === 'stepCommand');
      return stepCommandData.length > 0 ? stepCommandData[stepCommandData.length - 1] : null;
    },

    latestCurveDataData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'curveData');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestSummaryData(state) {
      const data = state.allData.filter(data => data.answerType === 'summary');
      return data.length > 0 ? data[data.length - 1] : null;
    },

    latestStepTopoInfo: (state) => {
      const data = state.allData.filter(data => data.answerType === 'topoInfo');
      return data.length > 0 ? data[data.length - 1] : null;
    },

    latestConfigPlanData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'configPlan');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestDeviceConnectionData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'deviceConnection');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestSearchDocumentData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'searchDocument');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestVersionDocumentData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'versionDocument');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestResultDocumentData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'resultDocument');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestHardwareData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'hardware');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },

    latestConfigGenerateData: (state) => {
      const curveDataData = state.allData.filter(data => data.answerType === 'configGenerate');
      return curveDataData.length > 0 ? curveDataData[curveDataData.length - 1] : null;
    },
  }
  
});