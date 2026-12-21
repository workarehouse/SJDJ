<template>
    <section class="min-h-screen bg-page pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <!-- 顶部：督办 / 备忘录 / 查询 切换 -->
        <div class="sticky top-0 z-30 bg-page/95 backdrop-blur-xl">
            <div class="mx-auto w-full max-w-md px-4 pb-3 pt-5">
                <div role="tablist" aria-label="页面切换" class="relative grid grid-cols-3 rounded-lg bg-[#E8E9EB] p-1">
                    <span
                        class="pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
                        :class="[
                            tabIndicatorClass,
                            isRestoringTab ? 'transition-none' : 'transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                        ]"></span>
                    <button v-for="tab in topTabs" :key="tab.value" type="button" role="tab"
                        :aria-selected="activeTab === tab.value"
                        class="relative z-10 h-9 rounded-md text-[15px] transition-colors duration-200"
                        :class="activeTab === tab.value ? 'font-semibold text-primary-text' : 'font-medium text-ink-secondary'"
                        @click="switchTab(tab.value)">
                        {{ tab.label }}
                    </button>
                </div>
            </div>
        </div>

        <div class="mx-auto w-full max-w-md">
            <Transition :css="!isRestoringTab" mode="out-in" enter-active-class="transition-all duration-200 ease-out"
                leave-active-class="transition-all duration-150 ease-in"
                :enter-from-class="tabDirection === 'right' ? 'translate-x-6 opacity-0' : '-translate-x-6 opacity-0'"
                enter-to-class="translate-x-0 opacity-100" leave-from-class="translate-x-0 opacity-100"
                :leave-to-class="tabDirection === 'right' ? '-translate-x-6 opacity-0' : 'translate-x-6 opacity-0'">

                <!-- 登记表单（分类由 tab 决定：督办=1，备忘录=2） -->
                <form id="record-form" v-if="activeTab !== 'query'" :key="activeTab"
                    class="mx-4 flex flex-col gap-3 pt-1" novalidate @submit.prevent="onSubmit">

                    <!-- 错误汇总 -->
                    <div v-if="errorCount" role="alert"
                        class="flex items-center gap-2.5 rounded-lg bg-danger-soft px-3.5 py-3 text-sm font-semibold text-error">
                        <CircleAlert class="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                        还有 {{ errorCount }} 项需要填写
                    </div>

                    <!-- 表单：所有字段放在同一张卡片内，用细线分隔 -->
                    <div :class="cardClass(FORM_FIELDS)">
                        <!-- 人员 -->
                        <div data-field="contacts">
                            <RouterLink to="/contacts"
                                class="flex min-h-[52px] items-center gap-3 px-4 py-2.5 transition-colors active:bg-black/[0.04]">
                                <span :class="labelClass('contacts')">人员<span class="ml-0.5 text-rose-600">*</span></span>
                                <span class="ml-auto text-[15px] text-ink-muted">
                                    {{ selectedContactsData.length ? `${selectedContactsData.length} 人` : '请选择' }}
                                </span>
                                <ChevronRight class="h-4 w-4 shrink-0 text-[#9A9CA3]" aria-hidden="true" />
                            </RouterLink>
                            <!-- 已选人员：可单独移除 -->
                            <TransitionGroup v-if="selectedContactsData.length" tag="div"
                                class="flex flex-wrap gap-2 px-4 pb-3"
                                enter-active-class="transition-all duration-150 ease-out"
                                enter-from-class="scale-90 opacity-0" leave-active-class="transition-all duration-150 ease-in"
                                leave-to-class="scale-90 opacity-0">
                                <span v-for="contact in selectedContactsData" :key="contact.acct"
                                    class="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#F2F3F5] pl-1.5">
                                    <img :src="contact.avatar || defaultAvatar" alt=""
                                        class="h-7 w-7 shrink-0 rounded-full object-cover" />
                                    <span class="text-[15px] text-ink">{{ contact.usrnam }}</span>
                                    <button type="button" :aria-label="`移除${contact.usrnam}`"
                                        class="flex h-10 w-9 items-center justify-center rounded-md text-ink-muted transition-colors active:bg-black/5"
                                        @click="removeContact(contact)">
                                        <X class="h-3.5 w-3.5" :stroke-width="2.4" aria-hidden="true" />
                                    </button>
                                </span>
                            </TransitionGroup>
                            <p v-if="formErrors.contacts" class="px-4 pb-2.5 text-[13px] text-error">{{ formErrors.contacts }}</p>
                        </div>

                        <div class="mx-4 h-px bg-line"></div>

                        <!-- 内容 -->
                        <label class="block px-4 py-3" data-field="eventmsg">
                            <span class="mb-2 block" :class="labelClass('eventmsg')">{{ form.logsty === '1' ? '工作内容' : '内容' }}<span
                                    class="ml-0.5 text-rose-600">*</span></span>
                            <textarea v-model="form.eventmsg" v-autosize rows="4" :maxlength="MSG_MAX" placeholder="请填写详情…"
                                :class="textareaClass('eventmsg')"></textarea>
                            <span class="mt-1.5 flex justify-between gap-3 text-xs">
                                <span class="text-error">{{ formErrors.eventmsg }}</span>
                                <span class="text-ink-muted">{{ form.eventmsg.length }}/{{ MSG_MAX }}</span>
                            </span>
                        </label>

                        <!-- 工作目标：仅督办显示 -->
                        <template v-if="form.logsty === '1'">
                            <div class="mx-4 h-px bg-line"></div>
                            <label class="block px-4 pb-3.5 pt-3" data-field="workgoal">
                                <span class="mb-2 block" :class="labelClass('workgoal')">工作目标<span
                                        class="ml-0.5 text-rose-600">*</span></span>
                                <textarea v-model="form.workgoal" v-autosize rows="3" placeholder="请填写工作目标…"
                                    :class="textareaClass('workgoal')"></textarea>
                                <span v-if="formErrors.workgoal" class="mt-1.5 block text-xs text-error">{{ formErrors.workgoal }}</span>
                            </label>
                        </template>

                        <!-- 督办：要求完成时间 + 是否提报工作方案 -->
                        <template v-if="form.logsty === '1'">
                        <div class="mx-4 h-px bg-line"></div>
                        <div data-field="findat">
                            <button type="button"
                                class="flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-black/[0.04]"
                                @click="showCalendar = true">
                                <span :class="labelClass('findat')">要求完成时间<span class="ml-0.5 text-rose-600">*</span></span>
                                <span class="ml-auto flex items-center gap-1.5 text-[15px]">
                                    <template v-if="form.findat">
                                        <span class="font-semibold text-ink">{{ form.findat }}</span>
                                        <span class="text-ink-muted">{{ findatWeek }}</span>
                                    </template>
                                    <span v-else class="text-ink-muted">请选择</span>
                                    <ChevronRight class="h-4 w-4 shrink-0 text-[#9A9CA3]" aria-hidden="true" />
                                </span>
                            </button>
                            <p v-if="formErrors.findat" class="px-4 pb-2.5 text-xs text-error">{{ formErrors.findat }}</p>
                        </div>

                        <div class="mx-4 h-px bg-line"></div>

                        <div data-field="needplan">
                            <div class="flex min-h-[52px] items-center gap-3 px-4 py-2">
                                <span :class="labelClass('needplan')">是否提报工作方案<span class="ml-0.5 text-rose-600">*</span></span>
                                <div role="radiogroup" aria-label="是否提报工作方案" class="ml-auto flex shrink-0 items-center gap-5">
                                    <button v-for="opt in needPlanOptions" :key="opt.value" type="button" role="radio"
                                        :aria-checked="form.needplan === opt.value"
                                        class="flex h-9 items-center gap-1.5 text-[15px] text-ink"
                                        @click="form.needplan = opt.value">
                                        <span class="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-150"
                                            :class="form.needplan === opt.value ? 'border-primary' : 'border-[#C4C6CC]'">
                                            <span class="h-2.5 w-2.5 rounded-full bg-primary transition-transform duration-150"
                                                :class="form.needplan === opt.value ? 'scale-100' : 'scale-0'"></span>
                                        </span>
                                        {{ opt.label }}
                                    </button>
                                </div>
                            </div>
                            <p v-if="formErrors.needplan" class="px-4 pb-2.5 text-xs text-error">{{ formErrors.needplan }}</p>
                        </div>
                        </template>

                        <!-- 备忘录：类别 + 具体事项 -->
                        <template v-if="form.logsty === '2'">
                        <div class="mx-4 h-px bg-line"></div>
                        <div data-field="kpisty" class="px-4 py-3.5">
                        <span :class="labelClass('kpisty')">类别<span class="ml-0.5 text-rose-600">*</span></span>
                        <div class="mt-3 grid grid-cols-2 gap-2.5">
                            <button v-for="opt in kpiTypeOptions" :key="opt.value" type="button"
                                :aria-pressed="form.kpisty === opt.value"
                                class="flex min-h-[60px] items-center gap-2.5 rounded-lg border-[1.5px] p-3 text-left transition-colors duration-200"
                                :class="kpiCardClass(opt.value)" @click="form.kpisty = opt.value">
                                <span class="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-md transition-colors duration-200"
                                    :class="kpiIconClass(opt.value)" aria-hidden="true">
                                    <component :is="opt.icon" class="h-[18px] w-[18px]" />
                                </span>
                                <span class="text-base font-semibold">{{ opt.label }}</span>
                            </button>
                        </div>
                        <p v-if="formErrors.kpisty" class="mt-2 text-xs text-error">{{ formErrors.kpisty }}</p>
                    </div>

                    <!-- 卡片三（备忘录）：具体事项单选列表 -->
                    <Transition enter-active-class="transition-all duration-200 ease-out"
                        enter-from-class="-translate-y-1 opacity-0" leave-active-class="transition-all duration-150 ease-in"
                        leave-to-class="-translate-y-1 opacity-0">
                        <div v-if="form.kpisty !== null" data-field="kpiselect">
                            <div class="mx-4 h-px bg-line"></div>
                            <div class="px-4 pb-1.5 pt-3.5 text-[13px] font-semibold transition-colors"
                                :class="formErrors.kpiselect || formErrors.kpiselectOther ? 'text-error' : 'text-ink-muted'">
                                请选择具体事项
                            </div>
                            <div role="radiogroup" aria-label="具体事项">
                                <!-- 每一项一个容器：选中底色覆盖整项，「其他」的输入框也包在同一块底色里 -->
                                <div v-for="(opt, i) in kpiItemOptions" :key="opt"
                                    class="transition-colors duration-150"
                                    :class="[i > 0 ? 'border-t border-line' : '', form.kpiselect === opt ? kpiTone.tint : 'bg-white']">
                                    <button type="button" role="radio" :aria-checked="form.kpiselect === opt"
                                        class="flex min-h-[48px] w-full items-start gap-3 px-4 py-[13px] text-left"
                                        :class="form.kpiselect === opt ? '' : 'active:bg-black/[0.03]'"
                                        @click="form.kpiselect = opt">
                                        <span class="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150"
                                            :class="form.kpiselect === opt ? kpiTone.border : 'border-[#B8BBC2]'" aria-hidden="true">
                                            <span class="h-2.5 w-2.5 rounded-full transition-transform duration-150"
                                                :class="[kpiTone.dot, form.kpiselect === opt ? 'scale-100' : 'scale-0']"></span>
                                        </span>
                                        <span class="flex-1 text-[15px] leading-[22px] text-ink">{{ opt }}</span>
                                    </button>
                                    <div v-if="opt === '其他' && form.kpiselect === '其他'" class="-mt-1 pb-3 pl-12 pr-4"
                                        data-field="kpiselectOther">
                                        <input v-model="form.kpiselectOther" type="text" aria-label="其他" placeholder="请填写"
                                            class="h-10 w-full rounded-lg border bg-white px-3 text-[15px] text-ink shadow-none placeholder:text-[#9A9CA3] transition-colors focus:outline-none focus:ring-0"
                                            :class="formErrors.kpiselectOther ? 'border-danger/60 focus:border-danger' : 'border-black/10 focus:border-primary/60'" />
                                    </div>
                                </div>
                            </div>
                            <p v-if="formErrors.kpiselect || formErrors.kpiselectOther" class="px-4 pb-3 text-[13px] text-error">
                                {{ formErrors.kpiselect || formErrors.kpiselectOther }}
                            </p>
                        </div>
                    </Transition>
                        </template>
                    </div>

                    <!-- 提交按钮：跟随在表单下方 -->
                    <button type="submit" :disabled="isSubmitting"
                        class="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold tracking-wide text-white transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] active:bg-primary-text disabled:opacity-60 disabled:active:scale-100">
                        <LoaderCircle v-if="isSubmitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
                        {{ isSubmitting ? '提交中…' : '创建' }}
                    </button>

                    <van-calendar v-model:show="showCalendar" :show-confirm="false" color="#1F6FE0"
                        :default-date="calendarDefaultDate" @confirm="onCalendarConfirm" @cancel="showCalendar = false" />
                </form>

                <!-- 查询 -->
                <div v-else key="query" class="px-4 pt-1">
                    <!-- 查询方式：按事项 / 按人员 -->
                    <div role="tablist" aria-label="查询方式" class="mb-3 flex gap-6 px-1">
                        <button v-for="mode in queryModes" :key="mode.value" type="button" role="tab"
                            :aria-selected="queryMode === mode.value"
                            class="relative h-9 text-[15px] transition-colors duration-150"
                            :class="queryMode === mode.value ? 'font-semibold text-ink' : 'font-medium text-ink-muted'"
                            @click="switchQueryMode(mode.value)">
                            {{ mode.label }}
                            <span class="absolute inset-x-1 bottom-0.5 h-[3px] rounded-full bg-primary transition-opacity duration-150"
                                :class="queryMode === mode.value ? 'opacity-100' : 'opacity-0'" aria-hidden="true"></span>
                        </button>
                    </div>

                    <EventBriefList v-if="queryMode === 'event'" />

                    <template v-else>
                        <button type="button" @click="router.push('/search')"
                            class="flex h-11 w-full items-center gap-2 rounded-lg bg-white px-3.5 text-left text-ink-muted shadow-card transition-colors active:bg-white/70">
                            <Search class="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                            <span class="text-[15px]">搜索人员</span>
                        </button>

                        <p class="mx-1 mb-2 mt-5 text-[13px] font-semibold text-ink-muted">最近人员</p>
                        <div class="overflow-hidden rounded-card bg-white shadow-card">
                            <button v-for="(person, i) in QueryPeople" :key="person.acct" type="button"
                                class="flex min-h-[64px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-black/[0.04]"
                                :class="i > 0 ? 'border-t border-line' : ''" @click="goToPersonList(person)">
                                <img :src="person.avatar || defaultAvatar" :alt="person.usrnam"
                                    class="h-[42px] w-[42px] shrink-0 rounded-lg object-cover" />
                                <div class="min-w-0 flex-1">
                                    <p class="truncate text-base font-medium text-ink">{{ person.usrnam }}</p>
                                    <p class="truncate text-[13px] text-ink-muted">{{ person.postnam }}</p>
                                </div>
                                <ChevronRight class="h-4 w-4 shrink-0 text-[#9A9CA3]" aria-hidden="true" />
                            </button>
                            <div v-if="!QueryPeople.length" class="px-4 py-8 text-center">
                                <p class="text-sm text-ink-muted">暂无最近人员记录</p>
                                <button type="button" @click="router.push('/search')"
                                    class="mt-3 inline-flex h-9 items-center justify-center rounded-md bg-primary-soft px-4 text-sm font-medium text-primary-text transition-colors active:bg-primary-soft/70">
                                    去搜索人员
                                </button>
                            </div>
                        </div>
                    </template>
                </div>
            </Transition>
        </div>

        <!-- 提交成功：摘要面板 -->
        <van-popup v-model:show="showSuccess" position="bottom" round safe-area-inset-bottom @closed="onSuccessClosed">
            <div class="relative flex flex-col gap-5 px-5 pb-6 pt-7">
                <button type="button" aria-label="关闭"
                    class="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors active:bg-black/5"
                    @click="showSuccess = false">
                    <X class="h-5 w-5" aria-hidden="true" />
                </button>
                <div class="flex flex-col items-center gap-2.5">
                    <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true">
                        <Check class="h-7 w-7" :stroke-width="2.6" />
                    </span>
                    <h2 class="text-xl font-bold text-ink">提交成功</h2>
                </div>
                <dl class="rounded-lg bg-page px-4 py-0.5">
                    <div v-for="(row, i) in successSummary" :key="row.label" class="flex gap-3 py-2.5"
                        :class="i > 0 ? 'border-t border-[#E6E7EA]' : ''">
                        <dt class="w-[120px] shrink-0 text-sm leading-5 text-ink-muted">{{ row.label }}</dt>
                        <dd class="line-clamp-2 min-w-0 flex-1 text-sm leading-5 text-ink">{{ row.value }}</dd>
                    </div>
                </dl>
                <div class="flex flex-col gap-2.5">
                    <button type="button"
                        class="h-12 rounded-lg bg-primary text-base font-semibold text-white transition-transform duration-150 active:scale-[0.98]"
                        @click="showSuccess = false">
                        再登记一条
                    </button>
                    <button v-if="successFirstContact" type="button"
                        class="h-12 rounded-lg bg-primary-soft text-base font-semibold text-primary-text transition-transform duration-150 active:scale-[0.98]"
                        @click="viewSubmittedRecords">
                        查看{{ successFirstContact.usrnam }}的记录
                    </button>
                </div>
            </div>
        </van-popup>
    </section>
