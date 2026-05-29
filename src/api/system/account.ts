import { MicroserviceEnum } from '~@/enums/http-enum'

export interface AccountListResultModel {
  id?: number
  userId: number
  userAccount: string
  userName: string
  roleId: number
}

export function getAccountListApi(params: AccountListResultModel) {
  return usePost<AccountListResultModel[]>(`/${MicroserviceEnum.USER}/userList`, params)
}

export function searchAccountApi(params: AccountListResultModel) {
  return useGet<AccountListResultModel[]>(`/${MicroserviceEnum.ISERVICE}/roleMenu/autoCompleteAccount`, params)
}
