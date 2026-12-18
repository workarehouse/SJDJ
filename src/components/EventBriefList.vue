<template>
    <div>
        <!-- 搜索范围 + 关键字搜索 -->
        <div class="flex h-11 items-center rounded-lg bg-white shadow-card transition-shadow focus-within:ring-2 focus-within:ring-primary/20">
            <!-- 显示层自己画文字和箭头，原生 select 透明覆盖在上面只负责弹出选项，避免各端原生箭头叠出两个 -->
            <div class="relative flex h-full shrink-0 items-center gap-1 pl-3.5 pr-2.5">
                <span class="text-[14px] font-medium text-ink">{{ searchflgLabel }}</span>
                <ChevronDown class="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <select v-model="searchflg" aria-label="搜索范围" @change="fetchRecords"
                    class="absolute inset-0 h-full w-full cursor-pointer opacity-0">
                    <option v-for="opt in searchflgOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
            </div>
            <span class="h-4 w-px shrink-0 bg-line" aria-hidden="true"></span>
            <div class="relative flex h-full min-w-0 flex-1 items-center">
                <Search class="pointer-events-none absolute left-3 h-[18px] w-[18px] text-ink-muted" aria-hidden="true" />
                <input v-model="keyword" type="text" inputmode="search" placeholder="搜索事项内容" autocomplete="off"
                    class="h-full w-full rounded-r-lg border-0 bg-transparent py-2 pl-9 pr-10 text-[15px] text-ink placeholder:text-[#9A9CA3] focus:outline-none"
                    @input="onKeywordInput" @keydown.enter="fetchRecords" />
                <button v-if="keyword" type="button" aria-label="清空关键字" @click="clearKeyword"
                    class="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors active:bg-black/5">
                    <CircleX class="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        </div>

        <!-- 类型筛选 -->
        <div class="mx-1 mb-2 mt-4 flex items-center gap-1.5">
            <button v-for="tab in typeTabs" :key="tab.value" type="button" :aria-pressed="activeType === tab.value"
                class="h-7 rounded-full px-3 text-[13px] transition-colors duration-150"
                :class="activeType === tab.value ? 'bg-primary-soft font-semibold text-primary-text' : 'font-medium text-ink-secondary active:bg-black/[0.04]'"
                @click="activeType = tab.value">
                {{ tab.label }}<span class="ml-0.5 tabular-nums">{{ tab.count }}</span>
            </button>
        </div>

        <!-- 加载骨架 -->
        <div v-if="isLoading && !records.length" class="overflow-hidden rounded-card bg-white shadow-card">
            <div v-for="i in 4" :key="i" class="space-y-2.5 px-4 py-3.5" :class="i > 1 ? 'border-t border-line' : ''">
                <div class="h-3.5 w-1/4 animate-pulse rounded-full bg-slate-200/80"></div>
                <div class="h-4 w-11/12 animate-pulse rounded-full bg-slate-200/80"></div>
                <div class="h-3 w-1/2 animate-pulse rounded-full bg-slate-100"></div>
            </div>
        </div>

        <!-- 事项简略列表：与人员详情卡片同款，去掉工作目标/具体事项 -->
        <div v-else-if="filteredRecords.length" class="flex flex-col gap-3">
            <!-- 同一事项下达给多人时后端可能返回相同 id，key 拼上序号避免重复 key 导致列表不刷新 -->
            <article v-for="(item, index) in filteredRecords" :key="`${item.id}-${index}`"
                class="overflow-hidden rounded-card bg-white shadow-card transition-colors"
                :class="item.logsty == 2 ? 'cursor-pointer active:bg-[#FAFAFB]' : ''" @click="onRecordClick(item)">
                <div class="px-4 pb-3 pt-3.5">
                    <!-- 头部标签：类型 · 状态 / 类别；右侧为人员 -->
                    <div class="flex items-center gap-1.5">
                        <span class="inline-flex h-[22px] shrink-0 items-center rounded px-1.5 text-xs font-semibold"
                            :class="item.logsty === '1' ? 'bg-primary-soft text-primary-text' : 'bg-[#F2F3F5] text-ink-secondary'">
                            {{ item.logstytxt || (item.logsty === '1' ? '督办' : '备忘录') }}
                        </span>
                        <span v-if="item.logsty === '1' && getStateText(item.state)"
                            class="inline-flex h-[22px] shrink-0 items-center gap-1 rounded px-1.5 text-xs font-semibold"
                            :class="stateBadgeClass(item.state)">
                            <i class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true"></i>
                            {{ getStateText(item.state) }}
                        </span>
                        <template v-if="item.logsty === '1'">
                            <span v-if="item.submitflg === 'Y'"
                                class="inline-flex h-[22px] shrink-0 items-center rounded border border-primary-text/25 px-1.5 text-xs font-medium text-primary-text">
                                提报方案
                            </span>
                            <span v-else-if="item.submitflg === 'N'"
                                class="inline-flex h-[22px] shrink-0 items-center rounded border border-ink-muted/25 px-1.5 text-xs font-medium text-ink-muted">
                                无需提报方案
                            </span>
                        </template>
                        <span v-else-if="item.logsty !== '1' && item.kpistytxt"
                            class="inline-flex h-[22px] shrink-0 items-center rounded px-1.5 text-xs font-semibold"
                            :class="kpiBadgeClass(item.kpisty)">
                            {{ item.kpistytxt }}
                        </span>
                        <span v-if="assigneeText(item)" class="ml-auto min-w-0 truncate pl-2 text-[13px] font-medium text-ink-secondary">
                            <span v-if="item.logsty === '1'" class="font-normal text-ink-muted">主责人：</span>{{ assigneeText(item) }}
                        </span>
                    </div>

                    <!-- 正文：完整显示，督办至少两行高度 -->
                    <p class="mt-2.5 break-words text-[15px] leading-[23px]"
                        :class="[
                            item.logsty === '1' && item.state === 'X' ? 'text-ink-muted line-through' : 'text-ink',
                            item.logsty === '1' ? 'min-h-[46px]' : '',
                        ]">
                        <span v-if="item.logsty === '1'" class="inline-block text-ink-muted">工作内容：</span>{{ item.eventmsg }}
                    </p>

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

                        <!-- 督办：工作考核人 -->
                        <p v-if="item.logsty == 1 && item.chckusrnam"
                            class="max-w-[45%] shrink-0 truncate text-[13px] font-medium text-ink-secondary">
                            <span class="font-normal text-ink-muted">考核人：</span>{{ item.chckusrnam }}
                        </p>
                        <span v-else-if="item.logsty == 2" class="flex shrink-0 items-center text-xs text-ink-muted">
                            编辑
                            <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                    </div>

                    <!-- 督办：流程按钮（工作任务单 / 工作方案 / 完成情况报告） -->
                    <div v-if="item.logsty == 1" class="mt-3 flex gap-2">
                        <button v-for="btn in procButtons(item)" :key="btn.procsty" type="button"
                            :title="`${btn.label}：${btn.statusText}`"
                            :aria-disabled="btn.mode === 'disabled'"
                            :disabled="btn.mode === 'create' && bpmLoadingId === item.id"
                            @click.stop="onProcClick(item, btn)"
                            class="flex h-[34px] min-w-0 max-w-[120px] flex-1 items-center justify-center gap-0.5 rounded-md border px-1.5 text-[13px] transition-[transform,opacity,background-color] duration-150"
                            :class="{
                                'border-primary bg-primary font-semibold text-white active:scale-95 disabled:opacity-60 disabled:active:scale-100': btn.mode === 'create',
                                'border-primary/35 bg-white font-semibold text-primary-text active:scale-95 active:bg-primary-soft': btn.mode === 'view',
                                'border-line bg-white font-medium text-ink-muted/60': btn.mode === 'disabled',
                            }">
                            <LoaderCircle v-if="btn.mode === 'create' && bpmLoadingId === item.id"
                                class="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            {{ btn.mode === 'create' ? '发起任务单' : btn.label }}
                            <ChevronRight v-if="btn.mode !== 'create'" class="-mr-1 h-3 w-3 shrink-0" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </article>
        </div>

        <!-- 空状态 -->
        <div v-else class="flex flex-col items-center justify-center rounded-card bg-white px-4 py-14 text-center shadow-card">
            <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-page text-ink-muted/60">
                <ClipboardList class="h-6 w-6" aria-hidden="true" />
            </div>
            <p class="text-sm font-medium text-ink-secondary">{{ keyword ? '没有匹配的事项' : '暂无事项' }}</p>
        </div>

        <!-- 查看流程时的页面级加载遮罩 -->
        <div v-if="openingBpmId" class="fixed inset-0 z-50 flex items-center justify-center bg-black/15 backdrop-blur-[1px]">
            <div class="flex flex-col items-center gap-3 rounded-card bg-white px-5 py-4 shadow-lg">
                <LoaderCircle class="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
                <p class="text-xs font-medium text-ink-secondary">跳转流程中...</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { ChevronDown, ChevronRight, CircleX, ClipboardList, LoaderCircle, Search } from 'lucide-vue-next'

