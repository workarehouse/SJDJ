<template>
    <section class="min-h-screen bg-page pb-10">
        <!-- 顶部介绍栏 -->
        <div class="bg-white px-4 pb-[18px] pt-5">
            <div class="mx-auto flex w-full max-w-md items-center gap-3.5">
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
        <div class="sticky top-0 z-20 bg-page/95 backdrop-blur-xl">
            <div class="mx-auto flex w-full max-w-md items-center gap-2 px-4 py-3">
                <!-- 类型切换 -->
                <div role="tablist" aria-label="记录类型"
                    class="relative grid min-w-0 flex-1 grid-cols-3 rounded-lg bg-[#E8E9EB] p-[3px]">
                    <span
                        class="pointer-events-none absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-md bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-transform duration-200 ease-out"
                        :style="{ transform: `translateX(${activeTypeIndex * 100}%)` }"></span>
                    <button v-for="tab in typeTabs" :key="tab.value" type="button" role="tab"
                        :aria-selected="activeType === tab.value"
                        class="relative z-10 h-[34px] whitespace-nowrap rounded-md text-[13px] transition-colors duration-150"
                        :class="activeType === tab.value ? 'font-semibold text-ink' : 'font-medium text-ink-secondary'"
                        @click="activeType = tab.value">
                        {{ tab.label }} {{ tab.count }}
                    </button>
                </div>
                <!-- 关键字搜索 -->
                <button type="button" aria-label="关键字搜索" @click="toggleSearch"
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors"
                    :class="showSearch || keyword ? 'bg-primary-soft text-primary-text' : 'bg-white text-ink-secondary shadow-card'">
                    <Search class="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                <!-- 日期筛选：清除按钮内嵌 -->
                <div class="flex h-10 shrink-0 items-center rounded-lg transition-colors"
                    :class="hasDateFilter ? 'bg-primary-soft text-primary-text' : 'bg-white text-ink-secondary shadow-card'">
                    <button type="button" class="flex h-full items-center gap-1 pl-2.5 pr-2 text-[13px] font-medium"
                        @click="showDatePicker = true">
                        <CalendarDays class="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span class="whitespace-nowrap">{{ hasDateFilter ? dateRange : '日期筛选' }}</span>
                    </button>
                    <button v-if="hasDateFilter" type="button" aria-label="清除日期筛选" @click.stop="clearDateFilter"
                        class="flex h-full items-center border-l border-primary-text/20 px-2 transition-colors active:bg-primary-text/10">
                        <X class="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <!-- 可折叠搜索框 -->
            <Transition enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0"
                leave-active-class="transition-all duration-150 ease-in" leave-from-class="opacity-100 translate-y-0"
                leave-to-class="opacity-0 -translate-y-1">
                <div v-if="showSearch" class="mx-auto w-full max-w-md px-4 pb-3">
                    <div class="relative flex items-center">
                        <Search class="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
                        <input ref="searchInputRef" v-model="keyword" type="text" placeholder="关键字搜索…"
                            class="h-10 w-full rounded-lg border-0 bg-white py-2 pl-9 pr-9 text-sm text-ink shadow-card placeholder:text-[#9A9CA3] transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/20"
                            @input="onKeywordInput" />
                        <button v-if="keyword" type="button" aria-label="清空关键字" @click="clearKeyword"
                            class="absolute right-2 flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors active:bg-black/5">
                            <CircleX class="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </Transition>
        </div>

        <!-- 记录列表 -->
        <div class="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pt-1">
            <TransitionGroup enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="opacity-0 translate-y-1" leave-active-class="hidden">
                <article v-for="item in filteredPersonRecords" :key="item.id"
                    class="overflow-hidden rounded-card bg-white shadow-card transition-colors"
                    :class="item.logsty == 2 ? 'cursor-pointer active:bg-white/70' : ''" @click="onRecordClick(item)">
                    <div class="flex flex-col gap-2.5 px-4 py-3.5">
                        <!-- 类型 + 状态 + 操作 -->
                        <div class="flex min-h-[32px] items-center gap-2">
                            <span class="text-[13px] font-bold"
                                :class="item.logsty === '1' ? 'text-primary-text' : 'text-ink-secondary'">
                                {{ item.logstytxt }}
                            </span>
                            <span v-if="item.logsty === '1' && getStateText(item.state)"
                                class="inline-flex h-[22px] items-center rounded px-2 text-xs font-semibold"
                                :class="stateBadgeClass(item.state)">
                                {{ getStateText(item.state) }}
                            </span>

                            <button v-if="item.logsty == 1 && item.state == 'C'" type="button"
                                :disabled="bpmLoadingId === item.id" @click.stop="onCreteBPM(item)"
                                class="ml-auto flex h-8 items-center gap-1 rounded-md bg-primary px-4 text-sm font-semibold text-white transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-60 disabled:active:scale-100">
                                <LoaderCircle v-if="bpmLoadingId === item.id" class="h-4 w-4 animate-spin" aria-hidden="true" />
                                <span>发起</span>
                            </button>
                            <button v-if="item.logsty == 1 && item.state == 'B'" type="button" @click.stop="onGoBPM(item)"
                                class="ml-auto flex h-8 items-center gap-0.5 rounded-md bg-primary-soft pl-3 pr-2 text-sm font-semibold text-primary-text transition-transform duration-150 active:scale-95">
                                查看流程
                                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        </div>

                        <!-- 内容 -->
                        <p class="whitespace-pre-wrap break-words text-[15px] leading-[23px]"
                            :class="item.logsty === '1' && item.state === 'X' ? 'text-ink-muted line-through' : 'text-ink'">
                            {{ item.eventmsg }}
                        </p>

                        <!-- 督办：工作目标 + 是否提报工作方案 -->
                        <div v-if="item.logsty === '1' && (item.eventobj || item.submitflg)"
                            class="flex flex-col gap-1.5 rounded-md bg-page px-2.5 py-2">
                            <div v-if="item.eventobj" class="flex flex-col gap-0.5">
                                <span class="text-xs font-semibold text-ink-muted">工作目标</span>
                                <span class="whitespace-pre-wrap break-words text-sm leading-5 text-ink">{{ item.eventobj }}</span>
                            </div>
                            <div v-if="item.submitflg" class="flex items-center justify-between gap-2">
                                <span class="text-xs font-semibold text-ink-muted">是否提报工作方案</span>
                                <span class="text-sm font-medium"
                                    :class="item.submitflg === 'Y' ? 'text-primary-text' : 'text-ink-secondary'">
                                    {{ item.submitflg === 'Y' ? '是' : '否' }}
                                </span>
                            </div>
                        </div>

                        <!-- 备忘录：类别 + 具体事项 -->
                        <div v-if="item.logsty !== '1' && item.kpistyitem" class="flex flex-col gap-0.5 rounded-md px-2.5 py-2"
                            :class="kpiBoxClass(item.kpisty).box">
                            <span class="text-xs font-semibold" :class="kpiBoxClass(item.kpisty).label">{{ item.kpistytxt }}</span>
                            <span class="text-sm leading-5 text-ink">{{ item.kpistyitem }}</span>
                        </div>

                        <!-- 日期信息 -->
                        <div class="grid gap-3 border-t border-line pt-2.5"
                            :class="item.logsty === '1' ? 'grid-cols-3' : 'grid-cols-2'">
                            <template v-if="item.logsty === '1'">
                                <div class="min-w-0">
                                    <p class="text-xs text-ink-muted">下达日期</p>
                                    <p class="mt-0.5 text-[13px] leading-[18px] text-ink">{{ formatDateTime(item.credat) }}</p>
                                </div>
                                <div class="min-w-0">
                                    <p class="text-xs text-ink-muted">计划完成日期</p>
                                    <!-- 进行中且已过计划完成日期：标红 -->
                                    <p class="mt-0.5 text-[13px] leading-[18px]"
                                        :class="isOverdue(item) ? 'font-semibold text-error' : 'text-ink'">{{ item.findat }}</p>
                                </div>
                                <div class="min-w-0">
                                    <p class="text-xs text-ink-muted">创建人</p>
                                    <p class="mt-0.5 truncate text-[13px] leading-[18px] text-ink">{{ item.creusrnam }}</p>
                                </div>
                            </template>
                            <template v-else>
                                <div class="min-w-0">
                                    <p class="text-xs text-ink-muted">记录时间</p>
                                    <p class="mt-0.5 text-[13px] leading-[18px] text-ink">{{ formatDateTime(item.credat) }}</p>
                                </div>
                                <div class="min-w-0">
                                    <p class="text-xs text-ink-muted">创建人</p>
                                    <p class="mt-0.5 truncate text-[13px] leading-[18px] text-ink">{{ item.creusrnam }}</p>
                                </div>
                            </template>
                        </div>
                    </div>
                </article>
            </TransitionGroup>

            <!-- 空状态 -->
            <div v-if="filteredPersonRecords.length === 0"
                class="flex flex-col items-center justify-center rounded-card bg-white px-4 py-16 text-center shadow-card">
                <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-page text-ink-muted/60">
                    <ClipboardList class="h-6 w-6" aria-hidden="true" />
                </div>
                <p class="text-sm font-medium text-ink-secondary">暂无备忘录</p>
                <p class="mt-1 text-xs text-ink-muted">当前筛选范围内没有相关数据</p>
            </div>
        </div>

        <van-calendar v-model:show="showDatePicker" type="range" :show-confirm="false" color="#1F6FE0"
            :min-date="new Date(2000, 0, 1)" :max-date="new Date()" @confirm="onDateConfirm"
            @cancel="showDatePicker = false" />

        <!-- 查看流程时的页面级加载遮罩 -->
        <div v-if="isOpeningBpm"
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/15 backdrop-blur-[1px]">
            <div class="flex flex-col items-center gap-3 rounded-card bg-white px-5 py-4 shadow-lg">
                <LoaderCircle class="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
                <p class="text-xs font-medium text-ink-secondary">跳转流程中...</p>
            </div>
        </div>
    </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref } from 'vue'
