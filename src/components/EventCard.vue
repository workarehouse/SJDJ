<template>
    <article class="flex flex-col rounded-card bg-white px-4 pt-3.5 transition-colors"
        :class="memo ? 'cursor-pointer hover:bg-[#FAFAFB] active:bg-[#FAFAFB]' : ''" @click="memo && emit('edit', item)">
        <p class="whitespace-pre-wrap break-words text-base font-semibold leading-6 [text-wrap:pretty]"
            :class="isVoid(item) ? 'text-ink-muted line-through' : 'text-ink'">{{ item.title || item.eventmsg }}</p>

        <!-- 工作目标 / 具体事项：仅人员记录页显示 -->
        <p v-if="detailed && detailText" class="mt-1 whitespace-pre-wrap break-words text-sm leading-[21px] text-ink-secondary [text-wrap:pretty]">{{
            memo ? '具体事项' : '工作目标' }}：{{ detailText }}</p>

        <!-- 人员 + 截止日期 + 期限 / 类别 -->
        <div v-if="showAssignee || dueText || tag" class="mt-2.5 flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1.5">
            <span v-if="showAssignee" class="mr-auto flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
                <img :src="avatarSrc" alt="" class="h-6 w-6 shrink-0 rounded-full object-cover" @error="brokenAvatar = avatarSrc" />
                <span :class="detailed ? 'min-w-0 break-words' : 'truncate'" :title="names.join('、')">{{ assignee }}</span>
            </span>
            <span v-if="dueText" class="shrink-0 text-[13px] leading-5 text-ink-muted">{{ dueText }}</span>
            <span v-if="tag" class="shrink-0 rounded-full px-2 py-0.5 text-[13px] font-semibold leading-5"
                :class="[tag.cls, !showAssignee && dueText ? 'ml-auto' : '']">{{ tag.text }}</span>
        </div>

        <!-- 记录人和日期：仅备忘录显示 -->
        <div v-if="memo" class="mt-auto pt-3">
            <div class="flex min-h-11 items-center justify-between gap-3 border-t border-line text-[13px] leading-[18px] text-ink-muted">
                <span class="min-w-0">{{ metaText }}</span>
                <button type="button" @click.stop="emit('edit', item)"
                    class="-mr-2 flex h-11 shrink-0 items-center gap-0.5 px-2 text-sm font-medium text-primary-text">
                    编辑
                    <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            </div>
        </div>

        <!-- 督办流程进度：已发起的可点开查看 -->
        <div v-else class="mt-auto pt-3">
            <!-- 完成情况：已完成数 / 总数，全部完成时变绿 -->
            <div v-if="progress" class="flex items-center gap-2.5 pb-3 text-[13px] leading-5">
                <span class="shrink-0 text-ink-secondary">完成情况</span>
                <span class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                    <span class="block h-full rounded-full transition-[width] duration-300 ease-standard"
                        :class="progress.percent >= 100 ? 'bg-success' : 'bg-primary'" :style="{ width: `${progress.percent}%` }"></span>
                </span>
                <span class="shrink-0 font-medium tabular-nums" :class="progress.percent >= 100 ? 'text-success' : 'text-ink'"
                    :aria-label="`已完成 ${progress.done}，共 ${progress.total}`">{{ progress.done }}/{{ progress.total }}</span>
            </div>
            <div class="grid auto-cols-fr grid-flow-col gap-2 border-t border-line">
                <button v-for="step in steps" :key="step.procsty" type="button" :disabled="!step.canView"
                    :aria-label="`${step.canView ? '查看' : ''}${step.label}，${step.text}`"
                    class="group flex min-h-11 min-w-0 items-center gap-1.5 whitespace-nowrap text-left text-[13px] disabled:cursor-default"
                    @click="emit('view', item, step.procsty)">
                    <svg viewBox="0 0 16 16" class="h-4 w-4 shrink-0" :class="step.tone.icon" aria-hidden="true">
                        <circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.6" :fill="step.tone.mark ? 'currentColor' : 'none'" />
                        <path v-if="step.tone.half" d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor" />
                        <path v-if="step.tone.mark" :d="step.tone.mark" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="font-medium text-ink-secondary">{{ step.label }}</span>
                    <span class="truncate" :class="step.tone.text">{{ step.text }}</span>
                    <ChevronRight v-if="step.canView" aria-hidden="true"
                        class="-ml-1 h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
            </div>
            <button v-if="canLaunch" type="button" @click="emit('launch', item)"
                class="mb-3.5 mt-0.5 h-11 w-full rounded-xl bg-primary-soft text-[15px] font-semibold text-primary-strong transition duration-150 hover:bg-primary-tint active:scale-[0.98] active:bg-primary-tint">
                发起任务单
            </button>
        </div>
    </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useAvatars } from '@/hooks/useAvatars'