</template>

<script setup>
import { computed, nextTick, onActivated, onMounted, reactive, ref, watch } from 'vue'

defineOptions({ name: 'index' })
import dayjs from 'dayjs'
import { useContactSelectionStore } from '@/store/contactSelection'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import defaultAvatar from '@/assets/default-avatar.svg'
import { POSITIVE_KPI_OPTIONS, NEGATIVE_KPI_OPTIONS } from '@/enum'
import EventBriefList from '@/components/EventBriefList.vue'
import { Check, ChevronRight, CircleAlert, LoaderCircle, Search, ThumbsUp, X } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

// 内容最大字数
const MSG_MAX = 500

const tabOrder = {
    supervise: 0,
    record: 1,
    query: 2,
}

const isValidTab = tab => Object.prototype.hasOwnProperty.call(tabOrder, tab)

// tab 对应的分类：督办=1，记录(备忘录)=2
const tabLogsty = tab => (tab === 'record' ? '2' : '1')

const initialTab = isValidTab(route.query.tab) ? route.query.tab : 'supervise'

const activeTab = ref(initialTab)
const tabDirection = ref('right')
const showCalendar = ref(false)
const isRestoringTab = ref(false)

// 顶部 tab
const topTabs = [
    { label: '督办', value: 'supervise' },
    { label: '备忘录', value: 'record' },
    { label: '查询', value: 'query' },
]
const tabIndicatorClass = computed(() => ['translate-x-0', 'translate-x-full', 'translate-x-[200%]'][tabOrder[activeTab.value]])

