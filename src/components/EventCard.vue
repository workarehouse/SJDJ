<template>
    <article class="flex flex-col gap-2.5 rounded-card bg-white px-4 py-3.5 shadow-card transition-colors"
        :class="memo ? 'cursor-pointer hover:bg-[#FAFAFB] active:bg-[#FAFAFB]' : ''" @click="memo && emit('edit', item)">
        <!-- 期限 / 类别 + 人员 -->
        <div class="flex items-center gap-2">
            <span v-for="tag in tags" :key="tag.text" class="shrink-0 rounded px-2 py-0.5 text-[13px] font-semibold leading-5"
                :class="tag.cls">{{ tag.text }}</span>
            <span v-if="!memo && item.findat" class="shrink-0 text-[13px] text-ink-secondary">{{ formatDay(item.findat) }}截止</span>
            <span v-if="assignee" class="ml-auto flex min-w-0 items-center gap-1.5 text-sm font-semibold text-ink">
                <img :src="avatarSrc" alt="" class="h-6 w-6 shrink-0 rounded-full object-cover" @error="brokenAvatar = avatarSrc" />
                <span class="truncate" :title="assignee">{{ assignee }}</span>
            </span>
        </div>

        <p class="whitespace-pre-wrap break-words text-base leading-6" :class="isVoid(item) ? 'text-ink-muted line-through' : 'text-ink'">{{ item.eventmsg }}</p>

        <!-- 工作目标 / 具体事项：仅人员记录页显示 -->
        <p v-if="detailed && detailText"
            class="whitespace-pre-wrap break-words rounded-lg bg-page px-3 py-[9px] text-sm leading-[21px] text-ink"><span
                class="text-ink-muted">{{ memo ? '具体事项' : '工作目标' }}：</span>{{ detailText }}</p>

        <div class="mt-auto flex items-center justify-between gap-3 text-[13px] leading-[18px] text-ink-muted">
            <span class="min-w-0">{{ metaText }}</span>
            <button v-if="memo" type="button" @click.stop="emit('edit', item)"
                class="-my-3 -mr-2 flex h-11 shrink-0 items-center px-2 text-sm font-medium text-primary-text">
                编辑
                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button v-else-if="canLaunch" type="button" @click="emit('launch', item)"
                class="-my-2 hidden h-[38px] shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-text md:block">
                发起任务单
            </button>
        </div>

        <!-- 督办流程进度：已发起的可点开查看 -->
        <div v-if="!memo" class="grid auto-cols-fr grid-flow-col gap-2 border-t border-line pt-2.5">
            <button v-for="step in steps" :key="step.procsty" type="button" :disabled="!step.canView"
                :aria-label="`${step.canView ? '查看' : ''}${step.label}，${step.text}`"
                class="flex min-h-[44px] min-w-0 flex-col justify-center gap-0.5 text-left disabled:cursor-default"
                @click="emit('view', item, step.procsty)">
                <span class="text-sm font-medium leading-5" :class="step.started ? 'text-ink' : 'text-ink-muted'">{{ step.label }}</span>
                <span class="flex items-center gap-[5px] whitespace-nowrap text-[13px] leading-[18px]" :class="step.tone.text">
                    <span class="h-[7px] w-[7px] shrink-0 rounded-full border-[1.5px]" :class="step.tone.dot" aria-hidden="true"></span>
                    {{ step.text }}
                    <ChevronRight v-if="step.canView" class="-ml-1 h-3 w-3 shrink-0" aria-hidden="true" />
                </span>
            </button>
        </div>

        <button v-if="canLaunch" type="button" @click="emit('launch', item)"
            class="h-11 w-full rounded-lg bg-primary text-base font-semibold text-white transition-colors active:bg-primary-text md:hidden">
            发起任务单
        </button>
    </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useAvatars } from '@/hooks/useAvatars'
import {
    assigneeText, daysToDue, formatDay, getStateText, isMemo, isVoid,
    PROC_FINISH, PROC_PLAN, PROC_TASK,
} from '@/utils/eventRecord'
import { ChevronRight } from 'lucide-vue-next'

const props = defineProps({
    item: { type: Object, required: true },
    // 显示工作目标 / 具体事项
    detailed: { type: Boolean, default: false },
})
const emit = defineEmits(['edit', 'launch', 'view'])

const memo = computed(() => isMemo(props.item))
const assignee = computed(() => assigneeText(props.item))

// 头像地址失效时回退到默认头像
const { getAvatar } = useAvatars()
const brokenAvatar = ref('')
const avatarSrc = computed(() => {
    const url = getAvatar(props.item)
    return url && url !== brokenAvatar.value ? url : defaultAvatar
})
const detailText = computed(() => (memo.value ? props.item.kpistyitem : props.item.eventobj))
const canLaunch = computed(() => !memo.value && props.item.state === 'C')

const GRAY = 'bg-[#F2F3F5] text-ink-secondary'

const tags = computed(() => {
    const { item } = props
    if (memo.value) {
        const kpisty = Number(item.kpisty)
        const kindCls = kpisty === 1 ? 'bg-success-soft text-success' : kpisty === -1 ? 'bg-primary-soft text-primary-text' : GRAY
        return [{ text: item.logstytxt || '备忘录', cls: GRAY }, ...(item.kpistytxt ? [{ text: item.kpistytxt, cls: kindCls }] : [])]
    }
    if (isVoid(item)) return [{ text: '作废', cls: GRAY }]
    const days = daysToDue(item)
    if (days === null) return [{ text: item.logstytxt || '督办', cls: GRAY }]
    if (days < 0) return [{ text: `已逾期 ${-days} 天`, cls: 'bg-danger-soft text-error' }]
    if (days === 0) return [{ text: '今天到期', cls: 'bg-warning-soft text-warning' }]
    return [{ text: `剩 ${days} 天`, cls: days <= 3 ? 'bg-warning-soft text-warning' : 'bg-primary-soft text-primary-text' }]
})

const metaText = computed(() => {
    const { item } = props
    const created = [item.creusrnam, `${formatDay(item.credat)}${memo.value ? '记录' : '下达'}`].filter(Boolean).join(' ')
    return !memo.value && item.chckusrnam ? `${created} · 考核人 ${item.chckusrnam}` : created
})

const NOT_STARTED = { text: 'text-ink-muted', dot: 'border-[#C9CCD1] bg-[#C9CCD1]' }
const TONES = {
    C: { text: 'text-primary-text', dot: 'border-primary bg-white' },
    B: { text: 'text-primary-text', dot: 'border-primary bg-primary' },
    F: { text: 'text-error', dot: 'border-error bg-error' },
    X: { text: 'text-ink-muted', dot: 'border-ink-muted bg-ink-muted' },
}
const DONE = { text: 'text-success', dot: 'border-success bg-success' }

// 工作方案仅在需要提报时显示；方案、完成报告仅创建未发起时按「未发起」处理
const steps = computed(() => {
    const { item } = props
    const list = [{ procsty: PROC_TASK, label: '任务单', state: item.state }]
    if (item.submitflg === 'Y') list.push({ procsty: PROC_PLAN, label: '方案', state: item.wkstate })
    list.push({ procsty: PROC_FINISH, label: '完成报告', state: item.finstate })
    return list.map(({ procsty, label, state }) => {
        const waiting = procsty === PROC_TASK && state === 'C'
        const canView = Boolean(state) && state !== 'C'
        const started = canView || waiting
        return { procsty, label, canView, started, text: started ? getStateText(state) : '未发起', tone: started ? (TONES[state] ?? DONE) : NOT_STARTED }
    })
})
</script>
