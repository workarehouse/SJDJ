<template>
    <!-- --tabbar：手机底部标签栏占用的高度，键盘弹出时标签栏收起 -->
    <section class="min-h-screen bg-page pb-[var(--tabbar)] md:pb-10"
        :style="{ '--tabbar': isKeyboardOpen ? '0px' : 'calc(56px + env(safe-area-inset-bottom))' }">
        <!-- 督办 / 备忘录 / 查询 切换：手机在底部，电脑在顶部 -->
        <TopNav :active="activeTab" :hidden="isKeyboardOpen" @change="switchTab" />

        <div class="mx-auto w-full max-w-md" :class="activeTab === 'query' ? 'md:max-w-[1216px]' : 'md:max-w-[1080px]'">
            <!-- 标签页之间淡入淡出，不做位移，避免影响吸顶、吸底元素 -->
            <Transition :css="!isRestoringTab" mode="out-in" enter-active-class="transition-opacity duration-200 ease-out"
                leave-active-class="transition-opacity duration-100 ease-in" enter-from-class="opacity-0" leave-to-class="opacity-0"
                @before-enter="scrollToTop">

                <!-- 登记表单（分类由 tab 决定：督办=1，备忘录=2） -->
                <form v-if="activeTab !== 'query'" :key="activeTab"
                    class="flex min-h-[calc(100dvh-var(--tabbar))] flex-col gap-3 pt-3.5 md:min-h-0 md:gap-4 md:px-8 md:pt-7" novalidate
                    @submit.prevent="onSubmit">
                    <h1 class="px-4 text-[28px] font-bold leading-9 text-ink md:px-0 md:text-[30px] md:leading-10">登记{{ isSuperviseForm ? '督办' : '备忘录' }}</h1>

                    <!-- 草稿恢复提示 -->
                    <div v-if="isDraftRestored" role="status"
                        class="mx-4 flex animate-rise items-center rounded-xl bg-primary-soft pl-4 text-sm text-primary-strong md:mx-0">
                        <span class="flex-1">已恢复上次未提交的内容</span>
                        <button type="button" class="h-11 px-4 font-semibold" @click="resetForm">清空重填</button>
                    </div>

                    <!-- 按内容分组为多张卡片；电脑分左右两栏 -->
                    <div class="flex flex-col gap-3 px-4 md:flex-row md:flex-wrap md:items-start md:gap-4 md:px-0"
                        :class="isShaking ? 'animate-shake' : ''">
                        <div class="flex flex-col gap-3 md:min-w-0 md:flex-[999_1_480px] md:gap-4">
                            <div :class="CARD">
                                <PeopleField v-model="people" :class="FIELD" data-field="contacts" :recent="recentPeople"
                                    :loading="isLoadingRecent" :error="formErrors.contacts" />
                            </div>
                            <div :class="CARD">
                                <TextField v-model="form.eventmsg" :class="FIELD" data-field="eventmsg"
                                    :label="isSuperviseForm ? '工作内容' : '内容'" :rows="isDesktop ? (isSuperviseForm ? 4 : 8) : 2"
                                    :placeholder="isSuperviseForm ? '要做什么？' : '发生了什么？写清时间和事情经过'" :error="formErrors.eventmsg" />
                                <TextField v-if="isSuperviseForm" v-model="form.workgoal" :class="FIELD" data-field="workgoal"
                                    label="工作目标" :rows="isDesktop ? 4 : 2" placeholder="做到什么程度算完成？" :error="formErrors.workgoal" />
                            </div>
                        </div>

                        <div class="flex flex-col gap-4 md:min-w-0" :class="isSuperviseForm ? 'md:flex-[1_1_360px]' : 'md:flex-[1_1_400px]'">
                            <div :class="CARD">
                                <template v-if="isSuperviseForm">
                                    <!-- 要求完成时间：选项下方标出具体日期，同一天的选项也能分清 -->
                                    <div :class="FIELD" class="flex flex-col gap-2.5" data-field="findat">
                                        <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                            <span :class="labelClass('findat')">要求完成时间</span>
                                            <span class="text-[15px] font-semibold leading-5 text-primary-text">{{ formatDayWithWeek(form.findat) }}</span>
                                        </div>
                                        <div class="grid grid-cols-5 gap-1.5">
                                            <button v-for="day in quickDays" :key="day.label" type="button" :aria-pressed="activeDayLabel === day.label"
                                                :class="optionClass(activeDayLabel === day.label)" class="flex h-[52px] flex-col items-center justify-center"
                                                @click="pickQuickDay(day)">
                                                <span class="text-sm leading-[19px]">{{ day.label }}</span>
                                                <span class="text-xs font-normal leading-4">{{ day.sub }}</span>
                                            </button>
                                            <button type="button" :aria-pressed="isCustomDay" :class="optionClass(isCustomDay)"
                                                class="flex h-[52px] flex-col items-center justify-center" @click="showCalendar = true">
                                                <span class="text-sm leading-[19px]">其他</span>
                                                <span class="text-xs font-normal leading-4">{{ isCustomDay ? dayjs(form.findat).format('M月D日') : '选日期' }}</span>
                                            </button>
                                        </div>
                                        <p v-if="formErrors.findat" role="alert" class="text-[13px] leading-[18px] text-error">{{ formErrors.findat }}</p>
                                    </div>

                                    <!-- 是否提报工作方案 -->
                                    <div :class="FIELD" class="flex flex-col gap-1.5" data-field="needplan">
                                        <div class="-my-1.5 flex items-center justify-between gap-3">
                                            <span :class="labelClass('needplan')">是否提报工作方案</span>
                                            <div class="grid shrink-0 grid-cols-[60px_60px] gap-1.5">
                                                <button v-for="opt in needPlanOptions" :key="opt.value" type="button"
                                                    :aria-pressed="form.needplan === opt.value" :class="optionClass(form.needplan === opt.value)"
                                                    class="h-11 text-[15px]" @click="form.needplan = opt.value">
                                                    {{ opt.label }}
                                                </button>
                                            </div>
                                        </div>
                                        <p v-if="formErrors.needplan" role="alert" class="mt-1.5 text-[13px] leading-[18px] text-error">{{ formErrors.needplan }}</p>
                                    </div>
                                </template>

                                <!-- 备忘录：类别 + 具体事项 -->
                                <KpiField v-else v-model:kpisty="form.kpisty" v-model:kpiselect="form.kpiselect"
                                    v-model:kpiselect-other="form.kpiselectOther" :field-class="FIELD" :errors="formErrors" />
                            </div>

                            <div class="hidden md:block">
                                <SubmitButton :loading="isSubmitting" :text="submitText" />
                            </div>
                        </div>
                    </div>

                    <!-- 手机：提交按钮固定在标签栏上方 -->
                    <!-- 与标签栏重叠 1px：屏幕缩放带小数时避免露出缝隙 -->
                    <div class="sticky bottom-[calc(var(--tabbar)-1px)] z-20 mt-auto bg-page/95 px-4 py-2.5 backdrop-blur-xl md:hidden">
                        <SubmitButton :loading="isSubmitting" :text="submitText" />
                    </div>
                </form>

                <!-- 查询：电脑端标题、切换、搜索框同一行 -->
                <div v-else key="query" class="md:flex md:flex-wrap md:items-center md:px-8 md:pt-7">
                    <div class="flex items-center justify-between px-4 pb-1 pt-3.5 md:gap-5 md:p-0">
                        <h1 class="text-[28px] font-bold leading-9 text-ink md:text-[30px] md:leading-10">查询</h1>
                        <!-- 查询方式：按事项 / 按人员；点击区 44px，外观 36px -->
                        <div role="group" aria-label="查询方式" class="relative grid h-11 w-[164px] grid-cols-2 md:w-[180px]">
                            <span class="absolute inset-x-0 inset-y-1 rounded-[10px] bg-fill" aria-hidden="true"></span>
                            <span class="absolute inset-y-1.5 left-0.5 w-[calc(50%-2px)] rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]"
                                :class="queryMode === 'person' ? 'translate-x-full' : ''" aria-hidden="true"></span>
                            <button v-for="mode in queryModes" :key="mode.value" type="button" :aria-pressed="queryMode === mode.value"
                                class="relative rounded-lg text-sm font-semibold transition-colors duration-200"
                                :class="queryMode === mode.value ? 'text-ink' : 'text-ink-secondary'" @click="switchQueryMode(mode.value)">
                                {{ mode.label }}
                            </button>
                        </div>
                    </div>

                    <EventBriefList v-if="queryMode === 'event'" />
                    <PersonQuery v-else :recent="recentPeople" :loading="isLoadingRecent" @select="goToPersonList" />
                </div>
            </Transition>
        </div>

        <van-calendar v-model:show="showCalendar" :show-confirm="false" color="#1F6FE0" teleport="body"
            :default-date="form.findat ? dayjs(form.findat).toDate() : null" :position="isDesktop ? 'center' : 'bottom'"
            :class="isDesktop ? 'desktop-calendar' : ''" @confirm="onCalendarConfirm" />

        <!-- 提交成功：摘要面板 -->
        <AppSheet v-model:show="showSuccess" label="提交成功" closable>
            <div class="flex flex-col items-center gap-2.5">
                <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true">
                    <Check class="h-7 w-7" :stroke-width="2.6" />
                </span>
                <h2 class="text-xl font-semibold text-ink">提交成功</h2>
            </div>
            <SummaryList :rows="submittedRows" />
            <button type="button" class="h-12 rounded-xl bg-primary text-base font-semibold text-white transition-colors hover:bg-primary-text active:bg-primary-text"
                @click="showSuccess = false">
                再登记一条
            </button>
            <button type="button" class="h-12 rounded-xl bg-primary-soft text-base font-semibold text-primary-strong transition-colors hover:bg-primary-tint"
                @click="viewRecords">
                查看记录
            </button>
        </AppSheet>
    </section>
