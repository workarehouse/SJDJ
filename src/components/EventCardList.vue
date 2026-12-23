<template>
    <!-- 首次加载占位 -->
    <div v-if="loading && !records.length" :class="GRID" aria-busy="true" aria-label="加载中">
        <div v-for="i in 3" :key="i" class="flex flex-col gap-3 rounded-card bg-white px-4 py-4 shadow-card">
            <div class="h-5 w-1/3 animate-pulse rounded bg-slate-200/80"></div>
            <div class="h-4 w-11/12 animate-pulse rounded-full bg-slate-200/80"></div>
            <div class="h-3 w-1/2 animate-pulse rounded-full bg-slate-100"></div>
            <div class="h-10 animate-pulse rounded bg-slate-100"></div>
        </div>
    </div>

    <div v-else-if="records.length" :class="GRID">
        <!-- 同一事项下达给多人时后端可能返回相同 id，key 拼上序号避免重复 -->
        <EventCard v-for="(item, index) in records" :key="`${item.id}-${index}`" :item="item" :detailed="detailed"
            @edit="onEdit" @launch="flow.askLaunch" @view="flow.view" />
    </div>

    <div v-else class="flex flex-col items-center gap-2 rounded-card bg-white px-4 py-10 text-center shadow-card">
        <ClipboardList class="h-7 w-7 text-ink-muted/60" aria-hidden="true" />
        <p class="text-[15px] text-ink-secondary">{{ failed ? '加载失败，请检查网络后重试' : filtered ? '没有符合条件的事项' : '暂无事项' }}</p>
        <button v-if="failed || filtered" type="button" class="h-11 px-3 text-[15px] font-medium text-primary-text"
            @click="emit(failed ? 'retry' : 'reset')">
            {{ failed ? '重新加载' : '清除筛选条件' }}
        </button>
    </div>

    <BpmDialogs :flow="flow" />
</template>

<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import BpmDialogs from '@/components/BpmDialogs.vue'
import EventCard from '@/components/EventCard.vue'
import { useAvatars } from '@/hooks/useAvatars'
import { useBpmFlow } from '@/hooks/useBpmFlow'
import { ClipboardList } from 'lucide-vue-next'

const props = defineProps({
    records: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    failed: { type: Boolean, default: false },
    // 当前是否带筛选条件，决定空列表的提示
    filtered: { type: Boolean, default: false },
    detailed: { type: Boolean, default: false },
})
const emit = defineEmits(['reset', 'retry', 'refresh'])

const GRID = 'grid gap-3 md:grid-cols-[repeat(auto-fill,minmax(330px,1fr))] md:gap-4'

const { loadAvatars } = useAvatars()
watch(() => props.records, loadAvatars, { immediate: true })

const router = useRouter()
const flow = useBpmFlow(() => emit('refresh'))

// 直接传递完整数据，编辑页不再单独请求
const onEdit = (item) => {
    router.push({ path: '/memo-edit', query: { id: item.id, data: encodeURIComponent(JSON.stringify(item)) } })
}
</script>