const syncTabFromRoute = async () => {
    const routeTab = route.query.tab
    if (isValidTab(routeTab) && routeTab !== activeTab.value) {
        isRestoringTab.value = true
        activeTab.value = routeTab
        await nextTick()
        isRestoringTab.value = false
    }
}

const switchTab = (nextTab) => {
    if (nextTab === activeTab.value)
        return

    tabDirection.value = tabOrder[nextTab] > tabOrder[activeTab.value] ? 'right' : 'left'
    activeTab.value = nextTab

    if (nextTab === 'query') {
        fetchQueryPeople()
    }

    router.replace({
        query: {
            ...route.query,
            tab: nextTab,
        },
    })
}

const form = reactive({
    logsty: tabLogsty(initialTab),
    eventmsg: '',
    findat: '',
    kpisty: null, // 明确选择后才有值，用于必填校验
    kpiselect: '', // 具体事项选择
    kpiselectOther: '', // 选择其他时的文本
    workgoal: '', // 督办：工作目标 → 后端 eventobj
    needplan: '', // 督办：是否提报工作方案 → 后端 submitflg（Y=提交 N=不提交）
})

// 是否提报工作方案选项（后端 submitflg：Y 提交 / N 不提交）
const needPlanOptions = [
    { label: '是', value: 'Y' },
    { label: '否', value: 'N' },
]

