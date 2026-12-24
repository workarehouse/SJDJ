import dayjs from 'dayjs'
import { onActivated, onBeforeUnmount, onDeactivated, ref, watch, type Ref } from 'vue'
import { isSupervise, type EventRecord } from '@/utils/eventRecord'

/**
 * 任务单发起后，流程系统要十几秒才同步状态，期间后端仍返回「待发起」。
 * 这里记下本机刚登记、刚发起的督办，同步完成前按「发起中」处理，避免重复发起。
 */
const POLL_INTERVAL = 3000
// 超过这个时间仍是「待发起」，视为没有自动发起，恢复发起按钮
const MAX_WAIT = 60 * 1000

interface LaunchMark {
    id?: string
    eventmsg?: string
    findat?: string
}
const marks = ref<LaunchMark[]>([])

// 登记接口不返回记录 id，按内容和日期匹配；忽略空白，避免后端处理空格、换行后对不上
const normalize = (text?: string) => String(text ?? '').replace(/\s+/g, '')
const isMatch = (mark: LaunchMark, item: EventRecord) =>
    mark.id
        ? mark.id === item.id
        : normalize(mark.eventmsg) === normalize(item.eventmsg) && dayjs(mark.findat).isSame(item.findat, 'day')

/** 刚登记的督办传内容和日期，手动发起的传 id */
export function markLaunching(mark: LaunchMark) {
    marks.value.push(mark)
    const saved = marks.value[marks.value.length - 1]
    setTimeout(() => {
        marks.value = marks.value.filter(item => item !== saved)
    }, MAX_WAIT)
}

export const isLaunching = (item: EventRecord) =>
    isSupervise(item) && item.state === 'C' && marks.value.some(mark => isMatch(mark, item))

/** 列表里有「发起中」的督办时，定时静默更新，直到状态同步完成 */
export function useLaunchPolling(records: Ref<EventRecord[]>, update: () => Promise<unknown>) {
    let timer: ReturnType<typeof setTimeout>
    const isActive = ref(true)

    const schedule = () => {
        clearTimeout(timer)
        timer = setTimeout(async () => {
            if (document.visibilityState === 'visible') await update()
            if (shouldPoll()) schedule()
        }, POLL_INTERVAL)
    }
    const shouldPoll = () => isActive.value && records.value.some(isLaunching)

    watch(shouldPoll, (value) => {
        if (value) schedule()
        else clearTimeout(timer)
    })

    const stop = () => {
        isActive.value = false
        clearTimeout(timer)
    }
    onActivated(() => {
        isActive.value = true
    })
    onDeactivated(stop)
    onBeforeUnmount(stop)
}
