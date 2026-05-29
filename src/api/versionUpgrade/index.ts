export enum TemplateTypeEnum {
  GENERAL = 0,
  CUSTOM = 1,
}

export const TemplateTypeMap = {
  [TemplateTypeEnum.GENERAL]: '通用模板',
  [TemplateTypeEnum.CUSTOM]: '自定义模板',
}

// 从后台获取采集和分析策略
export function getHealthStrategy(parameter) {
  return usePost('/health/strategy', parameter)
}

// 分页查询设备
export function getDeviceList(parameter) {
  return usePost('/health/getDeviceList', parameter)
}

// 全部采集类型
export function getAllCollectType() {
  return useGet(`/health/getAllCollectType`)
}
// 全部分组
export function getAllGroupList() {
  return useGet(`/health/getGroupList`)
}

// 获取任务list
export function getUpgradeTaskList(parameter) {
  return usePost('/versionUpgrade/task/list', parameter)
}
export function deleteUpgradeTask(id) {
  return useDelete(`/versionUpgrade/task/delete?${id}`)
}

// 任务编辑接口(创建、编辑、克隆)
export function updateTask(parameter) {
  return usePost('/versionUpgrade/task/edit', parameter)
}
// 获取单个任务信息接口
export function upgradeTaskDetail(id) {
  return useGet(`/versionUpgrade/task/get/${id}`)
}
// 获取用户模板分页数据接口
export function getTemplateList(parameter) {
  return usePost('/versionUpgrade/template/list', parameter)
}
// 任务上传文件
export function uploadUpgradeFile(formData) {
  return usePost(`/versionUpgrade/task/file/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
// 删除文件
export function deleteUpgradeFile(parameter) {
  return usePost(`/versionUpgrade/task/file/delete`, parameter)
}
// 删除文件
export function deleteTask(id) {
  return useDelete(`/versionUpgrade/task/delete/${id}`)
}
// 所有检查项数据
export function allCheckItemList(parameter) {
  return usePost(`/versionUpgrade/checkItem/list`, parameter)
}
// 获取模板对用的阶段信息
export function getTemplateStateList(templateId) {
  return useGet(`/versionUpgrade/task/template/stage/list?templateId=${templateId}`)
}
// 克隆任务时拷贝文件
export function cloneTaskFile(taskId) {
  return useGet(`/versionUpgrade/task/file/clone?taskId=${taskId}`)
}
// 任务重置模板
export function resetTemplate(taskId,templateId) {
  const params = new URLSearchParams();
  if (taskId) params.append('taskId', taskId);
  params.append('templateId', templateId);
  
  return useGet(`/versionUpgrade/task/template/reset?${params.toString()}`);
}

// 查询任务被克隆多少次接口(返回值+1即可)
export function taskCloneNum(id) {
  return useGet(`/versionUpgrade/task/taskCloneNum/${id}`)
}
// 任务统计接口
export function taskStatistic(id) {
  return useGet(`/versionUpgrade/task/statistic/${id}`)
}
// 查看某设备的全部日志
export function executeLogResult(deviceId, taskId) {
  return useGet(`/versionUpgrade/task/device/allResult?deviceId=${deviceId}&taskId=${taskId}`)
}
// 获取单阶段结果(命令对比和检查项详情)
export function getDeviceResult(deviceId,stageNameEn, taskId) {
  return useGet(`/versionUpgrade/task/device/result?deviceId=${deviceId}&stageNameEn=${stageNameEn}&taskId=${taskId}`)
}
// 获取检查项结果
export function getCheckItemResult(deviceId,stageNameEn, taskId, itemCode) {
  return useGet(`/versionUpgrade/task/device/chekItem/result?deviceId=${deviceId}&stageNameEn=${stageNameEn}&taskId=${taskId}&itemCode=${itemCode}`)
}
// 检查项对比
export function checkItemCompare(deviceId, taskId) {
  return useGet(`/versionUpgrade/task/device/chekItem/compareResult?deviceId=${deviceId}&taskId=${taskId}`)
}

// 测试连通性
export function validDeviceConnectStatus(parameter) {
  return usePost(`/versionUpgrade/task/device/connect`, parameter)
}
// 设备列表
export function taskDeviceList(parameter) {
  return usePost(`/versionUpgrade/task/device/result/all`, parameter)
}

// 获取用户模板分页数据接口
export function getTemplateListApi(parameter: any) {
  return usePost('/versionUpgrade/template/list', parameter)
}
// 获取用户模板所有数据接口
export function getAllTemplateListApi(parameter: any) {
  return usePost('/versionUpgrade/template/all', parameter)
}

// 删除模板
export function deleteTemplateApi(id: number) {
  return useDelete(`/versionUpgrade/template/delete/${id}`)
}

// 获取模板对用的阶段信息
export function getTemplateStateListApi(templateId: number) {
  return useGet(`/versionUpgrade/template/stage/list`, { templateId })
}

// 获取单个模板信息接口
export function getTemplateApi(templateId: number) {
  return useGet(`/versionUpgrade/template/get/${templateId}`)
}

// 编辑模板接口
export function updateTemplateApi(parameter: any) {
  return usePost(`/versionUpgrade/template/update`, parameter)
}

// 克隆模板接口
export function cloneTemplateApi(parameter: any) {
  return usePost(`/versionUpgrade/template/clone`, parameter)
}

// 预览接口
export function previewFrontendApi(parameter: any) {
  return usePost(`/versionUpgrade/template/stage/previewByStage`, parameter)
}

// 自动执行接口
export function autoExecute(parameter: any) {
  return usePost(`/versionUpgrade/task/autoExecute`, parameter)
}
// 自动执行接口
export function stopExecute(taskId: number) {
  return useGet(`versionUpgrade/task/stop?taskId=${taskId}`)
}
// 关闭任务接口
export function closeTaskApi(taskId: number) {
  return useGet(`/versionUpgrade/task/close?taskId=${taskId}`)
}
// 执行下一阶段接口
export function executeNextStep(parameter: any) {
  return usePost(`/versionUpgrade/task/nextStage`, parameter)
}

// 任务模板预览
export function taskTemplatePreview(parameter: any) {
  return usePost(`/versionUpgrade/task/template/stage/preview/frontend`, parameter)
}
// 任务设备是否存在运行
export function taskDeviceIsRunning(taskId) {
  return useGet(`/versionUpgrade/task/taskDeviceIsRunning/${taskId}`)
}
// 设备类型
export function deviceTypeCascade() {
  return useGet(`/versionUpgrade/task/deviceTypeCascade`)
}
// 选择设备的列表
export function selectDeviceList(parameter: any) {
  return usePost(`/versionUpgrade/task/devicePage`, parameter)
}

// 获取自动执行进度
export function getAutoExecuteProgress(taskId) {
  return useGet(`/versionUpgrade/task/upgradeProgress?taskId=${taskId}`)
}

// 删除自动执行进度
export function delAutoExecuteProgress(taskId) {
  return useGet(`/versionUpgrade/task/removeUpgradeProgress?taskId=${taskId}`)
}