// 类别选项
const kpiTypeOptions = [
    { label: '正向表现', value: 1, icon: ThumbsUp },
    { label: '负向问题', value: -1, icon: CircleAlert },
]

const formErrors = reactive({
    contacts: '',
    eventmsg: '',
    workgoal: '',
    needplan: '',
    findat: '',
    kpisty: '',
    kpiselect: '',
    kpiselectOther: '',
})

const errorCount = computed(() => Object.values(formErrors).filter(Boolean).length)

// 具体事项：按正向/负向切换，末尾追加「其他」
const kpiItemOptions = computed(() => {
    const list = form.kpisty === 1 ? POSITIVE_KPI_OPTIONS : NEGATIVE_KPI_OPTIONS
    return [...list, '其他']
})

// 当前类别对应的选中色：正向=绿，负向=中性蓝（避免红色带来的负面观感）
const kpiTone = computed(() => form.kpisty === 1
    ? { tint: 'bg-[#F1FAF4]', border: 'border-success', dot: 'bg-success' }
    : { tint: 'bg-[#F3F7FE]', border: 'border-primary', dot: 'bg-primary' })

const kpiCardClass = (value) => {
    if (form.kpisty === value)
        return value === 1 ? 'border-success bg-success-soft text-success' : 'border-primary bg-primary-soft text-primary-text'
    return [formErrors.kpisty ? 'border-danger/60' : 'border-[#E6E7EA]', 'bg-white text-ink active:bg-black/[0.03]']
}

