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
                    :class="item.logsty == 2 ? 'cursor-pointer active:bg-[#FAFAFB]' : ''" @click="onRecordClick(item)">
                    <div class="px-4 pb-3 pt-3.5">
                        <!-- 头部标签：类型 · 状态 / 类别 · 是否提报方案 -->
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="inline-flex h-[22px] items-center rounded px-1.5 text-xs font-semibold"
                                :class="item.logsty === '1' ? 'bg-primary-soft text-primary-text' : 'bg-[#F2F3F5] text-ink-secondary'">
                                {{ item.logstytxt }}
                            </span>
                            <template v-if="item.logsty === '1'">
                                <span v-if="getStateText(item.state)"
                                    class="inline-flex h-[22px] items-center gap-1 rounded px-1.5 text-xs font-semibold"
                                    :class="stateBadgeClass(item.state)">
                                    <i class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true"></i>
                                    {{ getStateText(item.state) }}
                                </span>
                                <span v-if="item.submitflg === 'Y'"
                                    class="inline-flex h-[22px] items-center rounded border border-primary-text/25 px-1.5 text-xs font-medium text-primary-text">
                                    提报方案
                                </span>
                                <span v-else-if="item.submitflg === 'N'"
                                    class="inline-flex h-[22px] items-center rounded border border-ink-muted/25 px-1.5 text-xs font-medium text-ink-muted">
                                    无需提报方案
                                </span>
                            </template>
                            <span v-else-if="item.kpistytxt"
                                class="inline-flex h-[22px] items-center rounded px-1.5 text-xs font-semibold"
                                :class="kpiTone(item.kpisty).badge">
                                {{ item.kpistytxt }}
                            </span>
                            <span v-if="item.logsty === '1' && assigneeText(item)"
                                class="ml-auto min-w-0 truncate pl-2 text-[13px] font-medium text-ink-secondary">
                                <span class="font-normal text-ink-muted">主责人：</span>{{ assigneeText(item) }}
                            </span>
                        </div>

                        <!-- 正文 -->
                        <p class="mt-2.5 whitespace-pre-wrap break-words text-[15px] leading-[23px]"
                            :class="[
                                item.logsty === '1' && item.state === 'X' ? 'text-ink-muted line-through' : 'text-ink',
                                item.logsty === '1' ? 'min-h-[46px]' : '',
                            ]">
                            <span v-if="item.logsty === '1'" class="inline-block text-ink-muted">工作内容：</span>{{ item.eventmsg }}
                        </p>

                        <!-- 补充说明：督办=工作目标，备忘录=具体事项（统一左侧竖线样式） -->
                        <div v-if="item.logsty === '1' ? item.eventobj : item.kpistyitem"
                            class="mt-2.5 border-l-2 pl-2.5"
                            :class="item.logsty === '1' ? 'border-primary/40' : kpiTone(item.kpisty).bar">
                            <p class="text-xs text-ink-muted">{{ item.logsty === '1' ? '工作目标' : '具体事项' }}</p>
                            <p class="mt-0.5 whitespace-pre-wrap break-words text-sm leading-[21px] text-ink-secondary">
                                {{ item.logsty === '1' ? item.eventobj : item.kpistyitem }}
                            </p>
                        </div>

                        <!-- 底部：时间信息 + 操作 -->
                        <div class="mt-3 flex items-center gap-3 border-t border-line pt-3">
                            <div class="min-w-0 flex-1">
                                <template v-if="item.logsty === '1'">
                                    <p class="flex items-center gap-1.5 text-[13px] leading-[18px]">
                                        <span class="text-ink-muted">截止</span>
                                        <span class="font-semibold" :class="isOverdue(item) ? 'text-error' : 'text-ink'">
                                            {{ formatDue(item.findat) }}
                                        </span>
                                        <span v-if="dueHint(item)" class="text-xs font-medium" :class="dueHint(item).cls">
                                            {{ dueHint(item).text }}
                                        </span>
                                    </p>
                                    <p class="mt-1 truncate text-xs text-ink-muted">
                                        {{ item.creusrnam }} 下达于 {{ formatShortDateTime(item.credat) }}
                                    </p>
                                </template>
                                <p v-else class="truncate text-xs text-ink-muted">
                                    {{ item.creusrnam }} 记录于 {{ formatShortDateTime(item.credat) }}
                                </p>
                            </div>

                            <button v-if="item.logsty == 1 && item.state == 'C'" type="button"
                                :disabled="bpmLoadingId === item.id" @click.stop="onCreteBPM(item)"
                                class="flex h-8 shrink-0 items-center gap-1 rounded-md bg-primary px-4 text-sm font-semibold text-white transition-[transform,opacity] duration-150 active:scale-95 disabled:opacity-60 disabled:active:scale-100">
                                <LoaderCircle v-if="bpmLoadingId === item.id" class="h-4 w-4 animate-spin" aria-hidden="true" />
                                <span>发起</span>
                            </button>
                            <button v-else-if="item.logsty == 1 && item.state == 'B'" type="button" @click.stop="onGoBPM(item)"
                                class="flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-primary-soft pl-3 pr-2 text-sm font-semibold text-primary-text transition-transform duration-150 active:scale-95">
                                查看流程
                                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span v-else-if="item.logsty == 2" class="flex shrink-0 items-center text-xs text-ink-muted">
                                编辑
                                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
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
                <p class="text-sm font-medium text-ink-secondary">暂无记录</p>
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

