<template>
    <!-- 发起前核对 -->
    <AppSheet v-model:show="flow.showConfirm" label="确认发起任务单" :locked="flow.launching">
        <h2 class="text-xl font-semibold text-ink">确认发起任务单？</h2>
        <p class="text-[15px] text-ink-secondary">发起后将进入审批流程，请先核对以下信息。</p>
        <SummaryList v-if="flow.target" :rows="rows" />
        <div class="grid grid-cols-2 gap-2.5">
            <button type="button" :disabled="flow.launching"
                class="h-12 rounded-lg bg-[#F2F3F5] text-base font-semibold text-ink transition-colors hover:bg-[#E8E9EB] disabled:opacity-60"
                @click="flow.showConfirm = false">
                再看看
            </button>
            <button type="button" :disabled="flow.launching"
                class="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white transition-colors hover:bg-primary-text disabled:opacity-60"
                @click="flow.launch()">
                <LoaderCircle v-if="flow.launching" class="h-4 w-4 animate-spin" aria-hidden="true" />
                {{ flow.launching ? '发起中…' : '确认发起' }}
            </button>
        </div>
    </AppSheet>

    <!-- 查看流程时的页面级加载遮罩 -->
    <div v-if="flow.openingId" class="fixed inset-0 z-50 flex items-center justify-center bg-black/15 backdrop-blur-[1px]">
        <div role="status" class="flex flex-col items-center gap-3 rounded-card bg-white px-5 py-4 shadow-lg">
            <LoaderCircle class="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
            <p class="text-xs font-medium text-ink-secondary">跳转流程中…</p>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import AppSheet from '@/components/AppSheet.vue'
import SummaryList from '@/components/SummaryList.vue'
import { assigneeText, formatDayWithWeek } from '@/utils/eventRecord'
import { LoaderCircle } from 'lucide-vue-next'

const props = defineProps({ flow: { type: Object, required: true } })

const rows = computed(() => {
    const item = props.flow.target
    return [
        { label: '主责人', value: assigneeText(item) || '—' },
        { label: '工作内容', value: item.eventmsg },
        { label: '截止日期', value: formatDayWithWeek(item.findat) || '—' },
    ]
})
</script>