const router = useRouter()

const records = ref([])
const isLoading = ref(false)
const keyword = ref('')
const activeType = ref('all')
let searchTimer = null
let requestId = 0

// 搜索范围 searchflg：空=全部 1=我下达的 2=我考核的 3=我主责的
const searchflg = ref('')
const searchflgOptions = [
    { value: '', label: '全部' },
    { value: '1', label: '我下达' },
    { value: '2', label: '我考核' },
    { value: '3', label: '我主责' },
]
const searchflgLabel = computed(() => searchflgOptions.find(o => o.value === searchflg.value)?.label ?? '全部')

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
        if (current === requestId) records.value = result ?? []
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

const superviseCount = computed(() => records.value.filter(i => i.logsty === '1').length)
const noteCount = computed(() => records.value.filter(i => i.logsty === '2').length)

const typeTabs = computed(() => [
    { value: 'all', label: '全部', count: records.value.length },
    { value: '1', label: '督办', count: superviseCount.value },
    { value: '2', label: '备忘录', count: noteCount.value },
])

const filteredRecords = computed(() => {
    if (activeType.value === 'all') return records.value
    return records.value.filter(item => item.logsty === activeType.value)
})

// 被督办 / 被记录人员（字段以后端返回为准）
function assigneeText(item) {
    if (item.revusrnam) return item.revusrnam
    if (item.usrnam) return item.usrnam
    if (Array.isArray(item.revusr)) return item.revusr.map(u => u?.usrnam).filter(Boolean).join('、')
    return ''
}

