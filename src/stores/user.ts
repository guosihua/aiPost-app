import type { LoginParams } from '~@/api/common/login'
import type { UserInfo } from '~@/api/common/user'
import type { MenuData } from '~@/layouts/basic-layout/typing'
import { isSuccess } from '~@/api'
import { loginApi, logoutApi } from '~@/api/common/login'
import { getUserInfoApi } from '~@/api/common/user'
import { MenuTypeEnum } from '~@/api/system/menu'
import { rootRoute } from '~@/router/constant'
import { dynamicRoutesMap } from '~@/router/dynamic-routes'
import { generateFlatRoutes, generateRoutes, generateTreeRoutes } from '~@/router/generate-route'
import { DYNAMIC_LOAD_WAY, DynamicLoadEnum } from '~@/utils/constant'

export const useUserStore = defineStore('user', () => {
  const routerData = shallowRef()
  const menuData = shallowRef<MenuData>([])
  const permissionData = shallowRef<string[]>([])
  const userInfo = shallowRef<UserInfo>()
  const token = useAuthorization()
  const avatar = computed(() => userInfo.value?.avatar)
  const nickname = computed(() => userInfo.value?.nickname ?? userInfo.value?.username)
  const roles = computed(() => userInfo.value?.roles)
  const userId = computed(() => userInfo.value?.userId)

  const getMenuRoutes = async () => {
    // const { data } = await getRouteMenusApi()
    try {
      const data = (userInfo.value?.menuList && JSON.parse(userInfo.value?.menuList)) || []
      // 路由集
      const menuItems
        = data
          .filter((item: { menuType: MenuTypeEnum }) => item.menuType === MenuTypeEnum.MENU)
          .sort((a: { menuOrder: number }, b: { menuOrder: number }) => (a.menuOrder || 0) - (b.menuOrder || 0))
          .map((item: { id: any, parentMenuId: any, menuLink: string | number }) => ({
            ...(dynamicRoutesMap[item.menuLink] || {}),
            id: item.id,
            parentId: item.parentMenuId,
            hideInMenu: !item.state,
          }))

      return generateTreeRoutes(menuItems ?? [])
    }
    catch (err) {
      console.log('Error', err)
    }
  }

  const generateDynamicRoutes = async () => {
    const dynamicLoadWay = DYNAMIC_LOAD_WAY === DynamicLoadEnum.BACKEND ? getMenuRoutes : generateRoutes
    const { menuData: treeMenuData, routeData } = await dynamicLoadWay()
    // const { menuData: treeMenuData, routeData } = await generateRoutes()

    menuData.value = treeMenuData

    if (treeMenuData[0] && treeMenuData[0].path) {
      rootRoute.redirect = treeMenuData[0].path
    }

    routerData.value = {
      ...rootRoute,
      children: generateFlatRoutes(routeData),
    }
    return routerData.value
  }

  // 获取用户信息
  const getUserInfo = async () => {
    // 获取用户信息
    const { data } = await getUserInfoApi()

    userInfo.value = {
      nickname: data?.account,
      ...(data || {}),
    }

    // const menuList = (userInfo.value?.menuList && JSON.parse(userInfo.value?.menuList)) || []
    // 权限点集 去重
    // const permissions = Array.from(new Set(menuList.filter((item: { menuType: MenuTypeEnum }) => item.menuType === MenuTypeEnum.BUTTON).map((item: { permissionsFlags: any }) => item.permissionsFlags).filter((flag: any) => flag)))
    // permissionData.value = permissions

    // menuData.value = menuList.filter((item: { menuType: MenuTypeEnum }) => item.menuType === MenuTypeEnum.MENU)
  }

  const login = async (params: LoginParams) => {
    // 登录
    // 1.
    try {
      const { password, ...restParams } = params || {}
      const postData = {
        password,// useEncryptPassword(sessionPubKey, useEncryptPassword(cookiePubKey, password)),
        ...restParams,
      }
      const result = await loginApi(postData)
      if (isSuccess(result)) {
        token.value = result?.data?.token

        return Promise.resolve(result?.data)
      }
      else {
        return Promise.reject(result)
      }
    }
    catch (error) {
      return Promise.reject(error)
    }
  }

  const logout = async () => {
    // 退出登录
    // 1. 清空用户信息
    try {
      await logoutApi()
    }
    finally {
      token.value = null
      userInfo.value = undefined
      routerData.value = undefined
      menuData.value = []
      permissionData.value = []
    }
  }

  return {
    userInfo,
    roles,
    getUserInfo,
    login,
    logout,
    routerData,
    menuData,
    generateDynamicRoutes,
    avatar,
    nickname,
    userId,
    permissionData,
  }
})
