import { onBeforeUnmount, ref } from 'vue'
import http from '@/utils/http'

/** 人员搜索：输入防抖，并丢弃过期的返回结果 */
export function useUserSearch(onFound?: (keyword: string) => void) {
    const keyword = ref('')
    const results = ref<any[]>([])
    const isSearching = ref(false)
    const isFailed = ref(false)
    let timer: ReturnType<typeof setTimeout>
    let requestId = 0

    const runSearch = async (isPullRefresh: boolean) => {
        clearTimeout(timer)
        const current = ++requestId
        const kw = keyword.value.trim()
        if (!kw) {
            results.value = []
            isFailed.value = false
            isSearching.value = false
            return
        }
        // 下拉刷新有自己的加载提示，保持当前内容不变
        if (!isPullRefresh) {
            isFailed.value = false
            isSearching.value = true
        }
        try {
            const list = ((await http.post('/qw/searchusers', { keyword: kw })) as any) ?? []
            if (current !== requestId) return
            results.value = list
            isFailed.value = false
            if (list.length) onFound?.(kw)
            return true
        } catch {
            if (current !== requestId) return
            // 下拉刷新时关键字没变，失败后保留原来的结果
            if (isPullRefresh && results.value.length) return
            results.value = []
            isFailed.value = true
        } finally {
            if (current === requestId) isSearching.value = false
        }
    }
    const search = () => runSearch(false)
    const refresh = () => runSearch(true)

    const onInput = () => {
        clearTimeout(timer)
        if (!keyword.value.trim()) {
            search()
            return
        }
        isSearching.value = true
        timer = setTimeout(search, 300)
    }

    const setKeyword = (value: string) => {
        keyword.value = value
        search()
    }

    onBeforeUnmount(() => clearTimeout(timer))

    return { keyword, results, isSearching, isFailed, onInput, search, refresh, setKeyword }
}
