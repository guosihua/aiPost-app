import type { RouteRecordRaw } from 'vue-router'
import { UserTypeEnum } from '~@/api/common/user'

export default [
  // {
  //   path: '/home',
  //   name: 'Home',
  //   component: () => import('~/pages/home/home.vue'),
  //   meta: {
  //     title: '首页',
  //     locale: 'menu.home',
  //     icon: 'ClusterOutlined',
  //     // hideInMenu: true,
  //     // access: [UserTypeEnum.MANAGER],
  //   },
  // },
  // {
  //   path: '/system',
  //   redirect: '/system/accountManagement',
  //   name: 'System',
  //   meta: {
  //     title: '后台管理',
  //     locale: 'menu.system',
  //     icon: 'ClusterOutlined',
  //     hideInMenu: true,
  //     access: [UserTypeEnum.MANAGER],
  //   },
  //   children: [
  //     {
  //       path: '/system/accountManagement',
  //       name: 'AccountManagement',
  //       component: () => import('~/pages/system/account-management.vue'),
  //       meta: {
  //         title: '账号管理',
  //         locale: 'menu.system.accountManagement',
  //         access: [UserTypeEnum.MANAGER],
  //       },
  //     },
  //     {
  //       path: '/system/roleMenuManagement',
  //       name: 'RoleMenuManagement',
  //       component: () => import('~/pages/system/role-menu-management.vue'),
  //       meta: {
  //         title: '角色菜单管理',
  //         locale: 'menu.system.roleMenuManagement',
  //         access: [UserTypeEnum.MANAGER],
  //       },
  //     },
  //   ],
  // },
] as RouteRecordRaw[]

export const dynamicRoutesMap = {
  // '/system': {
  //   path: '/system',
  //   redirect: '/system/accountManagement',
  //   name: 'System',
  //   title: '后台管理',
  //   locale: 'menu.system',
  //   icon: 'ClusterOutlined',
  //   hideInMenu: true,
  // },
  // '/system/accountManagement': {
  //   path: '/system/accountManagement',
  //   name: 'AccountManagement',
  //   component: '/system/account-management',
  //   title: '账号管理',
  //   locale: 'menu.system.accountManagement',
  //   hideInMenu: true,
  // },
  // '/system/roleMenuManagement': {
  //   path: '/system/roleMenuManagement',
  //   name: 'RoleMenuManagement',
  //   component: '/system/role-menu-management',
  //   title: '角色菜单管理',
  //   locale: 'menu.system.roleMenuManagement',
  //   hideInMenu: true,
  // },
}
