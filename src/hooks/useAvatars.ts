import { reactive } from 'vue'
import http from '@/utils/http'
import { assigneeAcct, assigneeAvatar, type EventRecord } from '@/utils/eventRecord'

/** 事项列表接口只返回人员账号、不带头像，这里按账号补查；各列表共用缓存，空字符串表示已查过但没有头像 */
const avatars = reactive(new Map<string, string>())
const pending = new Set<string>()
let registeredLoad: Promise<void> | null = null

const save = (users: any) => {
    if (!Array.isArray(users)) return
    users.forEach(user => user?.acct && avatars.set(user.acct, user.avatar || ''))
}

// 当前用户登记过的全部人员，一次请求即可覆盖列表里的大多数人；失败后下次重试
const loadRegistered = () =>
    (registeredLoad ??= http
        .post('/qw/findmyusers', { qryflg: 4, bdat: '', edat: '' }, { silent: true })
        .then(save)
        .catch(() => {
            registeredLoad = null
        }))

const loadOne = async (acct: string) => {
    try {
        const users: any = await http.post('/qw/searchusers', { keyword: acct }, { silent: true })
        // 搜索是模糊匹配，只取账号完全一致的人
        save([{ acct, avatar: users?.find((user: any) => user.acct === acct)?.avatar }])
    } catch {
        // 头像不影响使用，失败时显示默认头像，下次加载列表再查
    }
}

export function useAvatars() {
    const loadAvatars = async (records: EventRecord[]) => {
        const accts = [...new Set(records.filter(item => !assigneeAvatar(item)).map(assigneeAcct))]
            .filter(acct => acct && !avatars.has(acct) && !pending.has(acct))
        if (!accts.length) return
        accts.forEach(acct => pending.add(acct))
        await loadRegistered()
        await Promise.all(accts.filter(acct => !avatars.has(acct)).map(loadOne))
        accts.forEach(acct => pending.delete(acct))
    }

    const getAvatar = (item: EventRecord) => assigneeAvatar(item) || avatars.get(assigneeAcct(item)) || ''

    return { loadAvatars, getAvatar }
}
