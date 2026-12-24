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

    const search = async () => {
        clearTimeout(timer)
        const current = ++requestId
        const kw = keyword.value.trim()
        isFailed.value = false
        if (!kw) {
            results.value = []
            isSearching.value = false
            return
        }
        isSearching.value = true
        try {
            const list = ((await http.post('/qw/searchusers', { keyword: kw })) as any) ?? []
            if (current !== requestId) return
            results.value = list
            if (list.length) onFound?.(kw)
        } catch {
            if (current !== requestId) return
            results.value = []
            isFailed.value = true
        } finally {
            if (current === requestId) isSearching.value = false
        }
    }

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

    return { keyword, results, isSearching, isFailed, onInput, search, setKeyword }
}
