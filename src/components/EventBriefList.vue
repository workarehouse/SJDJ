<template>
    <div class="flex flex-col gap-3">
        <div class="flex flex-col gap-1.5 md:flex-row-reverse md:items-center md:justify-between md:gap-4">
            <!-- 查询范围 + 关键字搜索 -->
            <div class="flex h-[46px] items-center rounded-lg bg-white shadow-card focus-within:ring-2 focus-within:ring-primary/20 md:w-[420px]">
                <!-- 显示层自己画文字和箭头，原生 select 透明覆盖在上面只负责弹出选项，避免各端原生箭头叠出两个 -->
                <div class="relative flex h-full shrink-0 items-center gap-1 pl-3.5 pr-2.5">
                    <span class="text-[15px] font-medium text-ink">{{ searchflgLabel }}</span>
                    <ChevronDown class="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    <select v-model="searchflg" aria-label="查询范围" @change="fetchRecords"
                        class="absolute inset-0 h-full w-full cursor-pointer opacity-0">
                        <option v-for="opt in searchflgOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                    </select>
                </div>
                <span class="h-[18px] w-px shrink-0 bg-[#E6E7EA]" aria-hidden="true"></span>
                <Search class="ml-3 h-[18px] w-[18px] shrink-0 text-ink-muted" aria-hidden="true" />
                <input v-model="keyword" type="text" inputmode="search" aria-label="搜索事项内容" placeholder="搜索事项内容" autocomplete="off"
                    class="h-full min-w-0 flex-1 border-0 bg-transparent px-2 py-0 text-base text-ink placeholder:text-ink-muted focus:ring-0"
                    @input="onKeywordInput" @keydown.enter="fetchRecords" />
                <button v-if="keyword" type="button" aria-label="清空关键字" @click="clearKeyword"
                    class="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted">
                    <CircleX class="h-4 w-4" aria-hidden="true" />
                </button>
            </div>

            <!-- 类型筛选：点击区加高到 44px，外观保持胶囊标签 -->
            <div class="-mb-1.5 flex items-center gap-0.5 md:mb-0">
                <button v-for="tab in typeTabs" :key="tab.value" type="button" :aria-pressed="activeType === tab.value"
                    class="group flex h-11 items-center px-0.5" @click="activeType = tab.value">
                    <span class="flex h-7 items-center rounded-full px-3 text-[13px] transition-colors duration-150"
                        :class="activeType === tab.value ? 'bg-primary-soft font-semibold text-primary-text' : 'font-medium text-ink-secondary group-hover:bg-black/[0.04]'">
                        {{ tab.label }}<span class="ml-0.5 tabular-nums">{{ tab.count }}</span>
                    </span>
                </button>
            </div>
        </div>

        <p class="hidden text-[13px] leading-[18px] text-ink-muted md:block">逾期的排在最前，其余按截止日期排列</p>

        <EventCardList :records="filteredRecords" :loading="isLoading" :failed="isFailed" :filtered="isFiltered"
            @refresh="fetchRecords" @retry="fetchRecords" @reset="resetFilters" />
    </div>
</template>

<script setup>
import { computed, onActivated, onBeforeUnmount, onMounted, ref } from 'vue'
import http from '@/utils/http'
import EventCardList from '@/components/EventCardList.vue'
import { isMemo, isSupervise, sortByDue } from '@/utils/eventRecord'
import { ChevronDown, CircleX, Search } from 'lucide-vue-next'

const records = ref([])
const isLoading = ref(false)
const isFailed = ref(false)
const keyword = ref('')
const activeType = ref('all')
let searchTimer = null
let requestId = 0

// 查询范围 searchflg：空=与我相关 1=我下达的 2=我考核的 3=我主责的
const searchflg = ref('')
const searchflgOptions = [
    { value: '', label: '与我相关' },
    { value: '1', label: '我下达' },
    { value: '2', label: '我考核' },
    { value: '3', label: '我主责' },
]
const searchflgLabel = computed(() => searchflgOptions.find(o => o.value === searchflg.value)?.label)

// acct 传空：查询当前用户相关的事项
const fetchRecords = async () => {
    clearTimeout(searchTimer)
    const current = ++requestId
    isLoading.value = true
    try {
        const result = await http.post('/qw/searchevents', {
            acct: '',
            bdat: '',
            edat: '',
            keyword: keyword.value.trim(),
            searchflg: searchflg.value,
        })
        if (current !== requestId) return
        records.value = sortByDue(result ?? [])
        isFailed.value = false
    } catch {
        // 不保留与当前筛选条件不符的旧数据
        if (current !== requestId) return
        records.value = []
        isFailed.value = true
    } finally {
        if (current === requestId) isLoading.value = false
    }
}

const onKeywordInput = () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(fetchRecords, 400)
}

const clearKeyword = () => {
    keyword.value = ''
    fetchRecords()
}

const typeTabs = computed(() => [
    { value: 'all', label: '全部', count: records.value.length },
    { value: '1', label: '督办', count: records.value.filter(isSupervise).length },
    { value: '2', label: '备忘录', count: records.value.filter(isMemo).length },
])

const filteredRecords = computed(() => {
    if (activeType.value === 'all') return records.value
    return records.value.filter(activeType.value === '1' ? isSupervise : isMemo)
})

const isFiltered = computed(() => Boolean(keyword.value.trim() || searchflg.value || activeType.value !== 'all'))
const resetFilters = () => {
    keyword.value = ''
    searchflg.value = ''
    activeType.value = 'all'
    fetchRecords()
}

// 首次挂载时 keep-alive 也可能紧接着触发 activated，用此标记避免重复请求
let justMounted = false
onMounted(() => {
    fetchRecords()
    justMounted = true
    setTimeout(() => {
        justMounted = false
    })
})

// 首页被 keep-alive 缓存：从编辑页等返回时刷新列表
onActivated(() => {
    if (!justMounted) fetchRecords()
})

onBeforeUnmount(() => clearTimeout(searchTimer))
</script>