const kpiIconClass = (value) => {
    if (form.kpisty === value)
        return value === 1 ? 'bg-success text-white' : 'bg-primary text-white'
    return 'bg-[#F2F3F5] text-ink-secondary'
}

// 表单卡片包含的全部字段（按页面顺序）
const FORM_FIELDS = ['contacts', 'eventmsg', 'workgoal', 'findat', 'needplan', 'kpisty', 'kpiselect', 'kpiselectOther']

// 校验失败时抖动表单卡片
const isShaking = ref(false)
let shakeTimer = null

const cardClass = fields => [
    'overflow-hidden rounded-card bg-white transition-shadow duration-200',
    fields.some(field => formErrors[field]) ? 'ring-[1.5px] ring-danger/70' : 'shadow-card',
    isShaking.value ? 'animate-shake' : '',
]

const labelClass = field => [
    'shrink-0 whitespace-nowrap text-[15px] font-medium transition-colors duration-150',
    formErrors[field] ? 'text-error' : 'text-ink',
]

// 文本域随内容自动撑高：rows 作为最小高度，内容超出时增高，不出现内部滚动
const resizeTextarea = (el) => {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
}

const vAutosize = {
    mounted(el) {
        resizeTextarea(el)
        el.addEventListener('input', () => resizeTextarea(el))
    },
    // 内容被代码修改（重置表单、切换分类）后同步高度
    updated(el) {
        resizeTextarea(el)
    },
}

