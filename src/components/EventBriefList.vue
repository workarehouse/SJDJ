<template>
    <!-- 电脑端用 contents 让搜索框与页面标题排在同一行 -->
    <div class="md:contents">
        <!-- 手机：搜索和筛选吸顶 -->
        <div class="sticky top-[calc(var(--pull-offset)*-1)] z-20 bg-page/95 pb-1 pt-2 backdrop-blur-xl md:contents">
            <SearchField v-model="keyword" placeholder="搜索事项内容" class="mx-4 md:mx-0 md:ml-auto md:w-[380px]"
                @input="fetchLater" @search="fetchRecords" @clear="clearKeyword" />

            <div class="flex items-center gap-1.5 px-4 pt-0.5 md:mb-3 md:mt-3 md:w-full md:px-0">
                <!-- 查询范围 -->
                <Listbox v-model="searchflg" as="div" class="relative shrink-0" @update:model-value="fetchRecords">
                    <ListboxButton class="group flex h-11 items-center rounded-full" :aria-label="`查询范围：${searchflgLabel}`">
                        <span class="flex h-8 items-center gap-1 rounded-full bg-white pl-3 pr-2.5 text-sm font-medium text-ink md:h-9 md:pl-4 md:pr-3">
                            {{ searchflgLabel }}
                            <ChevronDown class="h-3.5 w-3.5 text-ink-secondary transition-transform duration-200 group-aria-expanded:rotate-180" aria-hidden="true" />
                        </span>
                    </ListboxButton>
                    <Transition enter-active-class="transition duration-200 ease-standard" enter-from-class="scale-95 opacity-0"
                        leave-active-class="transition duration-100 ease-in" leave-to-class="scale-95 opacity-0">
                        <ListboxOptions class="absolute left-0 top-full z-10 w-[196px] origin-top-left divide-y divide-line overflow-hidden rounded-[14px] bg-white shadow-menu outline-none">
                            <ListboxOption v-for="opt in searchflgOptions" :key="opt.value" v-slot="{ active, selected }" :value="opt.value" as="template">
                                <li class="flex h-[46px] cursor-pointer items-center justify-between px-4 text-base transition-colors"
                                    :class="[selected ? 'font-semibold text-primary-text' : 'text-ink', active ? 'bg-page' : '']">
                                    {{ opt.label }}
                                    <Check v-if="selected" class="h-[18px] w-[18px]" aria-hidden="true" />
                                </li>
                            </ListboxOption>
                        </ListboxOptions>
                    </Transition>
                </Listbox>
                <span class="mx-0.5 h-[18px] w-px shrink-0 bg-[#D3D5DA]" aria-hidden="true"></span>
                <TypeChips v-model="activeType" :records="records" />
                <!-- BPM 同步：仅指定账号可见；手机只显示图标 -->
                <button v-if="showBpmSync" type="button" :disabled="isSyncing" :aria-busy="isSyncing" aria-label="BPM同步" title="BPM同步"
                    class="group ml-auto flex h-11 shrink-0 items-center rounded-full disabled:opacity-60" @click="syncBpm">
                    <span class="flex h-8 w-8 items-center justify-center gap-1.5 rounded-full bg-white text-sm font-medium text-ink-secondary transition-colors duration-200 group-hover:text-ink md:h-9 md:w-auto md:px-4">
                        <RefreshCw class="h-4 w-4 md:h-3.5 md:w-3.5" :class="isSyncing ? 'animate-spin' : ''" aria-hidden="true" />
                        <span class="hidden md:inline">{{ isSyncing ? '同步中…' : 'BPM同步' }}</span>
                    </span>
                </button>
            </div>
        </div>

        <div class="px-4 pb-6 pt-1.5 md:w-full md:p-0">
            <EventCardList :records="filteredRecords" :loading="isLoading" :failed="isFailed" :filtered="isFiltered"
                @refresh="fetchRecords" @retry="fetchRecords" @reset="resetFilters" />
        </div>
    </div>
</template>

<script setup>
import { computed, onActivated, onMounted, ref } from 'vue'
import EventCardList from '@/components/EventCardList.vue'
import SearchField from '@/components/SearchField.vue'
import TypeChips from '@/components/TypeChips.vue'
import { useEventRecords } from '@/hooks/useEventRecords'
import { canSyncBpm } from '@/utils/currentUser'
import { isMemo, isSupervise } from '@/utils/eventRecord'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/vue'
import { Check, ChevronDown, RefreshCw } from 'lucide-vue-next'

const keyword = ref('')
const activeType = ref('all')

// 查询范围 searchflg：空=与我相关 1=我下达的 2=我考核的 3=我主责的
const searchflg = ref('')
const searchflgOptions = [
    { value: '', label: '与我相关' },
    { value: '1', label: '我下达' },
    { value: '2', label: '我考核' },
    { value: '3', label: '我主责' },
]
const searchflgLabel = computed(() => searchflgOptions.find(o => o.value === searchflg.value)?.label)

// acct 传空：查询当前用户相关的事项
const { records, isLoading, isFailed, fetchRecords, fetchLater, refresh } = useEventRecords(() => ({
    acct: '',
    bdat: '',
    edat: '',
    keyword: keyword.value.trim(),
    searchflg: searchflg.value,
}))

const clearKeyword = () => {
    keyword.value = ''
    fetchRecords()
}

const filteredRecords = computed(() => {
    if (activeType.value === 'all') return records.value
    return records.value.filter(activeType.value === '1' ? isSupervise : isMemo)
})

const isFiltered = computed(() => Boolean(keyword.value.trim() || searchflg.value || activeType.value !== 'all'))
const resetFilters = () => {
    keyword.value = ''
    searchflg.value = ''
    activeType.value = 'all'
    fetchRecords()
}

// BPM 同步：完成后刷新列表；同步较慢，超时放宽到 60 秒
const showBpmSync = canSyncBpm()
const isSyncing = ref(false)
const syncBpm = async () => {
    if (isSyncing.value) return
    isSyncing.value = true
    try {
        await http.post('/qw/syncbpmeventlogs', {}, { timeout: 60 * 1000 })
        Toast.success('BPM同步完成')
        fetchRecords()
    } catch {
        // 失败提示由 http 统一弹出
    } finally {
        isSyncing.value = false
    }
}

// 首次挂载时 keep-alive 也可能紧接着触发 activated，用此标记避免重复请求
let justMounted = false
onMounted(() => {
    fetchRecords()
    justMounted = true
    setTimeout(() => {
        justMounted = false
    })
})

// 首页被 keep-alive 缓存：从编辑页等返回时刷新列表
onActivated(() => {
    if (!justMounted) fetchRecords()
})

// 供查询页下拉刷新调用
defineExpose({ refresh })
</script>
