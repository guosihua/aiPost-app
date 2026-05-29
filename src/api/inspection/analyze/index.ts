import type {
  LoginResult,
} from '@/api/auth/types'
import type { analyzeListType } from '@/api/healthChcek/types'
// 巡检分析表格list
export function analyzeList(parameter: analyzeListType) {
  return usePost<LoginResult>('/Analysis/getList', parameter)
}
// 创建巡检分析
export function createAnalyze(parameter) {
  return usePost<LoginResult>('/Analysis/createTask', parameter)
}

// 删除巡检分析
export function deleteAnalyze(parameter) {
  return usePost<LoginResult>('/Analysis/deleteTask', parameter)
}
// 分析任务的设备列表和设备信息详情
export function devInfoDetail(parameter) {
  return usePost<LoginResult>('/Analysis/checkResultPage', parameter)
}
// 分析结果详情
export function analyzeResultDetail(deviceUuid, analysisTaskId) {
  return useGet<LoginResult>(`/Analysis/checkTaskResult?deviceUuid=${deviceUuid}&analysisTaskId=${analysisTaskId}`)
}
// 下载分析报告
export function downloadAnalyzeReport(taskId) {
  return useGet<LoginResult>(`/Analysis/downloadReport?taskId=${taskId}`, {}, { responseType: 'blob' })
}

// 创建分析所选择的设备数据
export function selectByDevice(parameter) {
  return usePost<LoginResult>(`/Analysis/selectByDevice`, parameter)
}

// 选择设备后的提交
export function selectByDeviceSubmit(parameter: string[]) {
  return usePost<LoginResult>(`/Analysis/submitDevice`, parameter)
}

// 创建分析所选择的采集任务数据
export function selectByCollectTask(parameter) {
  return usePost<LoginResult>(`/Analysis/selectByCollectTask`, parameter)
}

// 选择任务后的提交
export function selectByTaskSubmit(parameter: string[]) {
  return usePost<LoginResult>(`/Analysis/submitTask`, parameter)
}

// 查看分析任务结果详情（设备表格数据）
export function detailPageDevData(parameter) {
  return usePost<LoginResult>(`/Analysis/checkResultPage`, parameter)
}

// 查看详情结果中各tab页面的表格数据
export function detailPageTabData(deviceUuid: string, analysisTaskId: number) {
  return useGet<LoginResult>(`/Analysis/checkTaskResult?deviceUuid=${deviceUuid}&analysisTaskId=${analysisTaskId}`)
}

export function collectTypeList() {
  return useGet<LoginResult>(`/device/collectCategoryList`)
}
// 切换采集时间后获取对应的采集策略
export function selectCollectTime(deviceUuid, finishTime) {
  return useGet<LoginResult>(`/Analysis/getTaskPolicy?deviceUuid=${deviceUuid}&finishTime=${finishTime}`)
}
