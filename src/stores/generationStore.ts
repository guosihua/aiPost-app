import { defineStore } from 'pinia';

export const useGenerationStore = defineStore('message', {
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
    process:0, // 步骤状态
  }),
  actions: {
    setProcess(process: number) {
      this.messageProcess = process;
    },
    setProcessItem(process: number) {
      this.process = process;
    }
  }
});