import dayjs from 'dayjs'
import { useRoute } from 'vue-router'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { CalendarDays, ChevronRight, CircleX, ClipboardList, LoaderCircle, Search, X } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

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

// 状态文本处理
function getStateText(state) {
    switch (state) {
        case 'C':
            return '未发起'
        case 'B':
            return '进行中'
        case 'X':
            return '作废'
        case 'F':
            return '失败'
        default:
            return state || ''
    }
}

// 状态标签配色：未发起=橙，进行中=蓝，作废=灰
function stateBadgeClass(state) {
    switch (state) {
        case 'C':
            return 'bg-warning-soft text-warning'
        case 'B':
            return 'bg-primary-soft text-primary-text'
        case 'F':
            return 'bg-error/10 text-error'
        default:
            return 'bg-[#F2F3F5] text-ink-secondary'
    }
}

// 进行中且已过计划完成日期
function isOverdue(item) {
    return item.state === 'B' && !!item.findat && dayjs(item.findat).isBefore(dayjs(), 'day')
}

// 备忘录类别底色：正向=绿，负向=中性蓝，其余=灰
function kpiBoxClass(kpisty) {
    const value = Number(kpisty)
    if (value === 1) return { box: 'bg-[#F1FAF4]', label: 'text-success' }
    if (value === -1) return { box: 'bg-[#F3F7FE]', label: 'text-primary-text' }
    return { box: 'bg-page', label: 'text-ink-muted' }
}

