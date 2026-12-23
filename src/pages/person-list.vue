<template>
    <section class="min-h-screen bg-page pb-10">
        <TopNav active="query" desktop-only @change="tab => router.push({ path: '/', query: { tab } })" />

        <div class="mx-auto hidden w-full max-w-[1216px] px-8 pt-3 md:block">
            <button type="button" class="-ml-2 flex h-11 items-center px-2 text-[15px] font-medium text-primary-text"
                @click="router.push({ path: '/', query: { tab: 'query', qmode: 'person' } })">
                <ChevronLeft class="h-4 w-4" aria-hidden="true" />
                返回人员列表
            </button>
        </div>

        <!-- 顶部介绍栏 -->
        <div class="bg-white px-4 pb-[18px] pt-5 md:bg-transparent md:px-8 md:pb-0 md:pt-1">
            <div class="mx-auto flex w-full max-w-md items-center gap-3.5 md:max-w-[1152px]">
                <!-- 头像 -->
                <div class="shrink-0">
                    <img v-if="personAvatar && !avatarLoadError" :src="personAvatar" :alt="personName"
                        class="h-14 w-14 rounded-card object-cover ring-1 ring-black/5" @error="avatarLoadError = true" />
                    <div v-else class="flex h-14 w-14 items-center justify-center rounded-card bg-primary-soft">
                        <span class="text-[22px] font-bold text-primary-text">{{ personInitial }}</span>
                    </div>
                </div>
                <!-- 名字 + 职位 -->
                <div class="min-w-0 flex-1">
                    <h2 class="truncate text-xl font-bold leading-7 text-ink">{{ personName }}</h2>
                    <p v-if="personPost" class="mt-0.5 truncate text-sm text-ink-muted">{{ personPost }}</p>
                    <p v-else class="mt-0.5 text-sm text-ink-muted/70">暂无职位信息</p>
                </div>
            </div>
        </div>

        <!-- 筛选栏 -->
        <div class="sticky top-0 z-20 bg-page/95 backdrop-blur-xl md:static md:bg-transparent md:backdrop-blur-none">
            <div class="mx-auto flex w-full max-w-md items-center gap-2 px-4 py-3 md:max-w-[1216px] md:px-8 md:py-4">
                <!-- 类型切换 -->
                <div role="tablist" aria-label="记录类型"
                    class="relative grid min-w-0 flex-1 grid-cols-3 rounded-lg bg-[#E8E9EB] p-[3px] md:max-w-[340px]">
                    <span
                        class="pointer-events-none absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-md bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-transform duration-200 ease-out"
                        :style="{ transform: `translateX(${activeTypeIndex * 100}%)` }"></span>
                    <button v-for="tab in typeTabs" :key="tab.value" type="button" role="tab"
                        :aria-selected="activeType === tab.value"
                        class="relative z-10 h-10 whitespace-nowrap rounded-md text-[13px] transition-colors duration-150"
                        :class="activeType === tab.value ? 'font-semibold text-ink' : 'font-medium text-ink-secondary'"
                        @click="activeType = tab.value">
                        {{ tab.label }} {{ tab.count }}
                    </button>
                </div>
                <!-- 关键字搜索 -->
                <button type="button" aria-label="关键字搜索" @click="toggleSearch"
                    class="flex h-[46px] w-11 shrink-0 items-center justify-center rounded-lg transition-colors"
                    :class="showSearch || keyword ? 'bg-primary-soft text-primary-text' : 'bg-white text-ink-secondary shadow-card'">
                    <Search class="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                <!-- 日期筛选：清除按钮内嵌 -->
                <div class="flex h-[46px] shrink-0 items-center rounded-lg transition-colors"
                    :class="hasDateFilter ? 'bg-primary-soft text-primary-text' : 'bg-white text-ink-secondary shadow-card'">
                    <button type="button" class="flex h-full items-center gap-1 pl-2.5 pr-2 text-[13px] font-medium"
                        @click="showDatePicker = true">
                        <CalendarDays class="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span class="whitespace-nowrap">{{ hasDateFilter ? dateRange : '日期筛选' }}</span>
                    </button>
                    <button v-if="hasDateFilter" type="button" aria-label="清除日期筛选" @click.stop="clearDateFilter"
                        class="flex h-full items-center border-l border-primary-text/20 px-3 transition-colors active:bg-primary-text/10">
                        <X class="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <!-- 可折叠搜索框 -->
            <Transition enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0"
                leave-active-class="transition-all duration-150 ease-in" leave-from-class="opacity-100 translate-y-0"
                leave-to-class="opacity-0 -translate-y-1">
                <div v-if="showSearch" class="mx-auto w-full max-w-md px-4 pb-3 md:max-w-[1216px] md:px-8">
                    <div class="relative flex items-center md:max-w-[480px]">
                        <Search class="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
                        <input ref="searchInputRef" v-model="keyword" type="text" placeholder="关键字搜索…"
                            class="h-11 w-full rounded-lg border-0 bg-white py-2 pl-9 pr-11 text-base text-ink shadow-card placeholder:text-[#9A9CA3] transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/20"
                            @input="onKeywordInput" />
                        <button v-if="keyword" type="button" aria-label="清空关键字" @click="clearKeyword"
                            class="absolute right-0 flex h-11 w-11 items-center justify-center text-ink-muted">
                            <CircleX class="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </Transition>
        </div>

        <!-- 记录列表 -->
        <div class="mx-auto w-full max-w-md px-4 pt-1 md:max-w-[1216px] md:px-8 md:pt-0">
            <EventCardList :records="filteredPersonRecords" :loading="isLoading" :failed="isFailed" :filtered="isFiltered" detailed
                @refresh="fetchRecords" @retry="fetchRecords" @reset="resetFilters" />
        </div>

        <van-calendar v-model:show="showDatePicker" type="range" :show-confirm="false" color="#1F6FE0"
            :min-date="new Date(2000, 0, 1)" :max-date="new Date()" teleport="body"
            :position="isDesktop ? 'center' : 'bottom'" :class="isDesktop ? 'desktop-calendar' : ''" @confirm="onDateConfirm" />
    </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import EventCardList from '@/components/EventCardList.vue'
