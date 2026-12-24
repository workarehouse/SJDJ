import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style/main.css'
import 'vant/es/popup/style'
import 'vant/es/calendar/style'
import 'vant/es/pull-refresh/style'
import App from './App.vue'
import router from './router'
import { Calendar, Popup, PullRefresh } from 'vant'
import { DataLoaderPlugin } from 'unplugin-vue-router/data-loaders'
import useDirective from '@/utils/useDirective'

const app = createApp(App)
app.use(createPinia())

app.use(DataLoaderPlugin, { router })
app.use(router)

// 只注册用到的 Vant 组件；PrimeVue / Element Plus 页面未使用，需要时再从 src/boot 引入
app.use(Popup)
app.use(Calendar)
app.use(PullRefresh)

// 自定义指令
app.use(useDirective)

app.mount('#app')

// 屏幕调试
if (import.meta.env.MODE === 'development') {
    document.body.classList.add('debug-screens')
}
