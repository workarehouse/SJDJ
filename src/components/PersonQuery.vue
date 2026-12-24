<template>
    <!-- 电脑端用 contents 让搜索框与页面标题排在同一行 -->
    <div class="md:contents">
        <div class="sticky top-[calc(var(--pull-offset)*-1)] z-20 bg-page/95 pb-1 pt-2 backdrop-blur-xl md:contents">
            <SearchField v-model="keyword" placeholder="搜索人员" class="mx-4 md:mx-0 md:ml-auto md:w-[380px]"
                @input="onInput" @search="search" @clear="setKeyword('')" @focus="isFocused = true" @blur="isFocused = false" />
        </div>

        <!-- 点列表时不让搜索框先失焦：否则「最近搜索」收起、列表上移，会点不中 -->
        <div class="px-4 pb-6 pt-2 md:mt-4 md:w-full md:p-0" @mousedown.prevent>
            <!-- 最近搜索：点进搜索框时显示 -->
            <div v-if="isFocused && !keyword && history.length" class="mb-3 flex animate-rise flex-wrap items-center gap-2">
                <button v-for="term in history" :key="term" type="button" @click="setKeyword(term)"
                    class="h-9 rounded-full bg-white px-3.5 text-sm text-ink active:bg-black/[0.04]">{{ term }}</button>
                <button type="button" class="h-9 px-2 text-[13px] text-ink-muted" @click="clearHistory">清除记录</button>
            </div>

            <h2 class="mb-2 ml-4 text-[13px] font-medium leading-[18px] text-ink-muted md:ml-0">
                {{ keyword.trim() ? '搜索结果' : '最近人员' }}
            </h2>

            <div v-if="list.length"
                class="animate-rise overflow-hidden rounded-card bg-white md:grid md:grid-cols-[repeat(auto-fill,minmax(330px,1fr))] md:gap-3 md:overflow-visible md:bg-transparent">
                <button v-for="person in list" :key="person.acct" type="button" @click="emit('select', person)"
                    class="group flex w-full items-center gap-3 pl-4 text-left transition-colors hover:bg-[#FAFAFB] focus-visible:-outline-offset-2 active:bg-black/[0.04] md:rounded-card md:bg-white">
                    <img :src="person.avatar || defaultAvatar" alt="" class="h-10 w-10 shrink-0 rounded-full object-cover" />
                    <!-- 分隔线从文字处开始，不压头像 -->
                    <span class="flex min-h-16 min-w-0 flex-1 items-center gap-2 border-t border-line py-2 pr-3.5 group-first:border-t-0 md:border-t-0">
                        <span class="min-w-0 flex-1">
                            <span class="block truncate text-base font-medium leading-[22px] text-ink">{{ person.usrnam }}</span>
                            <span class="block truncate text-[13px] leading-[18px] text-ink-muted">{{ person.postnam }}</span>
                        </span>
                        <ChevronRight class="h-4 w-4 shrink-0 text-[#A3A5AC]" aria-hidden="true" />
                    </span>
                </button>
            </div>
            <div v-else-if="isLoading" class="rounded-card bg-white" aria-busy="true">
                <div v-for="i in 3" :key="i" class="flex min-h-16 items-center gap-3 px-4">
                    <div class="h-10 w-10 animate-pulse rounded-full bg-slate-200/80"></div>
                    <div class="h-3.5 w-1/3 animate-pulse rounded-full bg-slate-200/80"></div>
                </div>
            </div>
            <p v-else class="px-4 py-10 text-center text-[15px] text-ink-secondary">
                {{ keyword.trim() ? (isFailed ? '搜索失败，请重试' : '没有找到这个人，请换个姓名试试') : '暂无最近人员，可直接搜索姓名' }}
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import SearchField from '@/components/SearchField.vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useUserSearch } from '@/hooks/useUserSearch'
import { ChevronRight } from 'lucide-vue-next'

const props = defineProps({
    recent: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    // 重新加载最近人员，返回是否成功
    reloadRecent: { type: Function, required: true },
})
const emit = defineEmits(['select'])

// 最近搜索（最多 8 条，与原搜索页共用同一份记录）
const HISTORY_KEY = 'search_history'
const readHistory = () => {
    try {
        const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
        return Array.isArray(list) ? list : []
    } catch {
        return []
    }
}
const history = ref(readHistory())
const saveHistory = (kw) => {
    // 边输边搜会留下「周」「周明」这类中间词，只保留最后完整的
    history.value = [kw, ...history.value.filter(term => !kw.startsWith(term))].slice(0, 8)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}
const clearHistory = () => {
    history.value = []
    localStorage.removeItem(HISTORY_KEY)
}

const isFocused = ref(false)
const { keyword, results, isSearching, isFailed, onInput, search, refresh: refreshResults, setKeyword } = useUserSearch(saveHistory)

const list = computed(() => (keyword.value.trim() ? results.value : props.recent))
const isLoading = computed(() => (keyword.value.trim() ? isSearching.value : props.loading))

// 供查询页下拉刷新调用：有关键字时重新搜索，否则刷新最近人员
defineExpose({ refresh: () => (keyword.value.trim() ? refreshResults() : props.reloadRecent()) })
</script>
