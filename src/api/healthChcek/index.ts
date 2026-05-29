import type {
  LoginResult,
} from '@/api/auth/types'


// 任务列表
export function healthCheckList(parameter) {
  return usePost<LoginResult>('/health/getTaskList', parameter)
}
// 创建任务时弹框表格list
export function createSectedTaskList(parameter) {
  return usePost<LoginResult>('/health/create/getTaskList', parameter)
}

// 按任务选择提交
export function submitTask(parameter) {
  return usePost<LoginResult>('/health/submitTask', parameter)
}
// 创建采集任务
export function createCollectTask(parameter) {
  return usePost<LoginResult>('/health/create', parameter)
}
export function editCollectTask(parameter) {
  return usePost<LoginResult>('/health/editTask', parameter)
}
// 开始任务
export function startTaskApi(parameter) {
  return usePost<LoginResult>('/health/startTask', parameter)
}
// 取消任务
export function cancelTaskApi(taskId) {
  return usePost<LoginResult>(`/health/cancel?taskId=${taskId}`)
}
// 重新采集失败设备
export function reCollectFailedDevices(taskId) {
  return usePost<LoginResult>(`/health/reCollectFailedDevices?taskId=${taskId}`)
}

// 从后台获取采集和分析策略
export function getHealthStrategy(parameter) {
  return usePost<LoginResult>('/health/strategy', parameter)
}
// 分页查询设备
export function getDeviceList(parameter) {
  return usePost<LoginResult>('/health/getDeviceList', parameter)
}
// 分页查询任务
export function getTaskList(parameter) {
  return usePost<LoginResult>('/health/create/getTaskList', parameter)
}

// 删除任务
export function deleteTask(taskId) {
  return useGet<LoginResult>(`/health/deleteTask?taskId=${taskId}`)
}
// 校验任务是否可以删除
export function checkDeleteTask(taskId) {
  return useGet<LoginResult>(`/health/checkDeleteTask?taskId=${taskId}`)
}
// 全部采集类型
export function getAllCollectType() {
  return useGet<LoginResult>(`/health/getAllCollectType`)
}
// 全部分组
export function getAllGroupList() {
  return useGet<LoginResult>(`/health/getGroupList`)
}
// 获取采集设备列表
export function getCollectDeviceList(parameter) {
  return usePost<LoginResult>('/health/devices', parameter)
}
// 查看分析结果设备列表
export function alalyzeDeviceList(parameter) {
  return usePost<LoginResult>('/health/checkResultPage', parameter)
}
// 查看单个设备分析结果详情
export function alalyzeDetail(deviceUuid,taskId) {
  return useGet<LoginResult>(`/health/checkResultDetails?deviceUuid=${deviceUuid}&taskId=${taskId}`)
}

// 下载导出接口
export function downloadTask({taskId,isDesensitization}) {
  return usePost(`/health/export?taskId=${taskId}&isDesensitization=${isDesensitization}`)
}
// 下载采集结果的进度
export function exportProgress() {
  return useGet(`/health/export/progress`)
}

// 下载导出的采集结果
export function downloadCollectFile(path) {
  return useGet(`/file/download?path=${path}`, {}, { responseType: 'blob' })
}

export function deleteFile(path: string) {
  return usePost(`/file/delete?path=${path}`)
}
// 下载分析报告
export function downloadAnalyzeReport(taskId) {
  return useGet(`/health/downloadReport?taskId=${taskId}`, {}, { responseType: 'blob' })
}

// 获取采集分析任务的详情
export function collectTaskDetail(taskId) {
  return useGet(`/health/getTaskDetail?taskId=${taskId}`)
}
