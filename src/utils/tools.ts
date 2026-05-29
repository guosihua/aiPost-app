import { get } from 'lodash-es'
import router from '@/router'

export function getQueryParam(param: string | string[], defaultVal = '') {
  const query = router.currentRoute.value?.query ?? {}
  const val = get(query, param) ?? defaultVal
  return decodeURIComponent(val)
}

/* 使用源对象，覆盖目标对象的已有属性 */
export function overrideProperties<T>(target: T, source: any, excludes?: string[]): T {
  if (!source)
    return target
  Object.keys(target).forEach((key) => {
    const result = target as any
    if (!excludes?.includes(key)) {
      result[key] = source[key]
    }
  })
  return target
}