</template>

<script setup>
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import { clearDraft, loadDraft, saveDraft } from '@/utils/draft'
import { formatDayWithWeek } from '@/utils/eventRecord'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen'
import { useRecentPeople } from '@/hooks/useRecentPeople'
import AppSheet from '@/components/AppSheet.vue'
import EventBriefList from '@/components/EventBriefList.vue'
import KpiField from '@/components/KpiField.vue'
import PeopleField from '@/components/PeopleField.vue'
import PersonQuery from '@/components/PersonQuery.vue'
import SubmitButton from '@/components/SubmitButton.vue'
import SummaryList from '@/components/SummaryList.vue'
import TextField from '@/components/TextField.vue'
import TopNav from '@/components/TopNav.vue'
import { Check } from 'lucide-vue-next'

defineOptions({ name: 'index' })

const route = useRoute()
const router = useRouter()
const isDesktop = useIsDesktop()
const isKeyboardOpen = useKeyboardOpen()

// ===== 督办 / 备忘录 / 查询 切换 =====
const TABS = ['supervise', 'record', 'query']
const isValidTab = tab => TABS.includes(tab)

const draft = loadDraft()
// 没有指定页签时，回到草稿所在的页签
const initialTab = isValidTab(route.query.tab) ? route.query.tab : (draft?.form?.logsty === '2' ? 'record' : 'supervise')
const activeTab = ref(initialTab)
const isRestoringTab = ref(false)

