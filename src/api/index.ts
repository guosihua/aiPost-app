import type { ApiResult } from '@/api/types'
import type { RequestConfigExtra } from '~/utils/request'
import instance from '~/utils/request'

/**
 * 根据code判断接口返回成功
 */
export function isSuccess(result: ApiResult) {
  return result.code === 0
}

interface AxiosOptions<T> {
  url: string
  method: string
  params?: T
  data?: T
}

export function downloadBlob<T = any>(options: AxiosOptions<T> & RequestConfigExtra) {
  return new Promise((resolve, reject) => {
    instance
      .request({
        ...options,
        responseType: 'blob',
      })
      .then((result) => {
        if (result.data) {
          const disposition = result.headers['content-disposition']
          const fileName = disposition
            ? decodeURI(
                disposition.substring(disposition.indexOf('filename=') + 9, disposition.length),
              )
            : ''

          const blob = new Blob([result.data], {
            type: result.data.type,
          })

          if (window.navigator.msSaveBlob) {
            window.navigator.msSaveBlob(blob, fileName)
          }
          else {
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')

            link.style.display = 'none'
            link.href = url
            link.download = fileName

            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
          }

          resolve({ code: 0, data: result.data, message: '文件获取成功！' })
        }
        else {
          reject(new Error(JSON.stringify({
            code: -1,
            data: result,
            message: '文件获取失败！',
          })))
        }
      })
      .catch((err) => {
        reject(new Error(JSON.stringify(err)))
      })
  })
}
