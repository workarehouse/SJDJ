import http from '@/utils/http'

// 流程会话 sid：进入系统后获取并缓存，每 10 分钟刷新一次，查看流程时随接口带上
const REFRESH_INTERVAL = 10 * 60 * 1000

let sid = ''
let fetchedAt = 0
let timer: ReturnType<typeof setInterval> | null = null
let pending: Promise<void> | null = null
let session = 0

const isExpired = () => !sid || Date.now() - fetchedAt >= REFRESH_INTERVAL

// 获取最新 sid；失败时保留原有 sid，不打扰用户，下次使用时会重新获取
function refresh(): Promise<void> {
    if (pending) return pending
    const current = session
    const task: Promise<void> = http
        .post('/qw/getbpmprocsid', {}, { silent: true })
        .then((data: any) => {
            const value = typeof data === 'object' ? (data?.result ?? data?.sid) : data
            if (!value) throw new Error('接口未返回 sid')
            // 期间重新登录过，丢弃上一次登录的结果
            if (current !== session) return
            sid = String(value)
            fetchedAt = Date.now()
        })
        .catch((error: any) => console.warn('获取流程 sid 失败', error))
        .finally(() => {
            if (pending === task) pending = null
        })
    pending = task
    return task
}

// 页面在后台时定时器可能被系统暂停，回到前台后补一次刷新
function onVisibilityChange() {
    if (document.visibilityState === 'visible' && isExpired()) refresh()
}

// 进入系统后调用，重复调用只生效一次
export function startBpmSid() {
    if (timer) return
    refresh()
    timer = setInterval(refresh, REFRESH_INTERVAL)
    document.addEventListener('visibilitychange', onVisibilityChange)
}

// 回到登录页时清空，避免沿用上一次登录的 sid
export function stopBpmSid() {
    if (timer) clearInterval(timer)
    timer = null
    pending = null
    session++
    sid = ''
    fetchedAt = 0
    document.removeEventListener('visibilitychange', onVisibilityChange)
}

// 取缓存的 sid；没有或已过期时先重新获取
export async function getBpmSid(): Promise<string> {
    if (isExpired()) await refresh()
    return sid
}
