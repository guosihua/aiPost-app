import type { RouteRecordRaw } from 'vue-router'
import RouteView from '~/pages/common/route-view.vue'
import { STORAGE_AUTHORIZE_KEY } from '~/composables/authorization'

const Layout = () => import('~/layouts/index.vue')
function authorizationBeforeEnter(to, from, next) {
  const token = useAuthorization()
  if (to.query[STORAGE_AUTHORIZE_KEY]) {
    token.value = to.query[STORAGE_AUTHORIZE_KEY]
  }

  next() // 确认访问权限后，允许访问
  // if (!token.value) {
  //   next('/401')
  // }
  // else {
  // }
}

export default [
  // {
  //   path: '/login',
  //   component: () => import('~/pages/common/login.vue'),
  //   meta: {
  //     title: '登录',
  //     locale: 'menu.login',
  //   },
  // },
  {
    path: '/401',
    name: 'Error401',
    component: () => import('~/pages/exception/401.vue'),
    meta: {
      title: '授权已过期',
    },
  },

  {
    path: '/common',
    name: 'LayoutBasicRedirect',
    component: Layout,
    redirect: '/common/redirect',
    children: [
      {
        path: '/common/redirect',
        component: () => import('~/pages/common/route-view.vue'),
        name: 'CommonRedirect',
        redirect: '/redirect',
        children: [
          {
            path: '/redirect/:path(.*)',
            name: 'RedirectPath',
            component: () => import('~/pages/common/redirect.vue'),
          },
        ],
      },
    ],
  },
  {
    path: '/:pathMatch(.*)',
    meta: {
      title: '找不到页面',
    },
    component: () => import('~/pages/exception/error.vue'),
  },

  {
    path: '/',
    name: 'rootPath',
    component: RouteView,
    redirect: '/ai-post',
    children: [
      // 此处配置路由
      {
        path: '/ai-post',
        name: 'ai-post',
        component: () => import('~/pages/aiPost/index.vue'),
        meta: {
          title: 'Intelligent Troubleshooting',
          locale: 'Intelligent Troubleshooting',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          tabKey: route.query.tabKey || undefined,
        }),
      },
      // 此处配置路由
      {
        path: '/planGeneration',
        name: 'planGeneration',
        component: () => import('~/pages/planGeneration/index.vue'),
        meta: {
          title: '开局方案生成',
          locale: '开局方案生成',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          tabKey: route.query.tabKey || undefined,
        }),
      },
      {
        path: '/ai-operations',
        name: 'ai-operations',
        component: () => import('~/pages/operations/index.vue'),
        meta: {
          title: '运维变更',
          locale: '运维变更',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          tabKey: route.query.tabKey || undefined,
        }),
      },
      {
        path: '/ai-risk',
        name: 'ai-risk',
        component: () => import('~/pages/risk/index.vue'),
        meta: {
          title: '风险预警',
          locale: '风险预警',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          tabKey: route.query.tabKey || undefined,
        }),
      },
      {
        path: '/versionUpgrade',
        name: 'VersionUpgrade',
        component: () => import('~/pages/versionUpgrade/index.vue'),
        meta: {
          title: '版本升级',
          locale: '版本升级',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          tabKey: route.query.tabKey || undefined,
        }),
      },
      {
        path: '/versionUpgrade/template/edit/:templateId',
        name: 'VersionUpgradeTemplateEdit',
        component: () => import('~/pages/versionUpgrade/template-page.vue'),
        meta: {
          title: '编辑模板',
          locale: '编辑模板',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          isEdit: true,
          templateId: Number(route.params.templateId),
        }),
      },
      {
        path: '/versionUpgrade/template/clone/:templateId',
        name: 'VersionUpgradeTemplateClone',
        component: () => import('~/pages/versionUpgrade/template-page.vue'),
        meta: {
          title: '克隆模板',
          locale: '克隆模板',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          isEdit: true,
          clonedTemplateId: Number(route.params.templateId),
        }),
      },
      {
        path: '/versionUpgrade/template/detail/:templateId',
        name: 'VersionUpgradeTemplateDetail',
        component: () => import('~/pages/versionUpgrade/template-page.vue'),
        meta: {
          title: '模板详情',
          locale: '模板详情',
          hideInMenu: true,
        },
        beforeEnter: authorizationBeforeEnter,
        props: route => ({
          isEdit: false,
          templateId: Number(route.params.templateId),
        }),
      },
      {
        path: '/healthCheck/Execution/record',
        name: 'ExecutionRecord',
        component: () => import('@/pages/healthCheck/recordDetail.vue'),
        meta: {
          title: '执行记录',
          hideInMenu: true,
          locale: '执行记录',
        },
        beforeEnter: authorizationBeforeEnter,
      },
      {
        path: '/versionUpgrade/createTask/:taskId?',
        name: 'CreateTask',
        component: () => import('@/pages/versionUpgrade/createTaskPage.vue'),
        meta: {
          title: '创建任务',
          hideInMenu: true,
          locale: '创建任务',
        },
        beforeEnter: authorizationBeforeEnter,
      },
      {
        path: '/versionUpgrade/taskDetail/:taskId',
        name: 'TaskDetail',
        component: () => import('@/pages/versionUpgrade/modules/executePage.vue'),
        meta: {
          title: '任务详情',
          hideInMenu: true,
          locale: '任务详情',
        },
        beforeEnter: authorizationBeforeEnter,
      },
    ],
  },
] as RouteRecordRaw[]
