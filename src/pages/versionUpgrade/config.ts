export function createMaxLengthRule(maxLength, flag = true) {
  return {
    validator: (rule, value) => {
      if (value && value.length > maxLength) {
        return Promise.reject(new Error(`输入不能超过 ${maxLength} 个字符`))
      }
      else {
        return Promise.resolve()
      }
    },
    trigger: ['blur', 'change'],
    required: flag,
  }
}

export function handlePostData(postData: any) {
  const { pageModel, ...restVal } = postData
  const query = { pageModel }
  for (const key in restVal) {
    if (restVal[key] === 0 || (restVal[key] && restVal[key] !== 'all' && restVal[key] !== '全部') || restVal[key] === '') {
      query[key] = restVal[key]
    }
    else {
      query[key] = undefined
    }
  }
  return query
}

export const detailFlag = 'view';
export const cloneFlag = 'clone';
export const editFlag = 'edit';
export const createFlag = 'create';

export const isClosed = 2;
export const isExecuting = 1;
export const isNotExecute = 0;
export const statusOptions =  [
  {label: '全部', value: ''},
  {label: '待执行', value: isNotExecute},
  {label: '执行中', value: isExecuting},
  {label: '已关闭', value: isClosed},
]
export const resultOptions = [
  {label: '全部成功', value: 0},
  {label: '部分成功', value: 1},
]
export const noValid = 2;
export const noConnect = 1;
export const connect = 0;
export const connectStatusMap = [
  { value: 3, label: '全部' },
  { value: 1, label: '未连通',color: '#feecec', textColor: '#fa4545' },
  { value: 0, label: '已连通', color: '#ebfaed',textColor: '#3fcd52' },
  { value: 2, label: '未验证', color: '#f2f2f2', textColor: '#999999' }
]


export const waiting = 1;
export const executing = 2;
export const executeSuccess = 3;
export const executeError = 4;
export const executeCancel = 5;
export const executeStatusOptions = [
  { value: 0, label: '全部' },
  { value: waiting, label: '等待中', textColor: '#FF9829'},
  { value: executing, label: '执行中', textColor: '#2487FF'},
  { value: executeSuccess, label: '执行成功', textColor: '#3FCD52'},
  { value: executeError, label: '执行失败', textColor: '#FA4444'},
  { value: executeCancel, label: '取消', textColor: '#999999'}
]

export const levelOption = [
  {label: '严重',value: 1, color: '#bb0000'},
  {label: '重要',value: 2, color: '#ff5613'},
  {label: '一般',value: 3, color: '#ffb60c'},
  {label: '提示',value: 4, color: '#13b3fd'},
]

export const pass = 1;
export const noPass = 0;
export const abnormal = 2;
export const checkResultOption = [
  {label: '通过',value: pass},
  {label: '不通过',value: noPass},
  {label: '异常',value: abnormal},
]

export const preCollect = 'preCollect'; //升级前状态收集
export const infoBackup = 'infoBackup'; //信息备份
export const uploadVersion = 'uploadVersion'; //上传版本
export const preBusinessCheck = 'preBusinessCheck'; //升级前业务检查
export const saveConfig = 'saveConfig'; //保存配置
export const upgradeVersion = 'upgradeVersion'; //升级版本
export const preReboot = 'preReboot'; //重启设备
export const upgradePatch = 'upgradePatch'; //升级补丁
export const sufReboot = 'sufReboot'; //重启设备
export const sufCollect = 'sufCollect'; //升级后状态收集
export const sufBusinessCheck = 'sufBusinessCheck'; //升级后业务检查