const syncTabFromRoute = async () => {
    const routeTab = route.query.tab
    if (!isValidTab(routeTab) || routeTab === activeTab.value) return
    isRestoringTab.value = true
    activeTab.value = routeTab
    await nextTick()
    isRestoringTab.value = false
}

const switchTab = (nextTab) => {
    if (nextTab === activeTab.value) return
    activeTab.value = nextTab
    if (nextTab === 'query') fetchRecentPeople()
    router.replace({ query: { ...route.query, tab: nextTab } })
}

// 切换页签后从顶部开始看；从路由恢复时保留原来的滚动位置
const scrollToTop = () => {
    if (!isRestoringTab.value) window.scrollTo(0, 0)
}

// ===== 登记表单 =====
const CARD = 'rounded-card bg-white px-4 md:px-6'
const FIELD = 'border-b border-line py-3.5 last:border-b-0 md:py-5'

const emptyForm = () => ({
    eventmsg: '',
    workgoal: '', // 督办：工作目标 → 后端 eventobj
    findat: '',
    needplan: '', // 督办：是否提报工作方案 → 后端 submitflg（Y=提交 N=不提交）
    kpisty: null, // 1 正向 / -1 负向，明确选择后才有值
    kpiselect: '', // 具体事项
    kpiselectOther: '', // 选择其他时的文本
})
const form = reactive(emptyForm())
const people = ref([])
const { recentPeople, isLoadingRecent, fetchRecentPeople } = useRecentPeople()

// 当前分类：督办=1，备忘录=2；查询页沿用上一次的表单
const logsty = ref(initialTab === 'record' ? '2' : '1')
const isSuperviseForm = computed(() => logsty.value === '1')
const submitText = computed(() => (isSuperviseForm.value ? '创建督办' : '保存备忘录'))

const needPlanOptions = [
    { label: '是', value: 'Y' },
    { label: '否', value: 'N' },
]

const labelClass = field => ['text-[15px] font-semibold leading-5', formErrors[field] ? 'text-error' : 'text-ink']
const optionClass = selected => [
    'whitespace-nowrap rounded-xl font-semibold transition duration-200 active:scale-95',
    selected ? 'bg-primary text-white' : 'bg-option text-ink hover:bg-fill',
]

