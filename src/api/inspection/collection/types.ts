import { cancelTask, continueTask, deleteTasks, pauseTask, reCollect, singleDeviceReCollect, startTask } from './index'

export interface collectTaskPageDto {
  collectType?: string // 采集类型
  taskName?: string // 任务名称
  areaUuid?: string // 局点Uuid
  pageModel: {
    pageNum: number // 页码
    size: number // 每页条数
  }
}

export interface createTaskDto {
  areaUuid: string // 当前局点Uuid
  deviceUuids: string[] // 选择的设备Id列表
  collectType: string // 采集类型
  strategy: string // 选择的策略
  taskName: string // 任务名称
  collectDiag: boolean // 网络设备-是否勾选诊断文件
  collectLogfile: boolean // 网络设备-是否勾选日志文件
  collectDiagfile: boolean // 网络设备-是否勾选诊断日志
  collectServerlog: boolean // 服务器-是否勾选日志采集
  collectServerinfo: boolean // 服务器-是否勾选服务器日志采集
  collectUisAllinfo: boolean // 云数-是否收集全部信息
  collectCompAutoAnalysis: boolean // 是否勾选采集完成自动分析
  desensitization: boolean // 网络设备、解决方案-是否脱敏上传
  createAndStartCollect: boolean // 是否创建并且开始
  analysisTaskName: string // 分析任务名称
  scene: string // 选择的分析场景
  secondScene: string // 选择的二级分析场景
  analysisType: string // 选择的分析方式
  checkType: string // 网络设备、软件产品-选择的检查类型
  carrierScenario: string // 网络设备-选择的运营商配置合规
  inspectionScenario: string // 网络设备-选择的场景化巡检
  contractNum: string // IT智慧关怀-合同号
  bomNum: string // IT智慧关怀（3Par、SAN）-BOM号
}

export interface startTaskDto {
  taskId: number // 采集任务Id
  remark: string // 备注
}
export interface collectTaskDto {
  taskId: number // 采集任务Id
}
export interface deleteTasksDto {
  taskIds: number[] // 任务Id集合
}
export interface deleteTaskRecordDto {
  taskRecordIds: number[] // 任务记录Id集合
}
export interface viewCollectResultDto {
  path: string // 文件或者文件夹路径
}
export interface taskDevicesDto {
  taskId?: number // 任务Id
  taskRecordId?: number // 历史记录id
  status?: string // 筛选条件-采集状态
  search?: string // 筛选条件-设备名称或者IP
  pageModel: {
    pageNum: number // 页码
    size: number // 每页条数
  }
}

export interface taskExportDto {
  taskRecordId: number // 任务记录id
  isDesensitization: boolean // 是否脱敏
}

export interface taskEditDto {
  taskId?: number // 任务Id
  uuids?: string[] // 设备列表
}

export interface submitManualCheckItemsDto {
  uuid?: string // 解决方案设备Id
  taskRecordDeviceId?: number // 任务设备记录Id
  alarmList: {
    itemCode: string
    itemName: string
    itemCategory: string
    description: string
    pass: string // 检查项结果 0通过 1不通过 2不涉及
    suggestion: string
    alarmContent: string
    level: string
  }
}

export interface taskStrategyDto {
  uuids: string[] // 设备列表
}

export interface getManualCheckDto {
  uuids: string // 解决方案设备uuid
  taskRecordDeviceId: string // 历史记录设备Id
}

export interface getRecordsDto {
  collectType?: string // 采集类型
  status?: string // 任务状态
  areaUuid?: string // 局点Uuid
  time?: string // 采集时间
  remark?: string // 备注
  taskId?: string // 关联任务Id
  pageModel: {
    pageNum: number // 页码
    size: number // 每页条数
  }
}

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
  RUNNING = 'RUNNING', // 采集中
  FAILED = 'FAILED', // 采集失败
  EXCEPTION = 'EXCEPTION', // 采集异常
  CANCELLED = 'CANCELLED', // 采集取消
  PAUSED = 'PAUSED', // 采集暂停
  CREATED = 'CREATED', // 创建
  SUCCESS = 'SUCCESS', // 采集完成
  PARTIALLY_FAILED = 'PARTIALLY_FAILED', // 部分失败
  WAITING = 'WAITING', // 部分失败
}

