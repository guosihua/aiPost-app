export interface analyzeListType {
  areaPointUuid: string // 局点uuid
  page: {
    pageNum: number // 页码
    size: number // 每页条数
  }
  search?: string // 任务名称查询条件
}
