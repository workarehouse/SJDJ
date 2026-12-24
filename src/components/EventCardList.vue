<template>
    <!-- 首次加载占位 -->
    <div v-if="loading && !records.length" :class="GRID" aria-busy="true" aria-label="加载中">
        <div v-for="i in 3" :key="i" class="flex flex-col gap-3 rounded-card bg-white p-4">
            <div class="h-4 w-11/12 animate-pulse rounded-full bg-slate-200/80"></div>
            <div class="flex items-center gap-2">
                <div class="h-6 w-6 animate-pulse rounded-full bg-slate-200/80"></div>
                <div class="h-3 w-1/3 animate-pulse rounded-full bg-slate-100"></div>
            </div>
            <div class="h-8 animate-pulse rounded-lg bg-slate-100"></div>
        </div>
    </div>

    <!-- 换条件重新查询时旧内容变淡；稍等再变，网络快时不闪 -->
    <div v-else-if="records.length" :class="[GRID, 'transition-opacity duration-200', loading ? 'opacity-50 delay-300' : '']" :aria-busy="loading">
        <!-- 同一事项下达给多人时后端可能返回相同 id，key 拼上序号避免重复；前几张依次出现 -->
        <EventCard v-for="(item, index) in records" :key="`${item.id}-${index}`" :item="item" :detailed="detailed" :owner="owner"
            class="animate-rise" :style="{ animationDelay: `${Math.min(index, 6) * 30}ms` }"
            @edit="onEdit" @launch="flow.askLaunch" @view="flow.view" />
    </div>

    <div v-else class="flex animate-rise flex-col items-center gap-1 px-4 py-16 text-center">
        <ClipboardList class="mb-2 h-8 w-8 text-ink-muted/60" aria-hidden="true" />
        <p class="text-[17px] font-semibold text-ink">{{ failed ? '加载失败' : filtered ? '没有符合条件的事项' : '暂无事项' }}</p>
        <p v-if="failed || filtered" class="text-sm text-ink-secondary">{{ failed ? '请检查网络后重试' : '换个关键字，或放宽筛选范围' }}</p>
        <button v-if="failed || filtered" type="button"
            class="mt-3 h-11 rounded-xl bg-primary-soft px-5 text-[15px] font-semibold text-primary-strong transition-colors hover:bg-primary-tint active:bg-primary-tint"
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
    // 人员记录页的人员姓名，卡片内不再重复显示
    owner: { type: String, default: '' },
})
const emit = defineEmits(['reset', 'retry', 'refresh'])

const GRID = 'grid grid-cols-1 gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(330px,1fr))] md:gap-4'

const { loadAvatars } = useAvatars()
watch(() => props.records, loadAvatars, { immediate: true })

const router = useRouter()
const flow = useBpmFlow(() => emit('refresh'))

// 直接传递完整数据，编辑页不再单独请求
const onEdit = (item) => {
    router.push({ path: '/memo-edit', query: { id: item.id, data: encodeURIComponent(JSON.stringify(item)) } })
}
</script>
