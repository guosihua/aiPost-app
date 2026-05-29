import { createRouter, createWebHistory } from 'vue-router'
import staticRoutes from './static-routes'
import { parseQuery, stringifyQuery } from '~@/utils/query'

const router = createRouter({
  routes: [
    ...staticRoutes,
  ],
  history: createWebHistory(import.meta.env.VITE_APP_BASE),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    else if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth',
      }
    }
    else {
      return { top: 0 }
    }
  },
  parseQuery, // 反序列化query参数
  stringifyQuery, // 序列化query参数
})

export default router
