// import { CategoryEnum } from '~/api/prevention/announcement/type';
// import { STORAGEDEVICE, SOFTWAREDEVICE } from '@/views/myAsset/config.ts';
// import * as CONFIG from './columnConfig'


export const CT = 'CT通用巡检'
export const MVS = 'MVS巡检'
export const question = '已知问题排查'
export const nais = '技术公告扫描'
export const underlay = '设备underlay配置检查'
export const NETWORK = 'NETWORK' // 网络设备
export const IT = 'IT智慧关怀'
export const firmwareVersionName = '固件版本风险评估'
export const secuirty = '安全漏洞扫描'
export const diagnosis = '故障诊断'
export const hardwareStatusCheck = '硬件状态检查'
export const softwareStatusCheck = '软件状态检查'
export const mvsCapacity = '资源容量统计'
export const SW = '软件产品检查'

export const HUAWEI_CT = ' HUAWEI_CT'

// 分析场景
export const YR = '业软产品'
export const YZ = '云智软件产品'
export const ADNET = 'ADNET解决方案'
export const H3CSERVER = 'H3C服务器'
export const HPESERVER = 'HPE服务器'
export const ST3PRA = '3PAR存储'
export const STSAN = 'SAN存储'
export const MVSSERVER = 'MVS服务器巡检'
export const MVSNETWORK = 'MVS网络巡检'
export const MVSSANSTORAGE = 'MVS存储巡检'
export const CategoryEnum = {
  // HARD = '硬件状态检查',
  // SOFTWARE = '软件状态检查',
  // PROTOCOL = '协议状态检查',
  // SECUROTY = '安全状态检查',
  // DIAGNOSE = '诊断信息检查',
  // CONFIG = '配置规范检查',
  VERSIONISSUES: '已知问题排查',
  TECHNICAL: '技术公告扫描',
  SAOLEI: '扫雷评估',
  SERURITYBREACH: '固件版本风险评估',
  FIRMWARERISK: '安全漏洞扫描',
  DANGERANALYSIS: '隐患分析',
  // HARDST: '隐患分析',
}

// 公告隐患使用的对应关系
export const NETWORKDEVICE = ['网络设备', '其他']
export const STORAGEDEVICE = ['存储']
export const SOFTWAREDEVICE = ['云智软件产品', '解决方案', '业务软件产品']
export const ITDEVICE = ['服务器']
// // 网络ct已知问题排查
const IssuseSingleIntroduce = [
  {
    key: 'productsInvolved',
    label: '涉及产品',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'versionsInvolved',
    label: '涉及版本',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'itemGroup',
    label: '所属模块',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'itemTag',
    label: '问题标签',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'itemName',
    label: '问题标题',
    span: 2,
  },
  {
    key: 'itemRequirement',
    label: '检查说明',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'content',
    label: '告警内容',
    span: 2,
    tag: 'pre',
  },
  {
    key: 'suggestion',
    label: '解决方案',
    span: 2,
    tag: 'pre',
  },
]
// 网络ct技术公告扫描
const NaisIntroduce = [
  {
    key: 'kmsid',
    label: 'KMS-ID',
    link: true,
    span: 2,
  },
  {
    label: '技术公告内容',
    key: 'itemRequirement',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '方案建议',
    tag: 'pre',
    span: 2,
  },
]
const analyzeNaisIntroduce = [
  {
    key: 'kmsid',
    label: 'KMS-ID',
    link: true,
    span: 2,
  },
  {
    label: '技术公告内容',
    key: 'itemRequirement',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '方案建议',
    tag: 'pre',
    span: 2,
  },
]
// 网络ct检查项分组公共
const CommonIntroduce = [
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'alarmContent',
    label: '告警内容',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]
const analyzeCommonIntroduce = [
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'content',
    label: '告警内容',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]
const detailCol = {
  key: 'itemRequirement',
  label: '详情',
  tag: 'pre',
  span: 2,
}
const naisKmsid = {
  key: 'kmsid',
  label: '知了链接',
  link: true,
  span: 2,
}
// 计算it隐患分析
const DangerIntroduce = [
  {
    key: 'detail',
    label: '详情',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '风险建议',
    tag: 'pre',
    span: 2,
  },
]
// 计算it固件版本风险评估
const SerurityIntroduce = [
  detailCol,
  { key: 'suggestion', label: '方案建议', tag: 'pre', span: 2 },
  {
    key: 'kmsid',
    label: '知了链接',
    link: true,
    span: 2,
  },
]
// 计算it固件版本风险评估  巡检分析使用
const SerurityIntroduceAnalyze = [
  detailCol,
  { key: 'suggestion', label: '方案建议', tag: 'pre', span: 2 },
  {
    key: 'kmsid',
    label: '知了链接',
    link: true,
    span: 2,
  },
]

// 计算it安全漏洞扫描
const FirmwareIntroduce = [
  {
    key: 'detail',
    label: '当前版本',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '解决问题版本',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'kmsid',
    label: '参考文档',
    link: true,
    span: 2,
  },
]

// 软件、onestor技术公告扫描
const NaisSwIntroduce = [
  {
    key: 'itemName',
    label: '技术公告名称',
    link: true,
    span: 2,
  },
  naisKmsid,
  {
    label: '技术公告内容',
    key: 'itemRequirement',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '规避措施或解决方案',
    tag: 'pre',
    span: 2,
  },
]