export const CollectStatusMap = {
  [StatusEnum.STOPCOLLECT]: {
    title: '停止采集',
    content: '<div>结束当前采集任务，如需再次采集，请点击开始采集或重新采集失败设备。</div>',
    requestFun: cancelTask,
    showStatus: [taskStatusEnum.RUNNING],
  },
  [StatusEnum.PAUSECOLLECT]: {
    title: '暂停采集',
    content: '<div>请注意：</div><div>1. 采集完成的设备，继续采集时不会重新采集；</div><div>2. 采集中和未采集的设备，继续采集时会重新采集。</div>',
    requestFun: pauseTask,
    showStatus: [taskStatusEnum.RUNNING],
  },
  [StatusEnum.RECOLLECT]: {
    title: '重新采集失败设备',
    content: '<div>重新采集失败的设备，采集完成后将结果更新到最近一次采集记录中</div>',
    requestFun: reCollect,
    showStatus: [taskStatusEnum.FAILED, taskStatusEnum.EXCEPTION, taskStatusEnum.PARTIALLY_FAILED, taskStatusEnum.CANCELLED],
  },
  [StatusEnum.CONTINUECOLLECT]: {
    title: '继续采集',
    content: '<div>请注意：</div><a-alert message="Warning text" banner /><div>1. 采集完成的设备，继续采集时不会重新采集；</div><div>2. 采集中和未采集的设备，继续采集时会重新采集。</div>',
    requestFun: continueTask,
    showStatus: [taskStatusEnum.PAUSED],
  },
  [StatusEnum.STARTCOLLECT]: {
    title: '开始采集',
    requestFun: startTask,
    showStatus: [taskStatusEnum.CREATED, taskStatusEnum.SUCCESS, taskStatusEnum.FAILED, taskStatusEnum.PARTIALLY_FAILED, taskStatusEnum.EXCEPTION, taskStatusEnum.CANCELLED],
  },
  [StatusEnum.REQUARTERCOLLECT]: {
    title: '重新采集',
    content: '重新采集该设备，并覆盖当前采集结果',
    requestFun: singleDeviceReCollect,
  },
  [StatusEnum.DELETECOLLECT]: {
    title: '删除任务',
    content: '任务数量：',
    requestFun: deleteTasks,
  },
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
  [taskStatusEnum.SUCCESS]: { iconType: 'icon-success_filled', color: '#278c3e' },
  [taskStatusEnum.FAILED]: { iconType: 'icon-reduce', color: 'red' },
  [taskStatusEnum.EXCEPTION]: { iconType: 'icon-warn1_filled', color: '#93ed00' },
  [taskStatusEnum.CANCELLED]: { iconType: 'icon-cancel', color: 'red' },
  [taskStatusEnum.PAUSED]: { iconType: 'icon-pause', color: '#3fbdd9' },
  [taskStatusEnum.CREATED]: { iconType: 'icon-time', color: '#48af95' },
  [taskStatusEnum.PARTIALLY_FAILED]: { iconType: 'icon-warn1_filled', color: 'rgb(255, 154, 60)' },
}
export const CollectTypeMap = {
  [taskStatusEnum.RUNNING]: { text: '采集中', icon: 'icon-loading', color: '#173bba', status: 'active' },
  [taskStatusEnum.CREATED]: { text: '创建', icon: 'icon-shortcut', color: '#173bba', status: 'active' },
  [taskStatusEnum.FAILED]: { text: '采集失败', icon: 'icon-error_filled', color: '#ac3535', status: 'exception' },
  [taskStatusEnum.EXCEPTION]: { text: '采集异常', icon: 'icon-warn1_filled', color: '#ffcc00', status: 'exception' },
  [taskStatusEnum.CANCELLED]: { text: '采集取消', icon: 'icon-warn1_filled', color: '#ac3535', status: 'exception' },
  [taskStatusEnum.PAUSED]: { text: '采集暂停', icon: 'icon-forbid', color: '#173bba', status: 'success' },
  [taskStatusEnum.SUCCESS]: { text: '采集完成', icon: 'icon-success_filled', color: '#1b6546', status: 'success' },
  [ConnectivityStatusEnum.WAITING]: { text: '等待中', icon: 'icon-loading', color: '#173bba', status: 'active' },
  [taskStatusEnum.PARTIALLY_FAILED]: { text: '部分失败', icon: 'icon-warn1_filled', color: 'rgb(255, 154, 60)', status: 'exception' },
}

export const detailStatusMap = {
  [ConnectivityStatusEnum.WAITING]: '采集中',
  [taskStatusEnum.SUCCESS]: '采集完成',
  [taskStatusEnum.FAILED]: '采集失败',
  [taskStatusEnum.EXCEPTION]: '采集异常',
  [taskStatusEnum.CANCELLED]: '采集取消',
}
