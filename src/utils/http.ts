import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import Toast from '@/utils/Toast'
import store from 'store'

declare module 'axios' {
    interface AxiosRequestConfig {
        /** 后台静默请求：失败时不弹提示、不跳转登录 */
        silent?: boolean
    }
}

// 统一登录入口
export const LOGIN_URL = `${import.meta.env.VITE_API_BASE_URL}/qwauth/login`

const instance: AxiosInstance = axios.create({
    baseURL: import.meta.env.MODE === 'development' ? '/_api' : import.meta.env.VITE_API_BASE_URL,
    timeout: 10 * 1000, // 请求超时时间
    headers: { 'Content-Type': 'application/json;charset=UTF-8' },
})

const DEFAULT_ERROR_MSG = '服务异常，请稍后重试'

// 没有拿到后端提示时，按失败原因给出中文说明
function getFallbackMsg(error: any): string {
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return '请求超时，请检查网络后重试'
    if (!error?.response) return '网络连接失败，请检查网络后重试'
    return DEFAULT_ERROR_MSG
}

// 添加请求拦截器
instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = store.get('token')
    if (token) {
        config.headers['X-Access-Token'] = `${token}`
    }
    return config
})

// 添加响应拦截器
instance.interceptors.response.use(
    (response: AxiosResponse) => {
        const { code, msg, message, success } = response.data ?? {}
        const resolvedMsg = msg || message || DEFAULT_ERROR_MSG

        console.log('ce111', code)

        if (code === 200 || code === 0 || success === true) {
            return response?.data?.result
        } else {
            console.log('code', 200)
            if (!response.config.silent) handleErrorCode(code, resolvedMsg)
            return Promise.reject(resolvedMsg)
        }
    },
    (error) => {
        const { status, response, config } = error

        if (!config?.silent) handleErrorCode(response?.data?.code || status, response?.data?.msg || response?.data?.message || getFallbackMsg(error))
        return Promise.reject(response?.data)
    }
)

// 错误处理
function handleErrorCode(code: number, msg: string = DEFAULT_ERROR_MSG) {
    switch (code) {
        case 401:
            console.error('Unauthorized: Please log in.')
            // 登录失效，跳转到统一登录页（仅生产环境）
            if (import.meta.env.MODE !== 'development') {
                window.location.href = LOGIN_URL
            }
            break
        case 500:
            Toast.error(msg)
            break
        default:
            Toast.error(msg)
            break
    }
}

export default instance
