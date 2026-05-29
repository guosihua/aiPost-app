import { MicroserviceEnum } from '~@/enums/http-enum'

export interface RoleListResultModel {
  id?: number
  roleName: string
  roleDescription: string
  userType?: string
  userTypeList?: string[]
  cloneRoleId?: number
  cloneRoleName?: string
}

export type RoleListResultParams = Partial<Omit<RoleListResultModel, 'id' | 'userType' | 'userTypeList' | 'cloneRoleId' | 'cloneRoleName'>>

export type CreateRoleParams = Partial<Omit<RoleListResultModel, 'id'>>

export async function getRoleListApi(params?: RoleListResultModel) {
  return usePost<RoleListResultModel[]>(`/${MicroserviceEnum.ISERVICE}/roleMenu/roleList`, params)
}

export function createRoleApi(params: CreateRoleParams) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/roleMenu/addRole`, params)
}

export function editRoleApi(params: RoleListResultModel) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/roleMenu/updateRoleUserType`, params)
}

export function deleteRoleApi(roleId: number) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/roleMenu/deleteRole/${roleId}`)
}

export function getUserTypeApi() {
  return useGet(`/${MicroserviceEnum.ISERVICE}/roleMenu/getUserType`)
}

export interface UserListResultModel {
  id?: number
  userId: number
  userAccount: string
  userName: string
  roleId: number
}

export type UserListResultParams = Partial<Omit<UserListResultModel, 'id' | 'userAccount' | 'userName'>>

export function getUserListApi(params: UserListResultParams) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/roleMenu/specialUserList`, params)
}

export interface BindAccountParams {
  id?: number
  userId: number
  userAccount: string
  userName: string
  roleId: number
}

export function bindAccountApi(params: BindAccountParams) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/roleMenu/addSpecialUser`, params)
}

export function unbindAccountApi(id: number) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/roleMenu/specialUserList/${id}`)
}
