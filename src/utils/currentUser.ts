import store from 'store'

/** 当前登录账号：从 token（JWT）中解析，取不到时返回空字符串 */
export function getCurrentAcct(): string {
    try {
        const payload = String(store.get('token') || '').split('.')[1]
        return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).username || ''
    } catch {
        return ''
    }
}

// 可以手动同步 BPM 的账号；这里只控制按钮是否显示，接口权限由后端校验
const BPM_SYNC_ACCTS = ['xuyuan', 'chenqiquan', 'panxianying', 'yangchuncong']

export const canSyncBpm = () => BPM_SYNC_ACCTS.includes(getCurrentAcct().toLowerCase())