// 主责人：与查询列表一致的取值顺序
function assigneeText(item) {
    if (item.revusrnam) return item.revusrnam
    if (item.usrnam) return item.usrnam
    if (Array.isArray(item.revusr)) return item.revusr.map(u => u?.usrnam).filter(Boolean).join('、')
    return ''
}

// 状态文本处理
function getStateText(state) {
    switch (state) {
        case 'C':
            return '待发起'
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

// 距截止日期的天数（仅未发起 / 进行中的督办有意义）
function daysToDue(item) {
    if (item.logsty !== '1' || !['B', 'C'].includes(item.state) || !item.findat) return null
    const due = dayjs(item.findat)
    if (!due.isValid()) return null
    return due.startOf('day').diff(dayjs().startOf('day'), 'day')
}

// 未完成且已过计划完成日期
function isOverdue(item) {
    const days = daysToDue(item)
    return days !== null && days < 0
}

// 截止日期旁的提示：逾期 / 今天到期 / 剩余天数
function dueHint(item) {
    const days = daysToDue(item)
    if (days === null) return null
    if (days < 0) return { text: `已逾期 ${-days} 天`, cls: 'text-error' }
    if (days === 0) return { text: '今天到期', cls: 'text-warning' }
    if (days <= 3) return { text: `剩 ${days} 天`, cls: 'text-warning' }
    return { text: `剩 ${days} 天`, cls: 'text-ink-muted' }
}

// 截止日期：同年省略年份
function formatDue(value) {
    if (!value) return '—'
    const date = dayjs(value)
    if (!date.isValid()) return value
    return date.year() === dayjs().year() ? date.format('M月D日') : date.format('YYYY年M月D日')
}

// 创建时间：同年省略年份
function formatShortDateTime(value) {
    if (!value) return ''
    const date = dayjs(value)
    if (!date.isValid()) return formatDateTime(value)
    return date.year() === dayjs().year() ? date.format('MM-DD HH:mm') : date.format('YYYY-MM-DD HH:mm')
}

// 备忘录类别配色：正向=绿，负向=中性蓝，其余=灰
function kpiTone(kpisty) {
    const value = Number(kpisty)
    if (value === 1) return { badge: 'bg-success-soft text-success', bar: 'border-success/40' }
    if (value === -1) return { badge: 'bg-primary-soft text-primary-text', bar: 'border-primary/40' }
    return { badge: 'bg-[#F2F3F5] text-ink-secondary', bar: 'border-line' }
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