const textareaClass = field => [
    'block w-full resize-none overflow-hidden rounded-lg border-0 px-3 py-2.5 text-[15px] leading-6 text-ink placeholder:text-[#9A9CA3] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary/20',
    formErrors[field] ? 'bg-[#FFF5F6]' : 'bg-page focus:bg-white',
]

const selectedContactsData = ref([])
const contactSelectionStore = useContactSelectionStore()

// 查询方式：按事项 / 按人员（记在路由 qmode 上，返回时保持）
const queryModes = [
    { label: '按事项', value: 'event' },
    { label: '按人员', value: 'person' },
]
const queryMode = ref(route.query.qmode === 'person' ? 'person' : 'event')

const switchQueryMode = (mode) => {
    if (mode === queryMode.value) return
    queryMode.value = mode
    if (mode === 'person') fetchQueryPeople()
    router.replace({ query: { ...route.query, qmode: mode } })
}

const QueryPeople = ref([])

const fetchQueryPeople = async () => {
    const bdat = dayjs().subtract(1, 'month').format('YYYY-MM-DD')
    const edat = dayjs().add(1, 'day').format('YYYY-MM-DD')
    const response = await http.post('/qw/findmyusers', { qryflg: 4, bdat, edat })
    QueryPeople.value = response ?? []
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

const syncContactsFromStore = () => {
    const contacts = contactSelectionStore.selectedContacts
    if (Array.isArray(contacts) && contacts.length > 0) {
        selectedContactsData.value = contacts
    }
}

// 移除单个已选人员，同步到 store，避免返回时被还原
const removeContact = (contact) => {
    const next = selectedContactsData.value.filter(item => item.acct !== contact.acct)
    selectedContactsData.value = next
    contactSelectionStore.setSelectedContacts(next)
}

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const findatWeek = computed(() => (form.findat ? WEEK_NAMES[dayjs(form.findat).day()] : ''))
const calendarDefaultDate = computed(() => (form.findat ? dayjs(form.findat).toDate() : null))

const onCalendarConfirm = (date) => {
    const pickedDate = Array.isArray(date) ? date[0] : date
    form.findat = dayjs(pickedDate).format('YYYY-MM-DD')
    showCalendar.value = false
}

const clearFormErrors = () => {
    Object.keys(formErrors).forEach((key) => {
        formErrors[key] = ''
    })
}

const resetForm = () => {
    form.eventmsg = ''
    form.findat = ''
    form.kpisty = null
    form.kpiselect = ''
    form.kpiselectOther = ''
    form.workgoal = ''
    form.needplan = ''
    selectedContactsData.value = []
    contactSelectionStore.clearSelectedContacts()
    clearFormErrors()
}

// 一次性校验全部字段，返回出错字段（按页面顺序）
const validateForm = () => {
    clearFormErrors()

    if (!selectedContactsData.value.length)
        formErrors.contacts = '请选择人员'
    if (!form.eventmsg.trim())
        formErrors.eventmsg = '请填写内容'

    if (form.logsty === '1') {
        if (!form.workgoal.trim())
            formErrors.workgoal = '请填写工作目标'
        if (!form.findat)
            formErrors.findat = '请选择要求完成时间'
        if (!form.needplan)
            formErrors.needplan = '请选择是否提报工作方案'
    }

    if (form.logsty === '2') {
        if (form.kpisty === null) {
            formErrors.kpisty = '请选择类别'
        }
        else if (!form.kpiselect) {
            formErrors.kpiselect = '请选择具体事项'
        }
        else if (form.kpiselect === '其他' && !form.kpiselectOther.trim()) {
            formErrors.kpiselectOther = '请填写其他'
        }
    }

    return FORM_FIELDS.filter(key => formErrors[key])
}

// 滚动到第一个出错字段并抖动表单卡片
const focusFirstError = async (field) => {
    await nextTick()
    const el = document.querySelector(`[data-field="${field}"]`)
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

const isSubmitting = ref(false)
const showSuccess = ref(false)
// 提交成功后的摘要快照（表单会被重置）
const lastSubmitted = ref(null)

const successFirstContact = computed(() => lastSubmitted.value?.contacts?.[0] ?? null)

const successSummary = computed(() => {
    const data = lastSubmitted.value
    if (!data) return []
    const names = data.contacts.map(contact => contact?.usrnam).filter(Boolean).join('、')
    if (data.logsty === '1') {
        return [
            { label: '人员', value: names },
            { label: '工作内容', value: data.eventmsg },
            { label: '工作目标', value: data.workgoal },
            { label: '要求完成时间', value: data.findat },
            { label: '是否提报工作方案', value: needPlanOptions.find(opt => opt.value === data.needplan)?.label ?? '' },
        ]
    }
    return [
        { label: '人员', value: names },
        { label: '内容', value: data.eventmsg },
        { label: '类别', value: `${data.kpisty === 1 ? '正向表现' : '负向问题'} · ${data.kpistyitem}` },
    ]
})

const onSubmit = async () => {
    if (isSubmitting.value) return

    const invalidFields = validateForm()
    if (invalidFields.length) {
        focusFirstError(invalidFields[0])
        return
    }

    isSubmitting.value = true
    try {
        const isSupervise = form.logsty === '1'
        const toUsers = selectedContactsData.value.map(c => c.acct).filter(Boolean).join(',')
        const kpistyitem = form.kpiselect === '其他' ? form.kpiselectOther : form.kpiselect
        // 只提交当前分类的字段（切换分类时不再清空另一类已填内容）
        await http.post('/qw/saveevent', {
            eventmsg: form.eventmsg,
            findat: isSupervise ? form.findat : '',
            kpisty: isSupervise ? null : form.kpisty,
            logsty: form.logsty,
            kpistyitem: isSupervise ? '' : kpistyitem,
            toUsers,
            // 督办专属：工作目标、是否提报工作方案
            ...(isSupervise
                ? { eventobj: form.workgoal, submitflg: form.needplan }
                : {}),
        })
        lastSubmitted.value = {
            logsty: form.logsty,
            contacts: [...selectedContactsData.value],
            eventmsg: form.eventmsg,
            findat: form.findat,
            workgoal: form.workgoal,
            needplan: form.needplan,
            kpisty: form.kpisty,
            kpistyitem,
        }
        showSuccess.value = true
    } finally {
        isSubmitting.value = false
    }
}

// 面板关闭后重置表单，准备登记下一条
const onSuccessClosed = () => {
    resetForm()
}

const viewSubmittedRecords = () => {
    const person = successFirstContact.value
    showSuccess.value = false
    if (person) goToPersonList(person)
}

onMounted(() => {
    syncContactsFromStore()
    fetchQueryPeople()
})

onActivated(() => {
    syncTabFromRoute()
    syncContactsFromStore()
})

watch(() => route.query.tab, () => {
    syncTabFromRoute()
})

watch(() => route.query.qmode, (mode) => {
    if ((mode === 'event' || mode === 'person') && mode !== queryMode.value)
        queryMode.value = mode
})

// 切换督办/备忘录 tab 时同步分类
watch(activeTab, (tab) => {
    if (tab !== 'query')
        form.logsty = tabLogsty(tab)
})

// 切换分类时只清除校验提示，保留已填写内容
watch(() => form.logsty, () => {
    clearFormErrors()
})

// 切换正/负向时重置具体事项与其他文本
watch(() => form.kpisty, () => {
    form.kpiselect = ''
    form.kpiselectOther = ''
    formErrors.kpisty = ''
    formErrors.kpiselect = ''
    formErrors.kpiselectOther = ''
})

// 字段修改后清除对应的校验提示
watch(() => selectedContactsData.value.length, () => {
    formErrors.contacts = ''
})

watch(() => form.eventmsg, () => {
    formErrors.eventmsg = ''
})

watch(() => form.findat, () => {
    formErrors.findat = ''
})

watch(() => form.workgoal, () => {
    formErrors.workgoal = ''
})

watch(() => form.needplan, () => {
    formErrors.needplan = ''
})

watch(() => form.kpiselect, () => {
    formErrors.kpiselect = ''
    formErrors.kpiselectOther = ''
})

watch(() => form.kpiselectOther, () => {
    formErrors.kpiselectOther = ''
})
</script>

<route lang="yaml">
meta:
    title: 事件登记
    layout: Default
</route>
