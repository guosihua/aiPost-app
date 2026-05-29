import { ContentTypeEnum, MicroserviceEnum } from '~@/enums/http-enum'

export interface LoginParams {
  account: string
  password: string
  type?: 'account'
}

export interface LoginMobileParams {
  mobile: string
  code: string
  type: 'mobile'
}

export interface LoginResultModel {
  token: string
}

/**
 * 注册所需参数
 */
export interface RegisterParam {
  email: string
  firstName: string
  name: string
  organization: string
  country: string
  smsCode: string
  password: string
  confirmPassword: string
  registerAgree: boolean
  imgValidCode: number
}
// 忘记密码所需参数
export interface ForgotParam {
  email: string
  smsCode: string
  imgValidCode: number
}
export interface ResetPasswordParam {
  password: string
  confirmPassword: string
  // email: string
}
export interface ModifyPasswordParam {
  oldPassword: string // 原密码
  password: string // 新密码
  confirmPassword: string // 确认密码
}
export interface PersonalModifyDTo {
  id: number
  firstName: string
  name: string
  organization: string
  country: string
  email: string
}

export function loginApi(params: LoginParams | LoginMobileParams) {
  return useGet<LoginResultModel, LoginParams | LoginMobileParams>(`/user/auth/login`, params, {
    // 设置为false的时候不会携带token
    token: false,
    // 开发模式下使用自定义的接口
    customDev: true,
    // 是否开启全局请求loading
    loading: true,
  })
}

export function logoutApi() {
  return useGet(`/user/auth/logout`)
}

// 获取session公钥
export function sessionPubKeyApi() {
  return useGet(`/${MicroserviceEnum.ISERVICE}/sessionPubKey`)
}

// 获取cookie公钥
export function cookiePubKeyApi() {
  return useGet(`/${MicroserviceEnum.ISERVICE}/cookiePubKey`)
}

// 验证码
export function setRandApi(rand: number) {
  const formData = new FormData()
  formData.append('rand', rand)

  return usePost(`/${MicroserviceEnum.ISERVICE}/setRand`, formData, { headers: { 'Content-Type': ContentTypeEnum.FORM_DATA } })
}

// 发送邮箱验证码
export function sendSmsCode(params: any) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/smsCode`, params)
}
// 获取国家
export function getCountryList() {
  return useGet(`/${MicroserviceEnum.ISERVICE}/countryList`)
}
// 注册接口
export function registerUser(postData: RegisterParam) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/user/register`, postData)
}
// 忘记密码
export function forgotPassword(params: ForgotParam) {
  const formData = new FormData()
  Object.keys(params).forEach((key) => {
    if (params[key]) {
      formData.append(key, params[key])
    }
  })

  return usePost(`/${MicroserviceEnum.ISERVICE}/smsCodeValid`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// 忘记密码-重置密码
export function pwdReset(postData: ResetPasswordParam) {
  return usePut(`/${MicroserviceEnum.ISERVICE}/user/pwdReset`, postData)
}

// 修改密码
export function pwdModification(postData: ModifyPasswordParam) {
  return usePut(`/${MicroserviceEnum.ISERVICE}/user/pwdModification`, postData)
}
// 获取个人中心
export function personalCenter(userId: number) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/user/${userId}`)
}
// 个人中心修改
export function personalModify(postData: PersonalModifyDTo) {
  return usePut(`/${MicroserviceEnum.USER}/user/personal`, postData)
}
