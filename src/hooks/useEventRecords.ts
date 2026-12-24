import { onBeforeUnmount, ref } from 'vue'
import http from '@/utils/http'
import { useLaunchPolling } from '@/hooks/useLaunching'
import type { EventRecord } from '@/utils/eventRecord'

/** 事项列表取数：查询页与人员记录页共用。getParams 返回当前的筛选条件 */
export function useEventRecords(getParams: () => Record<string, string>) {
    const records = ref<EventRecord[]>([])
    const isLoading = ref(false)
    const isFailed = ref(false)
    let searchTimer: ReturnType<typeof setTimeout>
    let requestId = 0

    const request = async (silent = false) => ((await http.post('/qw/searchevents', getParams(), { silent })) as any) ?? []

    const loadRecords = async (isPullRefresh: boolean) => {
        clearTimeout(searchTimer)
        const current = ++requestId
        // 下拉刷新有自己的加载提示，列表不再变淡
        if (!isPullRefresh) isLoading.value = true
        try {
            const result = await request()
            if (current !== requestId) return
            records.value = result
            isFailed.value = false
            return true
        } catch {
            if (current !== requestId) return
            // 下拉刷新时筛选条件没变，失败后保留原来的列表；其他情况不保留与当前条件不符的旧数据
            if (isPullRefresh && records.value.length) return
            records.value = []
            isFailed.value = true
        } finally {
            if (current === requestId) isLoading.value = false
        }
    }
    const fetchRecords = () => loadRecords(false)
    const refresh = () => loadRecords(true)

    // 输入关键字时防抖
    const fetchLater = () => {
        clearTimeout(searchTimer)
        searchTimer = setTimeout(fetchRecords, 400)
    }

    // 后台静默更新：不显示加载、不提示失败，期间用户有新的查询则丢弃结果
    const updateSilently = async () => {
        const current = requestId
        try {
            const result = await request(true)
            if (current === requestId) records.value = result
        } catch {
            // 下次定时更新时重试
        }
    }
    useLaunchPolling(records, updateSilently)

    onBeforeUnmount(() => clearTimeout(searchTimer))

    return { records, isLoading, isFailed, fetchRecords, fetchLater, refresh }
}