import { isLaunching } from '@/hooks/useLaunching'
import {
    assigneeText, daysToDue, finishProgress, formatDay, getStateText, isMemo, isVoid,
    PROC_FINISH, PROC_PLAN, PROC_TASK,
} from '@/utils/eventRecord'
import { ChevronRight } from 'lucide-vue-next'

const props = defineProps({
    item: { type: Object, required: true },
    // 显示工作目标 / 具体事项
    detailed: { type: Boolean, default: false },
    // 所在页面的人员姓名：与卡片人员一致时不再重复显示
    owner: { type: String, default: '' },
})
const emit = defineEmits(['edit', 'launch', 'view'])

const memo = computed(() => isMemo(props.item))
const names = computed(() => assigneeText(props.item).split(/[,，、]/).map((name) => name.trim()).filter(Boolean))
// 列表里三人及以上缩写为「某某等 N 人」，人员记录页显示全部姓名
const assignee = computed(() => (!props.detailed && names.value.length > 2 ? `${names.value[0]}等${names.value.length}人` : names.value.join('、')))
const showAssignee = computed(() => Boolean(assignee.value) && assignee.value !== props.owner)
const dueText = computed(() => (!memo.value && props.item.findat ? `${formatDay(props.item.findat)}截止` : ''))

// 头像地址失效时回退到默认头像
const { getAvatar } = useAvatars()
const brokenAvatar = ref('')
const avatarSrc = computed(() => {
    const url = getAvatar(props.item)
    return url && url !== brokenAvatar.value ? url : defaultAvatar
})
const detailText = computed(() => (memo.value ? props.item.kpistyitem : props.item.eventobj))
// 刚登记或刚发起、流程系统还没同步：显示「发起中」，不显示发起按钮
const launching = computed(() => isLaunching(props.item))
const canLaunch = computed(() => !memo.value && props.item.state === 'C' && !launching.value)

const progress = computed(() => finishProgress(props.item))

const GRAY = 'bg-line text-ink-secondary'

const tag = computed(() => {
    const { item } = props
    if (memo.value) {
        const kpisty = Number(item.kpisty)
        // 负向用琥珀色：与逾期的红色区分，也不与可点击的蓝色混淆
        const kindCls = kpisty === 1 ? 'bg-success-soft text-success' : kpisty === -1 ? 'bg-warning-soft text-warning' : GRAY
        return item.kpistytxt ? { text: item.kpistytxt, cls: kindCls } : null
    }
    if (isVoid(item)) return { text: '作废', cls: GRAY }
    if (launching.value) return { text: '发起中', cls: 'bg-primary-soft text-primary-strong' }
    // 期限标签只在逾期时显示
    const days = daysToDue(item)
    return days !== null && days < 0 ? { text: `已逾期 ${-days} 天`, cls: 'bg-danger-soft text-error' } : null
})

const metaText = computed(() => {
    const { logstytxt, creusrnam, credat } = props.item
    return `${logstytxt || '备忘录'} · ${[creusrnam, `${formatDay(credat)}记录`].filter(Boolean).join(' ')}`
})

// 状态图标：空心圈=未发起，半圆=进行中，叉=失败 / 作废，勾=已完成 / 已有结论；不只靠颜色区分
const CROSS = 'M6 6l4 4M10 6l-4 4'
const CHECK = 'M5.2 8.2 7.2 10.2 10.9 6.2'
const NOT_STARTED = { text: 'text-ink-muted', icon: 'text-[#B9BBC2]' }
const TONES = {
    C: { text: 'text-primary-text', icon: 'text-primary' },
    B: { text: 'text-primary-text', icon: 'text-primary', half: true },
    F: { text: 'text-error', icon: 'text-error', mark: CROSS },
    X: { text: 'text-ink-muted', icon: 'text-ink-muted', mark: CROSS },
}
const DONE = { text: 'text-success', icon: 'text-success', mark: CHECK }

// 左侧固定显示任务单；右侧方案和完成报告只显示一个，需要提报方案的只显示方案
// 方案、完成报告仅创建未发起时按「未发起」处理
const steps = computed(() => {
    const { item } = props
    return [
        { procsty: PROC_TASK, label: '任务单', state: item.state },
        item.submitflg === 'Y'
            ? { procsty: PROC_PLAN, label: '方案', state: item.wkstate }
            : { procsty: PROC_FINISH, label: '完成报告', state: item.finstate },
    ].map(({ procsty, label, state }) => {
        const waiting = procsty === PROC_TASK && state === 'C'
        const canView = Boolean(state) && state !== 'C'
        const started = canView || waiting
        return { procsty, label, canView, started, text: started ? getStateText(state) : '未发起', tone: started ? (TONES[state] ?? DONE) : NOT_STARTED }
    })
})
</script>