function getStateText(state) {
    switch (state) {
        case 'C': return '待发起'
        case 'B': return '进行中'
        case 'X': return '作废'
        case 'F': return '失败'
        default: return state || ''
    }
}

// 状态标签配色：待发起=橙，进行中=蓝，失败=红，作废=灰
function stateBadgeClass(state) {
    switch (state) {
        case 'C': return 'bg-warning-soft text-warning'
        case 'B': return 'bg-primary-soft text-primary-text'
        case 'F': return 'bg-error/10 text-error'
        default: return 'bg-[#F2F3F5] text-ink-secondary'
    }
}

// 备忘录类别配色：正向=绿，负向=中性蓝，其余=灰
function kpiBadgeClass(kpisty) {
    const value = Number(kpisty)
    if (value === 1) return 'bg-success-soft text-success'
    if (value === -1) return 'bg-primary-soft text-primary-text'
    return 'bg-[#F2F3F5] text-ink-secondary'
}

// 距截止日期天数（仅待发起 / 进行中的督办）
function daysToDue(item) {
    if (item.logsty !== '1' || !['B', 'C'].includes(item.state) || !item.findat) return null
    const due = dayjs(item.findat)
    if (!due.isValid()) return null
    return due.startOf('day').diff(dayjs().startOf('day'), 'day')
}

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

function formatDue(value) {
    if (!value) return '—'
    const date = dayjs(value)
    if (!date.isValid()) return value
    return date.year() === dayjs().year() ? date.format('M月D日') : date.format('YYYY年M月D日')
}

function formatShortDateTime(value) {
    if (!value) return ''
    const date = dayjs(value)
    if (!date.isValid()) return String(value)
    return date.year() === dayjs().year() ? date.format('MM-DD HH:mm') : date.format('YYYY-MM-DD HH:mm')
}

