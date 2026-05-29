import type { collectTaskDto, collectTaskPageDto, createTaskDto, deleteTaskRecordDto, getManualCheckDto, getRecordsDto, startTaskDto, submitManualCheckItemsDto, taskDevicesDto, taskEditDto, taskExportDto, taskStrategyDto, viewCollectResultDto } from '@/api/healthChcek/types'

/**
 * 任务列表
 * @param parameter
 *
 */
export function taskPage(parameter: collectTaskPageDto) {
  return usePost('/collect/task/page', parameter)
}

// 合并后的任务列表
export function taskList(parameter: collectTaskPageDto) {
  return usePost('/collect/analysis/task/getTaskList', parameter)
}
// 采集类型的数据
export function collectList() {
  return useGet('/collect/task/getAllCollectType')
}

// 获取采集分析任务的详情
export function collectTaskDetail(taskId) {
  return useGet(`/collect/analysis/task/getTaskDetail?taskId=${taskId}`)
}
// 删除采集任务
export function deleteTasks(parameter) {
  return usePost('/collect/analysis/task/deleteTaskList', parameter)
}

// 编辑采集任务
export function editCollectTask(parameter) {
  return usePost('/collect/analysis/task/editTask', parameter)
}

/**
 * 开始采集
 * @param parameter
 *
 */
export function startTask(parameter: startTaskDto) {
  return usePost('/collect/analysis/task/startTask', parameter)
}

/**
 * 创建采集任务
 * @param parameter
 *
 */
export function createTask(parameter: createTaskDto) {
  return usePost('/collect/analysis/task/createTask', parameter)
}

/**
 * 重新采集失败设备
 * @param parameter
 *
 */
export function reCollect(parameter: collectTaskDto) {
  return usePost(`/collect/analysis/task/reCollectFailedDevices?taskId=${parameter}`)
}

/**
 * 暂停采集
 * @param parameter
 */
export function pauseTask(parameter: collectTaskDto) {
  return usePost(`/collect/task/pause?taskId=${parameter}`)
}

/**
 * 继续采集
 * @param parameter
 */
export function continueTask(parameter: collectTaskDto) {
  return usePost(`/collect/analysis/task/continue?taskId=${parameter}`)
}

/**
 * 单个设备重新采集
 * @param parameter
 */
export function singleDeviceReCollect(parameter: collectTaskDto) {
  return usePost(`/collect/analysis/task/singleDeviceReCollect?taskRecordId=${parameter.taskRecordId}&taskId=${parameter.taskId}`, parameter.uuid)
}

/**
 * 取消采集
 * @param parameter
 */
export function cancelTask(parameter: collectTaskDto) {
  return usePost(`/collect/task/cancel?taskId=${parameter}`)
}

/**
 * 删除任务记录
 * @param parameter
 */
export function deleteTaskRecord(parameter: deleteTaskRecordDto) {
  return usePost('/collect/task/deleteTaskRecord', parameter)
}

/**
 * 删除任务
 * @param parameter
 *
 */
// export function deleteTasks(parameter: deleteTasksDto) {
//   return usePost('/collect/task/deleteTasks', parameter)
// }

/**
 * 查看采集结果目录中文件
 * @param path
 *
 */
export function viewCollectResult(path: viewCollectResultDto) {
  return useGet(`/collect/task/viewCollectResult?path=${path}`)
}

/**
 * 获取任务历史记录--采集时间下拉列表
 * @param taskId
 *
 */
export function timeRecords(taskId: collectTaskDto) {
  return useGet(`/collect/task/timeRecords?taskId=${taskId}`)
}

/**
 * 按照采集任务记录id-导出采集结果
 *
 */
export function taskExport({ isDesensitization, taskRecordId }: taskExportDto) {
  return usePost(`/collect/task/export?isDesensitization=${isDesensitization}&taskRecordId=${taskRecordId}`)
}

/**
 * 按照采集任务记录id-导出采集结果进度
 *
 */
export function exportProgress() {
  return useGet(`/collect/task/export/progress`)
}

// 下载导出的采集结果
export function downloadTask(path: viewCollectResultDto) {
  return useGet(`/file/download?path=${path}`, {}, { responseType: 'blob' })
}

// 下载文件
// export function downloadFile(path: viewCollectResultDto) {
//   return useGet(`/file/download2?path=${path}`)
// }

/**
 * 获取采集设备列表
 * @param parameter
 *
 */
export function taskDevices(parameter: taskDevicesDto) {
  return usePost(`/collect/analysis/task/devices`, parameter)
}

/**
 * 编辑任务--重新选择设备
 * @param parameter
 *
 */
export function taskEdit(parameter: taskEditDto) {
  return usePost(`/collect/task/edit`, parameter)
}

/**
 * 人工检查项结果提交(通过、不通过、不涉及)
 * @param parameter
 *
 */
export function submitManualCheckItems(parameter: submitManualCheckItemsDto) {
  return usePost(`/collect/task/submitManualCheckItems`, parameter)
}

/**
 * 从后台获取采集策略
 * @param uuids
 *
 */
export function taskStrategy(uuids: taskStrategyDto) {
  return usePost(`/collect/task/strategy`, uuids)
}

/**
 * 解决方案获取人工检查项
 * @param parameter
 *
 */
export function getManualCheckItems(parameter: getManualCheckDto) {
  return useGet(`/collect/task/getManualCheckItems?uuid=${parameter.uuid}&taskRecordDeviceId=${parameter.taskRecordDeviceId}`)
}

/**
 * 获取任务历史记录
 * @param parameter
 */
export function getRecords(parameter: getRecordsDto) {
  return usePost(`/collect/task/getRecords`, parameter)
}

/**
 * 打开文本
 * @param path
 */
export function viewFile(path: string) {
  return usePost(`/collect/task/viewFile?path=${path}`)
}

/**
 * 获取设备的所有二级类型
 */
export function allTypeList() {
  return useGet(`/device/allTypeList`)
}
/**
 * 获取采集类型
 */
export function getAllCollectType() {
  return useGet(`/collect/task/getAllCollectType`)
}

/**
 * UC2.0获取人工检查项
 * @param parameter
 *
 */
export function getUC20ManualCheckItems(parameter: getManualCheckDto) {
  return useGet(`/collect/task/getUC20ManualCheckItems?taskRecordDeviceId=${parameter.taskRecordDeviceId}`)
}

/**
 * 人工检查项结果提交
 * @param parameter
 *
 */
export function submitUC20ManualCheckItems(parameter: submitManualCheckItemsDto) {
  return usePost(`/collect/task/submitUC20ManualCheckItems`, parameter)
}

// 更新脚本
export function updateScriptList(scriptType: string) {
  return usePost(`/collect/script/updateScriptList${scriptType ? `?scriptType=${scriptType}` : ''}`)
}
// 导入脚本
export function importScript(scriptType: string, ignoreFileName: boolean, formData) {
  return usePost(`/collect/script/importScript?scriptType=${scriptType}&ignoreFileName=${ignoreFileName}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
// 获取脚本信息
export function getScriptList() {
  return useGet(`/collect/script/getScriptList`)
}

// 导入离线分析包
export function importPackage(formData) {
  return usePost(`/analysis/package/update`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 获取上传状态
export function getStatus() {
  return useGet(`/analysis/package/getStatus`)
}