export const validStep = (data)=> {
  data.forEach(item=> {
    if(item.stageNameEn === preCollect || item.stageNameEn === sufCollect) {
      item.componentName = 'dataCollect'
    } else if(item.stageNameEn === infoBackup) {
      item.componentName = 'echoFile'
    } else if(item.stageNameEn === preBusinessCheck || item.stageNameEn === sufBusinessCheck) {
      item.componentName = 'businessCheck'
    } else {
      item.componentName = 'other'
    }
  })
  return data
}
export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
export const templateData = [
    {
      "id": 4,
      "templateId": 2,
      "stageOrder": 1,
      "stageName": "升级前状态收集",
      "enableFlag": true,
      "executeAction": "数据采集",
      "preCollectCmd": "[{\"command\":\"display version\",\"confirmFlag\":false},{\"command\":\"display current-configuration\",\"confirmFlag\":false}]",
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": [
        {
          "command": "display version",
          "intervalTime": null,
          "confirmFlag": false,
          "echoPrompt": null,
          "enterInformation": null,
          "note": null
        },
        {
          "command": "display current-configuration",
          "intervalTime": null,
          "confirmFlag": false,
          "echoPrompt": null,
          "enterInformation": null,
          "note": null
        }
      ],
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 5,
      "templateId": 2,
      "stageOrder": 2,
      "stageName": "信息备份",
      "enableFlag": true,
      "executeAction": "备份文件",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": true,
      "backupVersionFlag": true,
      "backupPath": "",
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 6,
      "templateId": 2,
      "stageOrder": 3,
      "stageName": "上传版本",
      "enableFlag": true,
      "executeAction": "上传版本文件",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 7,
      "templateId": 2,
      "stageOrder": 4,
      "stageName": "升级前业务检查",
      "enableFlag": true,
      "executeAction": "业务检查",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": "cpu_usage,memory_usage",
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": [
        {
          "id": 1,
          "itemCategory": "软件状态检查",
          "itemGroup": "CPU状态",
          "itemName": "CPU利用率检查",
          "itemCode": "cpu_usage",
          "itemRequirement": "要求所有CPU利用率不超过70%",
          "suggestion": "要求设备的CPU利用率在合理的阈值设定范围之内。安全M9000系列产品，要求CPU_ID为1的行，最近5秒、最近1分钟、最近5分钟的占用率不能高于80%；无线V7V9产品，要求CPU_ID为1的行，最近5秒、最近1分钟、最近5分钟的占用率不能高于60%。其余产品要求最近5分钟的占用率不能高于80%。",
          "itemLevel": 2,
          "source": 0,
          "cmd": "display cpu-usage",
          "createTime": 1758009366000,
          "updateTime": 1758009366000
        },
        {
          "id": 2,
          "itemCategory": "软件状态检查",
          "itemGroup": "内存状态",
          "itemName": "内存利用率检查",
          "itemCode": "memory_usage",
          "itemRequirement": "要求所有内存利用率检不超过70%",
          "suggestion": "要求资源的内存利用率在合理的阈值设定范围之内。\r\n无线产品阈值为通过回显提取得到的内存门限，Free的大小除以1024与得到的内存门限值比较，若大于门限值则合规，若低于门限值则不合规；高端安全产品阈值为70，高于70则告警；其余情况阈值为80，高于80则告警。\r\n交换产品：a) 内存利用率超80%后，进一步判断设备是否为交换机；若是，继续如下判断：\r\nb) 判断内存利用率超80%的单板是否是1G或者2G小内存单板，若不是小内存的单板，则正常告警；若是小内存的单板，则进一步判断：对于内存（对应回显Mem后面",
          "itemLevel": 1,
          "source": 0,
          "cmd": "display memory,display device",
          "createTime": 1758009366000,
          "updateTime": 1758009366000
        }
      ],
      "sufCheckItems": null
    },
    {
      "id": 8,
      "templateId": 2,
      "stageOrder": 5,
      "stageName": "保存配置",
      "enableFlag": true,
      "executeAction": "保存配置",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 9,
      "templateId": 2,
      "stageOrder": 6,
      "stageName": "升级版本",
      "enableFlag": true,
      "executeAction": "升级版本",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 10,
      "templateId": 2,
      "stageOrder": 7,
      "stageName": "重启设备",
      "enableFlag": true,
      "executeAction": "重启设备",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 11,
      "templateId": 2,
      "stageOrder": 8,
      "stageName": "升级补丁",
      "enableFlag": true,
      "executeAction": "升级补丁",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 12,
      "templateId": 2,
      "stageOrder": 9,
      "stageName": "重启设备",
      "enableFlag": true,
      "executeAction": "重启设备",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 13,
      "templateId": 2,
      "stageOrder": 10,
      "stageName": "升级后状态收集",
      "enableFlag": true,
      "executeAction": "数据采集",
      "preCollectCmd": null,
      "sufCollectCmd": "[{\"command\":\"display version\",\"confirmFlag\":false},{\"command\":\"display current-configuration\",\"confirmFlag\":false}]",
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": null,
      "createTime": 1758009365000,
      "updateTime": 1758009365000,
      "preCmdModels": null,
      "sufCmdModels": [
        {
          "command": "display version",
          "intervalTime": null,
          "confirmFlag": false,
          "echoPrompt": null,
          "enterInformation": null,
          "note": null
        },
        {
          "command": "display current-configuration",
          "intervalTime": null,
          "confirmFlag": false,
          "echoPrompt": null,
          "enterInformation": null,
          "note": null
        }
      ],
      "preCheckItems": null,
      "sufCheckItems": null
    },
    {
      "id": 14,
      "templateId": 2,
      "stageOrder": 11,
      "stageName": "升级后业务检查",
      "enableFlag": true,
      "executeAction": "业务检查",
      "preCollectCmd": null,
      "sufCollectCmd": null,
      "backupConfigFlag": null,
      "backupVersionFlag": null,
      "backupPath": null,
      "preCheckItem": null,
      "sufCheckItem": "cpu_usage,memory_usage",
      "createTime": 1758009366000,
      "updateTime": 1758009366000,
      "preCmdModels": null,
      "sufCmdModels": null,
      "preCheckItems": null,
      "sufCheckItems": [
        {
          "id": 1,
          "itemCategory": "软件状态检查",
          "itemGroup": "CPU状态",
          "itemName": "CPU利用率检查",
          "itemCode": "cpu_usage",
          "itemRequirement": "要求所有CPU利用率不超过70%",
          "suggestion": "要求设备的CPU利用率在合理的阈值设定范围之内。安全M9000系列产品，要求CPU_ID为1的行，最近5秒、最近1分钟、最近5分钟的占用率不能高于80%；无线V7V9产品，要求CPU_ID为1的行，最近5秒、最近1分钟、最近5分钟的占用率不能高于60%。其余产品要求最近5分钟的占用率不能高于80%。",
          "itemLevel": 2,
          "source": 0,
          "cmd": "display cpu-usage",
          "createTime": 1758009366000,
          "updateTime": 1758009366000
        },
        {
          "id": 2,
          "itemCategory": "软件状态检查",
          "itemGroup": "内存状态",
          "itemName": "内存利用率检查",
          "itemCode": "memory_usage",
          "itemRequirement": "要求所有内存利用率检不超过70%",
          "suggestion": "要求资源的内存利用率在合理的阈值设定范围之内。\r\n无线产品阈值为通过回显提取得到的内存门限，Free的大小除以1024与得到的内存门限值比较，若大于门限值则合规，若低于门限值则不合规；高端安全产品阈值为70，高于70则告警；其余情况阈值为80，高于80则告警。\r\n交换产品：a) 内存利用率超80%后，进一步判断设备是否为交换机；若是，继续如下判断：\r\nb) 判断内存利用率超80%的单板是否是1G或者2G小内存单板，若不是小内存的单板，则正常告警；若是小内存的单板，则进一步判断：对于内存（对应回显Mem后面",
          "itemLevel": 1,
          "source": 0,
          "cmd": "display memory,display device",
          "createTime": 1758009366000,
          "updateTime": 1758009366000
        }
      ]
    }
  ]