const onRecordClick = (item) => {
    if (item.logsty == 2) {
        router.push({ path: '/memo-edit', query: { id: item.id, data: encodeURIComponent(JSON.stringify(item)) } })
    }
}

// 流程类型：1 督办流程（工作任务单） 2 工作方案流程 3 完成情况流程
const PROC_TASK = '1'
const PROC_PLAN = '2'
const PROC_FINISH = '3'

// 督办卡片底部的流程按钮；工作方案仅在需要提报方案时显示
function procButtons(item) {
    const list = [{ procsty: PROC_TASK, label: '工作任务单', state: item.state }]
    if (item.submitflg === 'Y') list.push({ procsty: PROC_PLAN, label: '工作方案', state: item.wkstate })
    list.push({ procsty: PROC_FINISH, label: '完成情况报告', state: item.finstate })

    return list.map(btn => {
        // 工作任务单未发起时可直接发起
        if (btn.procsty === PROC_TASK && btn.state === 'C') {
            return { ...btn, mode: 'create', statusText: '点击发起' }
        }
        // 未创建 / 仅创建未发起的流程不可查看
        if (!btn.state || btn.state === 'C') {
            return { ...btn, mode: 'disabled', statusText: '未发起' }
        }
        return { ...btn, mode: 'view', statusText: getStateText(btn.state) }
    })
}

const onProcClick = (item, btn) => {
    if (btn.mode === 'create') onCreateBPM(item)
    else if (btn.mode === 'view') onGoBPM(item, btn.procsty)
    else Toast.info(`${btn.label}流程尚未发起`)
}

// 查看流程：getsuptskprocurl 按 procsty 返回对应流程的跳转链接
const openingBpmId = ref('')
const onGoBPM = async (item, procsty = PROC_TASK) => {
    if (!item?.id || openingBpmId.value) return
    openingBpmId.value = item.id
    // 点击时同步打开空白新窗口，避免请求返回后再 window.open 被浏览器拦截
    const win = window.open('', '_blank')
    try {
        const result = await http.post('/qw/getsuptskprocurl', { id: item.id, procsty })
        const url = result?.result
        if (!url) {
            win?.close()
            Toast.info('未获取到跳转地址')
            return
        }
        if (win && !win.closed) win.location.href = url
        else if (!window.open(url, '_blank')) window.location.href = url // 新窗口被拦截时回退为当前页跳转
    } catch (error) {
        win?.close()
        Toast.error('获取跳转地址失败，请稍后重试')
    } finally {
        openingBpmId.value = ''
    }
}

// 发起流程
const bpmLoadingId = ref('')
const onCreateBPM = (item) => {
    if (!item?.id || bpmLoadingId.value === item.id) return
    bpmLoadingId.value = item.id
    http.post('/qw/createsuptskpro', { id: item.id })
        .then(() => fetchRecords())
        .catch(() => Toast.error('发起流程失败，请稍后重试'))
        .finally(() => {
            bpmLoadingId.value = ''
        })
}

const clearOpeningBpm = () => {
    openingBpmId.value = ''
}
const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') clearOpeningBpm()
}

const addListeners = () => {
    window.addEventListener('pagehide', clearOpeningBpm)
    document.addEventListener('visibilitychange', onVisibilityChange)
}
const removeListeners = () => {
    window.removeEventListener('pagehide', clearOpeningBpm)
    document.removeEventListener('visibilitychange', onVisibilityChange)
}

// 首次挂载时 keep-alive 也可能紧接着触发 activated，用此标记避免重复请求
let justMounted = false
onMounted(() => {
    fetchRecords()
    addListeners()
    justMounted = true
    setTimeout(() => {
        justMounted = false
    })
})

// 首页被 keep-alive 缓存：从编辑页等返回时刷新列表
onActivated(() => {
    if (justMounted) return
    clearOpeningBpm()
    addListeners()
    fetchRecords()
})

onDeactivated(() => {
    removeListeners()
})

onBeforeUnmount(() => {
    clearTimeout(searchTimer)
    removeListeners()
})
</script>
