import dayjs from 'dayjs'

/** 事项记录：查询列表与人员记录页共用的取值、格式化和排序规则 */
export type EventRecord = Record<string, any>

// 流程类型：1 督办流程（工作任务单） 2 工作方案流程 3 完成情况流程
export const PROC_TASK = '1'
export const PROC_PLAN = '2'
export const PROC_FINISH = '3'

// 流程状态：未列出的状态码原样显示，后端补充状态码后在此登记即可
const STATE_TEXT: Record<string, string> = { C: '待发起', B: '进行中', X: '作废', F: '失败' }

export const getStateText = (state?: string) => (state ? (STATE_TEXT[state] ?? state) : '')

export const isSupervise = (item: EventRecord) => String(item.logsty) === '1'
export const isMemo = (item: EventRecord) => String(item.logsty) === '2'
export const isVoid = (item: EventRecord) => isSupervise(item) && item.state === 'X'

// 完成报告已有结论（不是未发起、待发起、进行中、作废、失败）才算办结
const isFinished = (item: EventRecord) => Boolean(item.finstate) && !STATE_TEXT[item.finstate]

/** 被督办 / 被记录人员（字段以后端返回为准） */
export function assigneeText(item: EventRecord): string {
    if (item.revusrnam) return item.revusrnam
    if (item.usrnam) return item.usrnam
    if (Array.isArray(item.revusr)) return item.revusr.map((u: any) => u?.usrnam).filter(Boolean).join('、')
    return ''
}

/** 被督办 / 被记录人员账号，多人时取第一个 */
export function assigneeAcct(item: EventRecord): string {
    if (Array.isArray(item.revusr)) return item.revusr[0]?.acct || ''
    return String(item.revusr ?? '').split(',')[0].trim()
}

export function assigneeAvatar(item: EventRecord): string {
    if (Array.isArray(item.revusr)) return item.revusr[0]?.avatar || ''
    return item.avatar || ''
}

/** 距截止日期天数；备忘录、已作废、已办结的不计算 */
export function daysToDue(item: EventRecord): number | null {
    if (!isSupervise(item) || isVoid(item) || isFinished(item) || !item.findat) return null
    const due = dayjs(item.findat)
    if (!due.isValid()) return null
    return due.startOf('day').diff(dayjs().startOf('day'), 'day')
}

/** 日期：同年省略年份 */
export function formatDay(value?: string): string {
    if (!value) return ''
    const date = dayjs(value)
    if (!date.isValid()) return String(value)
    return date.format(date.year() === dayjs().year() ? 'M月D日' : 'YYYY年M月D日')
}

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
export const formatDayWithWeek = (value?: string) =>
    value ? `${formatDay(value)} ${WEEK_NAMES[dayjs(value).day()]}` : ''

/** 逾期的在最前，其余按截止日期；没有期限的（备忘录、已办结等）保持后端顺序排在后面 */
export function sortByDue(records: EventRecord[]): EventRecord[] {
    return records
        .map(item => ({ item, days: daysToDue(item) ?? Infinity }))
        .sort((a, b) => (a.days === b.days ? 0 : a.days - b.days))
        .map(({ item }) => item)
}