// ===== 要求完成时间 =====
const DATE_FORMAT = 'YYYY-MM-DD'
const showCalendar = ref(false)
// 页面可能跨天不关闭，每次激活时重新取当天
const today = ref(dayjs().format(DATE_FORMAT))
const quickDays = computed(() => {
    const now = dayjs(today.value)
    const toFriday = (5 - now.day() + 7) % 7
    return [
        { label: '明天', value: now.add(1, 'day') },
        // 周末时「本周五」已过，改为下周五
        { label: now.day() === 6 || now.day() === 0 ? '下周五' : '本周五', value: now.add(toFriday, 'day') },
        { label: '一周后', value: now.add(7, 'day') },
        { label: '月底', value: now.endOf('month') },
    ].map(({ label, value }) => ({ label, value: value.format(DATE_FORMAT), sub: value.format(value.isSame(now, 'month') ? 'D日' : 'M月D日') }))
})
// 不同选项可能是同一天（如 24 日的「一周后」和「月底」），优先高亮用户点的那个，否则高亮第一个
const pickedDayLabel = ref('')
const pickQuickDay = (day) => {
    pickedDayLabel.value = day.label
    form.findat = day.value
}
const activeDayLabel = computed(() => {
    const matched = quickDays.value.filter(day => day.value === form.findat)
    return (matched.find(day => day.label === pickedDayLabel.value) ?? matched[0])?.label
})
const isCustomDay = computed(() => Boolean(form.findat) && !activeDayLabel.value)

const onCalendarConfirm = (date) => {
    form.findat = dayjs(Array.isArray(date) ? date[0] : date).format(DATE_FORMAT)
    showCalendar.value = false
}

// ===== 草稿：离开或误关后可接着填 =====
const isDraftRestored = ref(false)
if (draft?.form) {
    Object.assign(form, emptyForm(), draft.form)
    delete form.logsty
    // 已过去的日期不再带出
    if (form.findat && form.findat < today.value) form.findat = ''
    people.value = Array.isArray(draft.people) ? draft.people : []
    isDraftRestored.value = true
}

const hasContent = () => people.value.length > 0 || Object.values(form).some(Boolean)
let draftTimer = null
const flushDraft = () => {
    clearTimeout(draftTimer)
    if (showSuccess.value) return
    if (hasContent()) saveDraft({ form: { ...form, logsty: logsty.value }, people: people.value })
    else clearDraft()
}
watch([form, people, logsty], () => {
    clearTimeout(draftTimer)
    draftTimer = setTimeout(flushDraft, 500)
}, { deep: true })

const resetForm = () => {
    Object.assign(form, emptyForm())
    people.value = []
    isDraftRestored.value = false
    clearFormErrors()
    clearDraft()
}

// ===== 校验 =====
const formErrors = reactive({
    contacts: '', eventmsg: '', workgoal: '', findat: '', needplan: '', kpisty: '', kpiselect: '', kpiselectOther: '',
})
const clearFormErrors = (...fields) => {
    (fields.length ? fields : Object.keys(formErrors)).forEach((key) => {
        formErrors[key] = ''
    })
}

// 一次性校验全部字段，返回出错字段（按页面顺序）
const validateForm = () => {
    clearFormErrors()
    if (!people.value.length) formErrors.contacts = '请选择人员'
    if (!form.eventmsg.trim()) formErrors.eventmsg = isSuperviseForm.value ? '请填写工作内容' : '请填写内容'

    if (isSuperviseForm.value) {
        if (!form.workgoal.trim()) formErrors.workgoal = '请填写工作目标'
        if (!form.findat) formErrors.findat = '请选择要求完成时间'
        if (!form.needplan) formErrors.needplan = '请选择是否提报工作方案'
    } else if (form.kpisty === null) {
        formErrors.kpisty = '请选择类别'
    } else if (!form.kpiselect) {
        formErrors.kpiselect = '请选择具体事项'
    } else if (form.kpiselect === '其他' && !form.kpiselectOther.trim()) {
        formErrors.kpiselectOther = '请填写具体事项'
    }
    return Object.keys(formErrors).filter(key => formErrors[key])
}

// 滚动到第一个出错字段并抖动表单
const isShaking = ref(false)
let shakeTimer = null
const focusFirstError = async (field) => {
    await nextTick()
    const el = document.querySelector(`[data-field="${field === 'kpiselectOther' ? 'kpiselect' : field}"]`)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })

    clearTimeout(shakeTimer)
    isShaking.value = false
    await nextTick()
    isShaking.value = true
    shakeTimer = setTimeout(() => {
        isShaking.value = false
    }, 350)
}

