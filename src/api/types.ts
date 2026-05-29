/**
 * 服务端统一返回信息
 */
export interface ApiResult<T = unknown> {
  // 状态码
  code: number
  // 数据
  data: T
  // 信息
  message: string
}

/**
 * 分页查询参数
 */
export interface PageParam {
  // 当前页码
  page?: number
  // 每页显示条数
  rows?: number
  // 排序规则
  sort?: string
  // 其他额外属性
  [key: string]: any
}

/**
 * 分页返回结果
 */
export interface PageResult<T> {
  // 分页数据
  records: T[]
  // 数据总量
  total: number
}
