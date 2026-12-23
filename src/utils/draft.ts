import dayjs from 'dayjs'
import store from 'store'

/** 登记草稿：按登录账号分开保存在本机，超过 7 天自动作废 */
const KEEP_DAYS = 7

function draftKey(): string {
    let user = ''
    try {
        const payload = String(store.get('token') || '').split('.')[1]
        user = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).username || ''
    } catch {
        // token 不是 JWT 时不区分账号
    }
    return `event-draft:${user}`
}

export function loadDraft(): any | null {
    const draft = store.get(draftKey())
    if (!draft) return null
    if (dayjs().diff(dayjs(draft.savedAt), 'day') >= KEEP_DAYS) {
        clearDraft()
        return null
    }
    return draft
}

export const saveDraft = (data: object) => store.set(draftKey(), { ...data, savedAt: Date.now() })

export const clearDraft = () => store.remove(draftKey())