// 字段修改后清除对应的校验提示
watch(people, () => clearFormErrors('contacts'))
;['eventmsg', 'workgoal', 'findat', 'needplan'].forEach((key) => {
    watch(() => form[key], () => clearFormErrors(key))
})
watch(() => [form.kpisty, form.kpiselect, form.kpiselectOther], () => clearFormErrors('kpisty', 'kpiselect', 'kpiselectOther'))

// ===== 提交 =====
const isSubmitting = ref(false)
const showSuccess = ref(false)
// 提交成功后的摘要快照（表单会被重置）
const submittedRows = ref([])

const buildSummary = (kpistyitem) => {
    const names = people.value.map(person => person.usrnam).filter(Boolean).join('、')
    if (isSuperviseForm.value) {
        return [
            { label: '人员', value: names },
            { label: '工作内容', value: form.eventmsg },
            { label: '工作目标', value: form.workgoal },
            { label: '完成时间', value: formatDayWithWeek(form.findat) },
            { label: '提报方案', value: form.needplan === 'Y' ? '是' : '否' },
        ]
    }
    return [
        { label: '人员', value: names },
        { label: '内容', value: form.eventmsg },
        { label: '类别', value: form.kpisty === 1 ? '正向表现' : '负向问题' },
        { label: '具体事项', value: kpistyitem },
    ]
}

const onSubmit = async () => {
    if (isSubmitting.value) return

    const invalidFields = validateForm()
    if (invalidFields.length) {
        focusFirstError(invalidFields[0])
        return
    }

    isSubmitting.value = true
    try {
        const isSupervise = isSuperviseForm.value
        const kpistyitem = form.kpiselect === '其他' ? form.kpiselectOther : form.kpiselect
        const summary = buildSummary(kpistyitem)
        // 只提交当前分类的字段（切换分类时不清空另一类已填内容）
        await http.post('/qw/saveevent', {
            eventmsg: form.eventmsg,
            findat: isSupervise ? form.findat : '',
            kpisty: isSupervise ? null : form.kpisty,
            logsty: logsty.value,
            kpistyitem: isSupervise ? '' : kpistyitem,
            toUsers: people.value.map(person => person.acct).filter(Boolean).join(','),
            // 督办专属：工作目标、是否提报工作方案
            ...(isSupervise ? { eventobj: form.workgoal, submitflg: form.needplan } : {}),
        })
        submittedRows.value = summary
        showSuccess.value = true
        // 已提交成功，立即清空表单和草稿，避免刷新后被当成未提交内容恢复
        resetForm()
    } catch {
        // 失败提示由 http 统一弹出，已填内容保留
    } finally {
        isSubmitting.value = false
    }
}

const viewRecords = () => {
    showSuccess.value = false
    queryMode.value = 'event'
    switchTab('query')
}

// ===== 查询：按事项 / 按人员（记在路由 qmode 上，返回时保持） =====
const queryModes = [
    { label: '按事项', value: 'event' },
    { label: '按人员', value: 'person' },
]
const queryMode = ref(route.query.qmode === 'person' ? 'person' : 'event')

const switchQueryMode = (mode) => {
    if (mode === queryMode.value) return
    queryMode.value = mode
    if (mode === 'person') fetchRecentPeople()
    router.replace({ query: { ...route.query, qmode: mode } })
}

const goToPersonList = (person) => {
    router.push({
        path: '/person-list',
        query: {
            acct: person.acct,
            name: person.usrnam,
            post: person.postnam ?? '',
            avatar: person.avatar ?? '',
            tab: 'query',
        },
    })
}

onMounted(() => {
    fetchRecentPeople()
    // 切到后台或关闭页面前立即保存草稿
    window.addEventListener('pagehide', flushDraft)
})
onBeforeUnmount(() => window.removeEventListener('pagehide', flushDraft))

onActivated(() => {
    today.value = dayjs().format(DATE_FORMAT)
    syncTabFromRoute()
})

watch(() => route.query.tab, syncTabFromRoute)
watch(() => route.query.qmode, (mode) => {
    if (mode === 'event' || mode === 'person') queryMode.value = mode
})

// 切换督办/备忘录时同步分类，只清除校验提示，保留已填写内容
watch(activeTab, (tab) => {
    if (tab === 'query') return
    logsty.value = tab === 'record' ? '2' : '1'
    clearFormErrors()
})
</script>

<route lang="yaml">
meta:
    title: 事件登记
    layout: Default
</route>
