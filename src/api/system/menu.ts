import { MicroserviceEnum } from '~@/enums/http-enum'

export enum MenuTypeEnum {
  MENU = 1,
  BUTTON = 2,
}

export const MenuTypeMap = {
  [MenuTypeEnum.MENU]: 'enum.menuType.menu',
  [MenuTypeEnum.BUTTON]: 'enum.menuType.button',
}

export const MenuTypeTagMap = {
  [MenuTypeEnum.MENU]: 'success',
  [MenuTypeEnum.BUTTON]: 'error',
}
export interface MenuListResultModel {
  id?: number
  children?: MenuListResultModel[]
  expand?: boolean
  spread?: boolean
  state?: boolean
  menuName?: string
  menuLink?: string
  permissionsFlags?: string
  menuType: MenuTypeEnum
  parentMenuId?: number
  preMenuId?: number
}

export type MenuListResultParams = Partial<Omit<MenuListResultModel, 'id' | 'children' | 'expand' | 'spread' | 'state' | 'parentMenuId' | 'preMenuId'>>

export function getMenuListApi(params: MenuListResultParams) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/menuManage/menuList`, params)
}

export function deleteMenuApi(roleId: number) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/menuManage/menuTree/${roleId}`)
}

export function addAndEditMenuApi(params: MenuListResultParams) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/menuManage/menu`, params)
}

export function getMenuOfRoleApi(roleId: number) {
  return useGet(`/${MicroserviceEnum.ISERVICE}/roleMenu/getMenuId`, { roleId })
}

export function bindMenuOfRoleApi(params: MenuListResultParams) {
  return usePost(`/${MicroserviceEnum.ISERVICE}/roleMenu/bindByMenuIds`, params)
}
