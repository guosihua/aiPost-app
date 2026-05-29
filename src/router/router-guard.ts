import { AxiosError } from 'axios'
import { getLanguageApi } from '~@/api/common/user'
import { setRouteEmitter } from '~@/utils/route-listener'
import { useMetaTitle } from '~/composables/meta-title'
import router from '~/router'

const loginPath = '/login'
const homePath = '/home/index'
const allowList = [loginPath, homePath, '/error', '/401', '/404', '/403']

router.beforeEach(async (to, _, next) => {
  setRouteEmitter(to)
  // 获取
  // const userStore = useUserStore()
  // const token = useAuthorization()
  // const { setLocale } = useI18nLocale()
  // if (!token.value) {
  //   // 获取语言
  //   // const resLanguage = await getLanguageApi()
  //   // const intlMap = {
  //   //   'zh_CN': 'zh-CN',
  //   //   'en_US': 'en-US',
  //   // }
  //   // const locale = intlMap[resLanguage?.data]
  //   // if (locale) {
  //   //   setLocale(locale)
  //   // }

  //   //  如果token不存在就跳转到登录页面
  //   if (!allowList.includes(to.path) && !to.path.startsWith('/redirect')) {
  //     next({
  //       path: homePath,
  //       query: {
  //         redirect: encodeURIComponent(to.fullPath),
  //       },
  //     })
  //     return
  //   }
  // }
  // else {
  //   if (!userStore.userInfo && (!allowList.includes(to.path) || to.path === homePath) && !to.path.startsWith('/redirect')) {
  //     try {
  //       // 获取用户信息
  //       await userStore.getUserInfo()
  //       // 获取路由菜单的信息
  //       const currentRoute = await userStore.generateDynamicRoutes()
  //       router.addRoute(currentRoute)
  //       next({
  //         ...to,
  //         replace: true,
  //       })
  //       return
  //     }
  //     catch (e) {
  //       if (e instanceof AxiosError && e?.response?.status === 401) {
  //         // 跳转到error页面
  //         next({
  //           path: '/401',
  //         })
  //       }
  //     }
  //   }
  //   else {
  //     // 如果当前是登录页面就跳转到首页
  //     if (to.path === loginPath) {
  //       next({
  //         path: '/',
  //       })
  //       return
  //     }
  //   }
  // }
  next()
})

router.afterEach((to) => {
  useMetaTitle(to)
  useLoadingCheck()
  useScrollToTop()
})
