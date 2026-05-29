export enum StatusEnum {
  STOPCOLLECT = 1,
  PAUSECOLLECT = 2,
  RECOLLECT = 3,
  CONTINUECOLLECT = 4,
  STARTCOLLECT = 5,
  REQUARTERCOLLECT = 6,
  DELETECOLLECT = 7,
}

export enum taskStatusEnum {
  EXCEPTION = 'EXCEPTION', // 采集异常
  CANCELLED = 'CANCELLED', // 采集取消
  PAUSED = 'PAUSED', // 采集暂停
  CREATED = 'CREATED', // 创建
  WAITING = 'WAITING', // 部分失败
  // COLLECTED_FAILED = 'COLLECTED_FAILED',
  // 采集中 RUNNING = COLLECTING || ONLINE_ANALYZING || OFFLINE_ANALYZING
  COLLECTING = 'COLLECTING',
  OFFLINE_ANALYZING = 'OFFLINE_ANALYZING',
  ONLINE_ANALYZING = 'ONLINE_ANALYZING',
  // 采集失败 FAILED = COLLECTED_FALIED || PACKING_FAILED || UPLOAD_FAILED || POLLING_FAILED || ANALYSIS_FAILED
  COLLECTED_FAILED = 'COLLECTED_FAILED',
  PACKING_FAILED = 'PACKING_FAILED',
  UPLOAD_FAILED = 'UPLOAD_FAILED',
  POLLING_FAILED = 'POLLING_FAILED',
  ANALYSIS_FAILED = 'ANALYSIS_FAILED',
  // 采集完成 SUCCESS = COLLECTED_SUCCESS  || ANALYSIS_SUCCESS
  ANALYSIS_SUCCESS = 'ANALYSIS_SUCCESS',
  COLLECTED_SUCCESS = 'COLLECTED_SUCCESS',
  // 部分失败 PARTIALLY_FAILED = COLLECTED_PARTIALLY_SUCCESS || ANALYSIS_PARTIALLY_SUCCESS
  ANALYSIS_PARTIALLY_SUCCESS = 'ANALYSIS_PARTIALLY_SUCCESS',
  COLLECTED_PARTIALLY_SUCCESS = 'COLLECTED_PARTIALLY_SUCCESS',
}

export enum DeviceStatusEnum {
  WAITING = 'WAITING', // 部分失败
  RUNNING = 'RUNNING', // 采集中
  SUCCESS = 'SUCCESS', // 采集完成
  FAILED = 'FAILED', // 采集失败
  EXCEPTION = 'EXCEPTION', // 采集异常
  CANCELLED = 'CANCELLED', // 采集取消
}

export const CollectStatusMap = {
  // [StatusEnum.STOPCOLLECT]: {
  //   title: '停止采集',
  //   content: '<div>结束当前采集任务，如需再次采集，请点击开始采集或重新采集失败设备。</div>',
  //   requestFun: cancelTask,
  //   showStatus: [taskStatusEnum.RUNNING],
  // },
  // [StatusEnum.PAUSECOLLECT]: {
  //   title: '暂停采集',
  //   content: '<div>请注意：</div><div>1. 采集完成的设备，继续采集时不会重新采集；</div><div>2. 采集中和未采集的设备，继续采集时会重新采集。</div>',
  //   requestFun: pauseTask,
  //   showStatus: [taskStatusEnum.RUNNING],
  // },
  // [StatusEnum.RECOLLECT]: {
  //   title: '重新采集失败设备',
  //   content: '<div>重新采集失败的设备，采集完成后将结果更新到最近一次采集记录中</div>',
  //   requestFun: reCollect,
  //   showStatus: [taskStatusEnum.FAILED, taskStatusEnum.EXCEPTION, taskStatusEnum.PARTIALLY_FAILED, taskStatusEnum.CANCELLED],
  // },
  // [StatusEnum.CONTINUECOLLECT]: {
  //   title: '继续采集',
  //   content: '<div>请注意：</div><a-alert message="Warning text" banner /><div>1. 采集完成的设备，继续采集时不会重新采集；</div><div>2. 采集中和未采集的设备，继续采集时会重新采集。</div>',
  //   requestFun: continueTask,
  //   showStatus: [taskStatusEnum.PAUSED],
  // },
  // [StatusEnum.STARTCOLLECT]: {
  //   title: '开始采集',
  //   requestFun: startTask,
  //   showStatus: [taskStatusEnum.CREATED, taskStatusEnum.SUCCESS, taskStatusEnum.FAILED, taskStatusEnum.PARTIALLY_FAILED, taskStatusEnum.EXCEPTION, taskStatusEnum.CANCELLED],
  // },
  // [StatusEnum.REQUARTERCOLLECT]: {
  //   title: '重新采集',
  //   content: '重新采集该设备，并覆盖当前采集结果',
  //   requestFun: singleDeviceReCollect,
  // },
  // [StatusEnum.DELETECOLLECT]: {
  //   title: '删除任务',
  //   content: '任务数量：',
  //   requestFun: deleteTasks,
  // },
}

export enum CheckResultEnum {
  NOPASS = 0,
  PASS = 1,
  NOTINVOLVE = 2,
}

export const CheckResultMap = {
  [CheckResultEnum.NOPASS]: '不通过',
  [CheckResultEnum.PASS]: '通过',
  [CheckResultEnum.NOTINVOLVE]: '不涉及',
}

export const uc20CheckResultMap = {
  [CheckResultEnum.NOPASS]: '不通过',
  [CheckResultEnum.PASS]: '通过',
}

