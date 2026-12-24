import dayjs from 'dayjs'
import { ref } from 'vue'
import http from '@/utils/http'

/** 最近一个月登记过的人员 */
export function useRecentPeople() {
    const recentPeople = ref<any[]>([])
    const isLoadingRecent = ref(false)

    const fetchRecentPeople = async () => {
        isLoadingRecent.value = true
        try {
            const bdat = dayjs().subtract(1, 'month').format('YYYY-MM-DD')
            const edat = dayjs().add(1, 'day').format('YYYY-MM-DD')
            recentPeople.value = ((await http.post('/qw/findmyusers', { qryflg: 4, bdat, edat })) as any) ?? []
            return true
        } catch {
            // 失败提示由 http 统一弹出，保留已有数据
            return false
        } finally {
            isLoadingRecent.value = false
        }
    }

    return { recentPeople, isLoadingRecent, fetchRecentPeople }
}
