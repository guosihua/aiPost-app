import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import { AxiosLoading } from './loading'
import { STORAGE_AUTHORIZE_KEY, useAuthorization } from '~/composables/authorization'
import { ContentTypeEnum, RequestEnum } from '~#/http-enum'
import router from '~/router'

export interface ResponseBody<T = any> {
  code: number
  data?: T
  msg: string
}

export interface RequestConfigExtra {
  token?: boolean
  customDev?: boolean
  loading?: boolean
}
const API_BASE_URL = window.location.protocol + '//' + window.location.hostname;
const instance: AxiosInstance = axios.create({
  baseURL:import.meta.env.VITE_APP_BASE_API ?? '/',
  // timeout: 60000,
  headers: { 'Content-Type': ContentTypeEnum.JSON },
})
const axiosLoading = new AxiosLoading()
async function requestHandler1(config: InternalAxiosRequestConfig & RequestConfigExtra): Promise<InternalAxiosRequestConfig> {
  // 处理请求前的url
  if (
    import.meta.env.DEV
      && import.meta.env.VITE_APP_BASE_API_DEV
      && import.meta.env.VITE_APP_BASE_URL_DEV
      && config.customDev
  ) {
    //  替换url的请求前缀baseUrl
    config.baseURL = import.meta.env.VITE_APP_BASE_API_DEV
  }
  const token = 'eyJhbGciOiJIUzI1NiJ9.eyJpU2VydmljZVVzZXJJZCI6NDg5NjQsInNlc3Npb24iOiJNR0l4WXpCaFptWXROekJsT0MwMFpHTmpMV0UyTVdRdE56RXdabVZoTmpCak5URTUiLCJuYW1lIjoi6JSh5Y2r5YW1IiwidXNlclR5cGUiOiI1Iiwic2VjUGFzc3dvcmQiOiJFMGNzODJCUHkxaVBQc1Z2eWQzMnR3PT0iLCJ1c2VySWQiOjczLCJzdWIiOiJjeXM0ODE5NSIsImlhdCI6MTc2MDA3Nzg0MywiZXhwIjoxNzYwNjgyNjQzfQ.OYFY29w8AaSUuSUWCUfglibXfHeC1oc_it4dnaYNZOo'
  console.log(123)
  // if (token.value && config.token !== false)
    config.headers.set(STORAGE_AUTHORIZE_KEY, `Bearer ${token}`)

  // 增加多语言的配置
  const { locale } = useI18nLocale()
  config.headers.set('Accept-Language', locale.value ?? 'zh-CN')
  if (config.loading)
    axiosLoading.addLoading()
  return config
}

function responseHandler1(response: any): ResponseBody<any> | AxiosResponse<any> | Promise<any> | any {
  const headers = response.headers
  if (
    headers != null
    && headers['content-type']
    && headers['content-type'].startsWith('application/json')
  ) {
    return response.data
  }
  else {
    return response
  }
}

function errorHandler1(error: AxiosError): Promise<any> {
  const token = useAuthorization()
  const notification = useNotification()

  if (error.response) {
    const { data, status, statusText } = error.response as AxiosResponse<ResponseBody>
    if (status === 401) {
      notification?.error({
        message: '登录已过期，请重新登录!',
        // description: data?.msg || statusText,
        duration: 3,
      })
      /**
       * 这里处理清空用户信息和token的逻辑，后续扩展
       */
      token.value = null
      // router
      //   .push({
      //     path: '/login',
      //     query: {
      //       redirect: router.currentRoute.value.fullPath,
      //     },
      //   })
      //   .then(() => { })
    }
    else if (status === 403) {
      notification?.error({
        message: '403',
        description: data?.msg || statusText,
        duration: 3,
      })
    }
    else if (status === 500) {
      notification?.error({
        message: '500',
        description: data?.msg || statusText,
        duration: 3,
      })
    }
    else {
      notification?.error({
        message: '服务错误',
        description: data?.msg || statusText,
        duration: 3,
      })
    }
  }
  return Promise.reject(error)
}
interface AxiosOptions<T> {
  url: string
  params?: T
  data?: T
}
instance.interceptors.request.use(requestHandler1)

instance.interceptors.response.use(responseHandler1, errorHandler1)

export default instance
function instancePromise1<R = any, T = any>(options: AxiosOptions<T> & RequestConfigExtra): Promise<ResponseBody<R>> {
  const { loading } = options
  return new Promise((resolve, reject) => {
    instance.request(options).then((res) => {
      resolve(res as any)
    }).catch((e: Error | AxiosError) => {
      reject(e)
    })
      .finally(() => {
        if (loading)
          axiosLoading.closeLoading()
      })
  })
}
export function useGet_health1<R = any, T = any>(url: string, params?: T, config?: AxiosRequestConfig & RequestConfigExtra): Promise<ResponseBody<R>> {
  const options = {
    url,
    params,
    method: RequestEnum.GET,
    ...config,
  }
  return instancePromise1<R, T>(options)
}

export function usePost_health1<R = any, T = any>(url: string, data?: T, config?: AxiosRequestConfig & RequestConfigExtra): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.POST,
    ...config,
  }
  return instancePromise1<R, T>(options)
}

export function usePut_health1<R = any, T = any>(url: string, data?: T, config?: AxiosRequestConfig & RequestConfigExtra): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.PUT,
    ...config,
  }
  return instancePromise1<R, T>(options)
}

export function useDelete_health1<R = any, T = any>(url: string, data?: T, config?: AxiosRequestConfig & RequestConfigExtra): Promise<ResponseBody<R>> {
  const options = {
    url,
    data,
    method: RequestEnum.DELETE,
    ...config,
  }
  return instancePromise1<R, T>(options)
}
