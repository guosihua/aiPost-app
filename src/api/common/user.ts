import type { MenuTypeEnum } from '../system/menu'
import { MicroserviceEnum } from '~@/enums/http-enum'

export interface UserInfo {
  id: number | string
  userId: number
  userType: number
  account: string
  nickname?: string
  avatar?: string
  // roles?: (string | number)[]
  menuList?: string
}

export interface UsePermission {
  id: number
  menuType: MenuTypeEnum
  name: string
  permissionsFlags: string
}

export enum UserTypeEnum {
  COMMON = 6, // 普通用户
  ENGINEER = 5, // 工程师
  MANAGER = 21, // 管理员
}

export function getUserInfoApi() {
  return useGet<UserInfo>(`/user/info`)
}

export function getUserPermissionApi() {
  return usePost(`/${MicroserviceEnum.ISERVICE}/menuButton`)
}

export function getLanguageApi() {
  return useGet(`/${MicroserviceEnum.ISERVICE}/getLanguage`)
}

export enum RoleEnum {
  COMMON = 'NormalUser', // 普通用户
  ENGINEER = 'Engineer', // 工程师
  MANAGER = 'Manager', // 管理员
}
