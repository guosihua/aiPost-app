const menuData = [
  {
    id: 1,
    parentId: null,
    title: '仪表盘',
    icon: 'DashboardOutlined',
    component: 'RouteView',
    redirect: '/dashboard/analysis',
    path: '/dashboard',
    name: 'Dashboard',
    locale: 'menu.dashboard',
  },
  {
    id: 2,
    parentId: null,
    title: '分析页',
    icon: 'DashboardOutlined',
    component: '/dashboard/analysis',
    path: '/dashboard/analysis',
    name: 'DashboardAnalysis',
    keepAlive: true,
    locale: 'menu.dashboard.analysis',
  },
  // {
  //   id: 15,
  //   path: '/system',
  //   component: 'RouteView',
  //   redirect: '/system/common',
  //   title: '后台管理',
  //   name: 'System',
  //   parentId: null,
  //   icon: 'ClusterOutlined',
  //   locale: 'menu.system',
  //   hideInMenu: true,
  // },
]

export const accessMenuData = [
  // {
  //   id: 19,
  //   parentId: 15,
  //   path: '/system/accountManagement',
  //   title: '账号管理',
  //   name: 'AccountManagement',
  //   component: '/system/account-management',
  //   locale: 'menu.system.accountManagement',
  //   hideInMenu: true,
  // },
  // {
  //   id: 20,
  //   parentId: 15,
  //   path: '/system/roleMenuManagement',
  //   title: '角色菜单管理',
  //   name: 'RoleMenuManagement',
  //   component: '/system/role-menu-management',
  //   locale: 'menu.system.roleMenuManagement',
  //   hideInMenu: true,
  // },
]

export default eventHandler((event) => {
  const token = getHeader(event, 'Authorization')
  // eslint-disable-next-line node/prefer-global/buffer
  const username = Buffer.from(token as any, 'base64').toString('utf-8')
  return {
    code: 200,
    msg: '获取成功',
    data: [...menuData, ...(username === 'admin' ? accessMenuData : [])],
  }
})