import TopNav from '@/components/TopNav.vue'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { isMemo, isSupervise, sortByDue } from '@/utils/eventRecord'
import { CalendarDays, ChevronLeft, CircleX, Search, X } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const isDesktop = useIsDesktop()

const personName = computed(() => {
    const name = route.query.name
    return typeof name === 'string' && name ? name : '查询人员'
})

const personPost = computed(() => {
    const post = route.query.post
    return typeof post === 'string' && post ? post : ''
})

const personAvatar = computed(() => {
    const avatar = route.query.avatar
    return typeof avatar === 'string' && avatar ? avatar : ''
})

// 头像加载失败时回退到首字母
const avatarLoadError = ref(false)

const personInitial = computed(() => personName.value.charAt(0))

const showDatePicker = ref(false)
const showSearch = ref(false)
const searchInputRef = ref(null)
const selectedDateRange = ref([])
const activeType = ref('all')
const personRecords = ref([])
const keyword = ref('')
const isLoading = ref(false)
const isFailed = ref(false)
let searchTimer = null
let requestId = 0

const fetchRecords = async () => {
    clearTimeout(searchTimer)
    const current = ++requestId
    const [bdat, edat] = selectedDateRange.value.length === 2
        ? [
            selectedDateRange.value[0] + ' 00:00:00',
            selectedDateRange.value[1] + ' 23:59:59',
        ]
        : ['', '']
    isLoading.value = true
    try {
        const result = await http.post('/qw/searchevents', {
            acct: route.query.acct ?? '',
            bdat,
            edat,
            keyword: keyword.value,
            searchflg: '4',
        })
        if (current !== requestId) return
        personRecords.value = sortByDue(result ?? [])
        isFailed.value = false
    } catch {
        if (current !== requestId) return
        personRecords.value = []
        isFailed.value = true
    } finally {
        if (current === requestId) isLoading.value = false
    }
}

const onKeywordInput = () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
        fetchRecords()
    }, 400)
}

const toggleSearch = async () => {
    showSearch.value = !showSearch.value
    if (showSearch.value) {
        await nextTick()
        searchInputRef.value?.focus()
    } else {
        // 关闭时清空关键字并重新请求
        if (keyword.value) {
            keyword.value = ''
            fetchRecords()
        }
    }
}

const clearKeyword = () => {
    keyword.value = ''
    fetchRecords()
}

const hasDateFilter = computed(() => selectedDateRange.value.length === 2)

const dateRange = computed(() => {
    if (!hasDateFilter.value) return ''
    // 同年只显示月日，跨年时展示年份
    const start = dayjs(selectedDateRange.value[0])
    const end = dayjs(selectedDateRange.value[1])
    const sameYear = start.year() === end.year()
    if (sameYear) {
        return `${start.format('M/D')}~${end.format('M/D')}`
    }
    return `${start.format('YY/M/D')}~${end.format('YY/M/D')}`
})

const filteredPersonRecords = computed(() => {
    if (activeType.value === 'all') return personRecords.value
    return personRecords.value.filter(activeType.value === '1' ? isSupervise : isMemo)
})

const isFiltered = computed(() => Boolean(keyword.value || hasDateFilter.value || activeType.value !== 'all'))
const resetFilters = () => {
    keyword.value = ''
    showSearch.value = false
    selectedDateRange.value = []
    activeType.value = 'all'
    fetchRecords()
}

const activeTypeIndex = computed(() => {
    if (activeType.value === 'all') return 0
    if (activeType.value === '1') return 1
    return 2
})

// 类型切换项（文字与数量）
const typeTabs = computed(() => [
    { value: 'all', label: '全部', count: recordCount.value },
    { value: '1', label: '督办', count: superviseCount.value },
    { value: '2', label: '备忘录', count: noteCount.value },
])

const recordCount = computed(() => personRecords.value.length)
const superviseCount = computed(() => personRecords.value.filter(isSupervise).length)
const noteCount = computed(() => personRecords.value.filter(isMemo).length)

const onDateConfirm = (value) => {
    if (!Array.isArray(value) || value.length !== 2) return
    selectedDateRange.value = value.map(date => dayjs(date).format('YYYY-MM-DD'))
    showDatePicker.value = false
    fetchRecords()
}

const clearDateFilter = () => {
    selectedDateRange.value = []
    fetchRecords()
}

onMounted(fetchRecords)
onBeforeUnmount(() => clearTimeout(searchTimer))
</script>

<style scoped></style>

<route lang="yaml">
meta:
    title: 人员记录
    layout: Default
</route>