export enum DeviceTypeEnum {
  SOLUTION = 'SOLUTION',
  BUSINESS_SOFTWARE = 'BUSINESS_SOFTWARE',
}

export enum ConnectivityStatusEnum {
  ERROR = 'ERROR',
  WAITING = 'WAITING',
  NOTPASS = 'NOT_PASS',
  RUNNING = 'RUNNING',
  PASS = 'PASS',
  UNVERIFIED = 'UNVERIFIED',
}

export const ConnectivityStatusMap = {
  // ERROR: '验证失败',
  // WAITING: '等待中',
  [ConnectivityStatusEnum.ERROR]: '验证不通过',
  [ConnectivityStatusEnum.RUNNING]: '验证中',
  [ConnectivityStatusEnum.PASS]: '验证通过',
  [ConnectivityStatusEnum.UNVERIFIED]: '未验证',
}

export const ConnectivityStatusIconMap = {
  [ConnectivityStatusEnum.ERROR]: { iconType: 'icon-error_filled', color: '#cc1d2e' },
  [ConnectivityStatusEnum.WAITING]: { iconType: 'icon-loading', color: '#74cee3' },
  [ConnectivityStatusEnum.NOTPASS]: { iconType: 'icon-warn1_filled', color: '#ff9a3c' },
  [ConnectivityStatusEnum.RUNNING]: { iconType: 'icon-loading', color: '#d8d236' },
  [ConnectivityStatusEnum.PASS]: { iconType: 'icon-success_filled', color: 'green' },
  [ConnectivityStatusEnum.UNVERIFIED]: { iconType: 'icon-warn1_filled', color: '#93ed00' },
  // [taskStatusEnum.SUCCESS]: { iconType: 'icon-success_filled', color: '#278c3e' },
  // [taskStatusEnum.FAILED]: { iconType: 'icon-reduce', color: 'red' },
  [taskStatusEnum.EXCEPTION]: { iconType: 'icon-warn1_filled', color: '#93ed00' },
  [taskStatusEnum.CANCELLED]: { iconType: 'icon-cancel', color: 'red' },
  [taskStatusEnum.PAUSED]: { iconType: 'icon-pause', color: '#3fbdd9' },
  [taskStatusEnum.CREATED]: { iconType: 'icon-time', color: '#48af95' },
  // [taskStatusEnum.PARTIALLY_FAILED]: { iconType: 'icon-warn1_filled', color: '#FF9829' },
}
export const CollectTypeMap = {
  [taskStatusEnum.EXCEPTION]: { text: '采集异常', icon: 'icon-warn1_filled', color: '#AF4BFC', status: 'exception' },
  [taskStatusEnum.CANCELLED]: { text: '采集取消', icon: 'icon-warn1_filled', color: '#9E9E9E', status: 'exception' },
  [taskStatusEnum.PAUSED]: { text: '采集暂停', icon: 'icon-forbid', color: '#2487ff', status: 'success' },
  [taskStatusEnum.CREATED]: { text: '创建', icon: 'icon-shortcut', color: '#03D1C4', status: 'active' },
  [taskStatusEnum.WAITING]: { text: '等待中', icon: 'icon-loading', color: '#2487FF', status: 'active' },
  [taskStatusEnum.COLLECTING]: { text: '采集中', icon: 'icon-loading', color: '#2487ff', status: 'active' },
  [taskStatusEnum.ONLINE_ANALYZING]: { text: '采集中', icon: 'icon-loading', color: '#2487ff', status: 'active' },
  [taskStatusEnum.OFFLINE_ANALYZING]: { text: '采集中', icon: 'icon-loading', color: '#2487ff', status: 'active' },
  [taskStatusEnum.COLLECTED_FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#FA4444', status: 'exception' },
  [taskStatusEnum.PACKING_FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#FA4444', status: 'exception' },
  [taskStatusEnum.UPLOAD_FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#FA4444', status: 'exception' },
  [taskStatusEnum.POLLING_FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#FA4444', status: 'exception' },
  [taskStatusEnum.ANALYSIS_FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#FA4444', status: 'exception' },
  [taskStatusEnum.ANALYSIS_SUCCESS]: { text: '采集完成', icon: 'icon-success_filled', color: '#3FCD52', status: 'success' },
  [taskStatusEnum.COLLECTED_SUCCESS]: { text: '采集完成', icon: 'icon-success_filled', color: '#3FCD52', status: 'success' },
  [taskStatusEnum.ANALYSIS_PARTIALLY_SUCCESS]: { text: '部分失败', icon: 'icon-warn1_filled', color: '#FF9829', status: 'exception' },
  [taskStatusEnum.COLLECTED_PARTIALLY_SUCCESS]: { text: '部分失败', icon: 'icon-warn1_filled', color: '#FF9829', status: 'exception' },
  
  [DeviceStatusEnum.SUCCESS]: { text: '采集完成', icon: 'icon-success_filled', color: '#3FCD52', status: 'success' },
  [DeviceStatusEnum.RUNNING]: { text: '采集中', icon: 'icon-loading', color: '#2487ff', status: 'active' },
  [DeviceStatusEnum.FAILED]: { text: '采集失败',icon: 'icon-error_filled', color: '#FA4444', status: 'active' },
}
export const detailStatusMap = {
  [ConnectivityStatusEnum.WAITING]: '采集中',
  // [taskStatusEnum.SUCCESS]: '采集完成',
  // [taskStatusEnum.FAILED]: '采集失败',
  [taskStatusEnum.EXCEPTION]: '采集异常',
  [taskStatusEnum.CANCELLED]: '采集取消',
}