const showDatePicker = ref(false)
const showSearch = ref(false)
const searchInputRef = ref(null)
const selectedDateRange = ref([])
const activeType = ref('all')
const personRecords = ref([])
const keyword = ref('')
let searchTimer = null
const openingBpmId = ref('')
const isOpeningBpm = computed(() => Boolean(openingBpmId.value))

const fetchRecords = async () => {
    const [bdat, edat] = selectedDateRange.value.length === 2
        ? [
            selectedDateRange.value[0] + ' 00:00:00',
            selectedDateRange.value[1] + ' 23:59:59',
        ]
        : ['', '']
    const result = await http.post('/qw/searchevents', {
        acct: route.query.acct ?? '',
        bdat,
        edat,
        keyword: keyword.value,
    })
    personRecords.value = result ?? []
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
    return personRecords.value.filter(item => item.logsty === activeType.value)
})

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

const formatDateTime = (value) => {
    if (!value) return ''
    const date = dayjs(value)
    if (date.isValid()) {
        return date.format('YYYY-MM-DD HH:mm')
    }
    return String(value).replace(/:(\d{2})(?=\s*$)/, '')
}

const recordCount = computed(() => personRecords.value.length)
const superviseCount = computed(() => personRecords.value.filter(i => i.logsty === '1').length)
const noteCount = computed(() => personRecords.value.filter(i => i.logsty === '2').length)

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

const onGoBPM = async (item) => {
    if (!item?.id || openingBpmId.value) return
    openingBpmId.value = item.id

    try {
        const result = await http.post('/qw/getsuptskprocurl', { id: item.id })

        if (!result.result) {
            Toast.info('未获取到跳转地址')
            return
        }
        // 尝试跳转到流程页面。不要立即清除 loading，等待页面卸载或采用回退超时。
        window.location.href = result.result
    } catch (error) {
        Toast.error('获取跳转地址失败，请稍后重试')
        // 出错时清除遮罩以允许用户继续操作
        openingBpmId.value = ''
    }
}

// 记录点击处理，支持 logsty === -1 跳转编辑
const onRecordClick = (item) => {
    if (item.logsty == 2) {
        // 直接传递完整 item 数据，避免 memo-edit 再次请求
        router.push({ path: '/memo-edit', query: { id: item.id, data: encodeURIComponent(JSON.stringify(item)) } })
    }
}

// 发起流程
const bpmLoadingId = ref('')
const onCreteBPM = (item) => {
    if (!item || !item.id || bpmLoadingId.value === item.id) return
    bpmLoadingId.value = item.id
    http.post('/qw/createsuptskpro', { id: item.id })
        .then(result => {
            fetchRecords() // 刷新列表状态
        })
        .catch(() => {
            Toast.error('发起流程失败，请稍后重试')
        })
        .finally(() => {
            bpmLoadingId.value = ''
        })
}

// 页面挂载时注册必要的事件；卸载时清理监听器
const clearOpeningBpm = () => {
    openingBpmId.value = ''
}

const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
        clearOpeningBpm()
    }
}

onMounted(() => {
    fetchRecords()
    window.addEventListener('beforeunload', clearOpeningBpm)
    window.addEventListener('pagehide', clearOpeningBpm)
    document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
    window.removeEventListener('beforeunload', clearOpeningBpm)
    window.removeEventListener('pagehide', clearOpeningBpm)
    document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<style scoped></style>

<route lang="yaml">
meta:
    title: 
    layout: Default
</route>
