<template>
    <section class="min-h-screen bg-page pb-10">
        <TopNav active="query" desktop-only @change="tab => router.push({ path: '/', query: { tab } })" />

        <div class="mx-auto w-full max-w-md md:max-w-[1216px] md:px-4">
            <button type="button" class="ml-2 mt-1 flex h-11 items-center gap-0.5 px-2 text-base text-primary-text md:mt-3 md:text-[15px]" @click="goBack">
                <ChevronLeft class="h-5 w-5" aria-hidden="true" />
                人员
            </button>

            <!-- 人员信息 -->
            <div class="flex items-center gap-3.5 px-4 pb-3 pt-1">
                <img v-if="personAvatar && !avatarLoadError" :src="personAvatar" alt=""
                    class="h-[60px] w-[60px] shrink-0 rounded-full object-cover" @error="avatarLoadError = true" />
                <span v-else class="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-primary-tint text-2xl font-semibold text-primary-strong"
                    aria-hidden="true">{{ personInitial }}</span>
                <div class="min-w-0 flex-1">
                    <h1 class="page-title truncate">{{ personName }}</h1>
                    <p class="truncate text-sm leading-5 text-ink-secondary">{{ personPost || '暂无职位信息' }}</p>
                </div>
            </div>
        </div>

        <!-- 筛选栏：吸顶 -->
        <div class="sticky top-0 z-20 bg-page/95 backdrop-blur-xl md:static md:bg-transparent md:backdrop-blur-none">
            <div class="mx-auto w-full max-w-md px-4 pb-1 md:max-w-[1216px] md:px-8 md:pb-3">
                <div class="flex h-12 items-center">
                    <TypeChips v-model="activeType" :records="personRecords" />
                    <button type="button" aria-label="日期筛选" :aria-pressed="hasDateFilter" class="ml-auto" :class="iconClass(hasDateFilter)"
                        @click="showDatePicker = true">
                        <CalendarDays class="h-[22px] w-[22px]" :stroke-width="1.8" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="关键字搜索" :aria-expanded="showSearch" class="-mr-2.5 md:mr-0" :class="iconClass(showSearch)" @click="toggleSearch">
                        <Search class="h-[22px] w-[22px]" :stroke-width="1.8" aria-hidden="true" />
                    </button>
                </div>

                <!-- 可折叠搜索框 -->
                <Transition enter-active-class="transition duration-200 ease-standard" enter-from-class="-translate-y-1 opacity-0"
                    leave-active-class="transition duration-100 ease-in" leave-to-class="-translate-y-1 opacity-0">
                    <SearchField v-if="showSearch" ref="searchFieldRef" v-model="keyword" placeholder="搜索事项内容" class="mb-1 mt-0.5 md:max-w-[480px]"
                        @input="onKeywordInput" @search="fetchRecords" @clear="clearKeyword" />
                </Transition>

                <!-- 已选日期范围：点一下清除 -->
                <Transition enter-active-class="transition duration-200 ease-standard" enter-from-class="-translate-y-1 opacity-0"
                    leave-active-class="transition duration-100 ease-in" leave-to-class="-translate-y-1 opacity-0">
                    <button v-if="hasDateFilter" type="button" :aria-label="`清除日期筛选 ${dateRange}`" class="flex h-11 items-center" @click="clearDateFilter">
                        <span class="flex h-8 items-center gap-1.5 rounded-full bg-primary-tint pl-3 pr-2.5 text-sm font-semibold tabular-nums text-primary-strong">
                            {{ dateRange }}
                            <X class="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                    </button>
                </Transition>
            </div>
        </div>

        <!-- 记录列表 -->
        <div class="mx-auto w-full max-w-md px-4 pt-1.5 md:max-w-[1216px] md:px-8 md:pt-0">
            <EventCardList :records="filteredPersonRecords" :loading="isLoading" :failed="isFailed" :filtered="isFiltered" detailed :owner="personName"
                @refresh="fetchRecords" @retry="fetchRecords" @reset="resetFilters" />
        </div>

        <van-calendar ref="calendarRef" v-model:show="showDatePicker" type="range" :show-confirm="false" color="#1F6FE0"
            :min-date="MIN_DATE" :max-date="maxDate" :default-date="calendarRange" allow-same-day teleport="body"
            :position="isDesktop ? 'center' : 'bottom'" :class="isDesktop ? 'desktop-calendar' : ''" @open="onCalendarOpen" @confirm="onDateConfirm" />
    </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import EventCardList from '@/components/EventCardList.vue'
import SearchField from '@/components/SearchField.vue'
import TopNav from '@/components/TopNav.vue'
import TypeChips from '@/components/TypeChips.vue'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { isMemo, isSupervise } from '@/utils/eventRecord'
import { CalendarDays, ChevronLeft, Search, X } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const isDesktop = useIsDesktop()

// 从人员列表进来时原路返回；直接打开本页时没有上一页，跳到人员列表
const goBack = () => {
    if (window.history.state?.back) router.back()
    else router.replace({ path: '/', query: { tab: 'query', qmode: 'person' } })
}

const iconClass = active => [
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 active:bg-black/[0.05]',
    active ? 'text-primary-text' : 'text-ink-secondary hover:text-ink',
]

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
const searchFieldRef = ref(null)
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
            keyword: keyword.value.trim(),
            searchflg: '4',
        })
        if (current !== requestId) return
        personRecords.value = result ?? []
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
        searchFieldRef.value?.focus()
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

// 日历打开时：标出当前筛选范围，没有筛选则不预选；日期对象保持不变，避免页面刷新时重置日历
const MIN_DATE = new Date(2000, 0, 1)
const maxDate = new Date()
const calendarRange = computed(() => (hasDateFilter.value ? selectedDateRange.value.map(date => dayjs(date).toDate()) : null))
const calendarRef = ref(null)
const onCalendarOpen = () => {
    // 清掉上次选了一半的日期；没有筛选时从本月开始看，否则会停在最早的月份
    calendarRef.value?.reset()
    if (!hasDateFilter.value) calendarRef.value?.scrollToDate(maxDate)
}

const hasDateFilter = computed(() => selectedDateRange.value.length === 2)

const dateRange = computed(() => {
    if (!hasDateFilter.value) return ''
    // 同年只显示月日，跨年时展示年份
    const start = dayjs(selectedDateRange.value[0])
    const end = dayjs(selectedDateRange.value[1])
    const sameYear = start.year() === end.year()
    if (start.isSame(end, 'day')) return start.format(start.year() === dayjs().year() ? 'M/D' : 'YY/M/D')
    if (sameYear) {
        return `${start.format('M/D')}~${end.format('M/D')}`
    }
    return `${start.format('YY/M/D')}~${end.format('YY/M/D')}`
})

const filteredPersonRecords = computed(() => {
    if (activeType.value === 'all') return personRecords.value
    return personRecords.value.filter(activeType.value === '1' ? isSupervise : isMemo)
})

const isFiltered = computed(() => Boolean(keyword.value.trim() || hasDateFilter.value || activeType.value !== 'all'))
const resetFilters = () => {
    keyword.value = ''
    showSearch.value = false
    selectedDateRange.value = []
    activeType.value = 'all'
    fetchRecords()
}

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

<route lang="yaml">
meta:
    title: 人员记录
    layout: Default
</route>