const SaoleiIntroduce = [
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'warnContent',
    label: '告警内容',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'dealSuggest',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]
const solutionTechnicalColumn = [ // 解决方案的技术公告扫描
  {
    label: '技术公告内容',
    key: 'itemRequirement',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '方案建议',
    tag: 'pre',
    span: 2,
  },
]
const yzAndyrTechnicalColumn = [ // 云智和业软的技术公告扫描
  {
    label: '技术公告名称',
    key: 'itemName',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'kmsid',
    label: 'KMS-ID',
    link: true,
    span: 2,
  },
  ...solutionTechnicalColumn,
]

const yrOtherColumn = [ // 业软的其他页签
  {
    label: '检查项详细描述',
    key: 'content',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '修复建议',
    tag: 'pre',
    span: 2,
  },
]

const solutionOtherColumn = [
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]

// MVS网络和服务器
const mvsColumnDetail = [
  {
    key: 'itemRequirement',
    label: '检查要求',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'summaryInfo',
    label: '检查结论',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'content',
    label: '告警内容',
    tag: 'pre',
    span: 2,
  },
  {
    key: 'suggestion',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]

// MVS 网络的容量页签的展开详情只有处理建议
const mvsCapacityColumn = [
  {
    key: 'suggestion',
    label: '处理建议',
    tag: 'pre',
    span: 2,
  },
]

export function getColumns(category: string, type: string, detailType: string, secondScene: string, deviceType: string, vendor: string) {
  if (detailType === 'analyze') {
    return getAnalyzeColumns(category, type, secondScene, deviceType)
  }
  else {
    return getOtherColumns(category, type, vendor)
  }
}
// const { ADNET, YZ, YR, SW, CT, IT, nais, MVSSERVER, MVSNETWORK, mvsCapacity } = CONFIG
// 巡检分析使用  category页签名称   secondScene分析场景
export function getAnalyzeColumns(category: string, type: string, secondScene: string, deviceType: string) {
  if (category === CategoryEnum.VERSIONISSUES) { // 已知问题排查
    return IssuseSingleIntroduce
  }
  else if (category === CategoryEnum.TECHNICAL) {
    // 存储和网络的用analyzeNaisIntroduce 软件里的业软和云智软件用yzAndyrTechnicalColumn   解决方案里的网络设备用analyzeNaisIntroduce   其他用solutionTechnicalColumn
    return [IT, CT].includes(type) ? analyzeNaisIntroduce : type === SW && [YZ, YR].includes(secondScene) ? NaisSwIntroduce : secondScene === ADNET && deviceType === NETWORK ? analyzeNaisIntroduce : solutionTechnicalColumn
  }
  else if (category === CategoryEnum.SERURITYBREACH) { // 固件版本
    return SerurityIntroduceAnalyze
  }
  else if (category === CategoryEnum.FIRMWARERISK) {
    return FirmwareIntroduce
  }
  else if (category === CategoryEnum.DANGERANALYSIS) { // 隐患分析
    return DangerIntroduce
  }
  else if (category === CategoryEnum.SAOLEI) {
    return SaoleiIntroduce
  }
  else if (secondScene === YR && category !== nais) {
    return yrOtherColumn
  }
  else if (secondScene === MVSSERVER || secondScene === MVSNETWORK) {
    if (category === mvsCapacity) {
      return mvsCapacityColumn
    }
    else {
      return mvsColumnDetail
    }
  }
  else if (secondScene === ADNET && category !== nais) {
    if (deviceType === 'NETWORK') {
      return analyzeCommonIntroduce.filter(item => ['content'].includes(item.key) ? category !== '设备underlay配置检查' : true) // 解决方案的网络设备的设备underlay配置检查类型不显示告警内容
    }
    else {
      return solutionOtherColumn
    }
  }
  else {
    return CommonIntroduce
  }
}

// 公告隐患使用
export function getOtherColumns(category: string, type: string, vendor: string) {
  const isMvsVendor = (type === '网络' && vendor !== '新华三') || (type === '计算' && !['惠普', '新华三'].includes(vendor))
  if (isMvsVendor) {
    if (category === mvsCapacity) {
      return mvsCapacityColumn
    }
    else {
      return mvsColumnDetail
    }
  }
  if (category === CategoryEnum.VERSIONISSUES) {
    return IssuseSingleIntroduce
  }
  else if (category === CategoryEnum.TECHNICAL) {
    return type === '存储'
      ? CommonIntroduce
      : type === '软件'
        ? NaisSwIntroduce
        : type === '计算' ? SerurityIntroduce : NaisIntroduce // 固件版本的数据,在公告隐患页面里展示
  }
  else if (category === CategoryEnum.SERURITYBREACH) {
    return SerurityIntroduce
  }
  else if (category === CategoryEnum.FIRMWARERISK) {
    return FirmwareIntroduce
  }
  else if (category === CategoryEnum.DANGERANALYSIS) {
    return DangerIntroduce
  }
  else if (category === CategoryEnum.SAOLEI) {
    return SaoleiIntroduce
  }
  else {
    return CommonIntroduce
  }
}

// 不展示命令回显和检查数据
const noShowTable = [
  CategoryEnum.SAOLEI,
  CategoryEnum.DANGERANALYSIS,
  CategoryEnum.FIRMWARERISK,
  CategoryEnum.SERURITYBREACH,
]
export function isShow(category: string, type: string) {
  return !noShowTable.includes(category) && SOFTWAREDEVICE.includes(type)
}
