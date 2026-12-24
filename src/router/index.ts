import { createRouter, createWebHistory } from 'vue-router'
import { setupLayouts } from 'virtual:generated-layouts'
import { routes, handleHotUpdate } from 'vue-router/auto-routes'
import { startBpmSid, stopBpmSid } from '@/utils/bpmSid'

/**
 * 基于文件的路由 https://uvr.esm.is/
 */
const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: setupLayouts(routes),
    // 滚动行为
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition
        else {
            if (to.hash) return { el: to.hash }
            // 进入另一个页面时从顶部开始看；同页切换参数时位置不变
            if (to.path !== from.path) return { top: 0 }
        }
    },
})

router.beforeEach((to, from, next) => {
    document.title = (to.meta.title as string) || ''
    next()
})

// 进入系统后获取流程 sid 并定时刷新
router.afterEach((to) => {
    if (to.path === '/login') stopBpmSid()
    else startBpmSid()
})

/**
 * 路由热更新
 */
if (import.meta.hot) {
    handleHotUpdate(router)
}

export default router
