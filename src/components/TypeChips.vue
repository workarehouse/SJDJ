<template>
    <!-- 点击区高 44px，外观为 32px 胶囊；屏幕过窄时可横向滑动 -->
    <div role="group" aria-label="记录类型" class="flex min-w-0 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button v-for="tab in tabs" :key="tab.value" type="button" :aria-pressed="active === tab.value"
            class="group flex h-11 shrink-0 items-center rounded-full focus-visible:-outline-offset-2" @click="active = tab.value">
            <span class="flex h-8 items-center gap-1 rounded-full px-3 text-sm transition-colors duration-200 md:h-9 md:px-4"
                :class="active === tab.value ? 'bg-primary-tint font-semibold text-primary-strong' : 'bg-white font-medium text-ink-secondary group-hover:text-ink'">
                {{ tab.label }}<span class="text-[13px] tabular-nums">{{ tab.count }}</span>
            </span>
        </button>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { isMemo, isSupervise } from '@/utils/eventRecord'

// all=全部 1=督办 2=备忘录
const active = defineModel({ type: String, default: 'all' })
const props = defineProps({ records: { type: Array, required: true } })

const tabs = computed(() => [
    { value: 'all', label: '全部', count: props.records.length },
    { value: '1', label: '督办', count: props.records.filter(isSupervise).length },
    { value: '2', label: '备忘录', count: props.records.filter(isMemo).length },
])
</script>
