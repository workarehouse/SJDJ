import dayjs from 'dayjs'
import store from 'store'
import { getCurrentAcct } from '@/utils/currentUser'

/** 登记草稿：按登录账号分开保存在本机，超过 7 天自动作废 */
const KEEP_DAYS = 7

// 取不到账号时不区分账号
const draftKey = () => `event-draft:${getCurrentAcct()}`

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
