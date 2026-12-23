<template>
    <div class="flex flex-col gap-3">
        <div class="flex h-[46px] items-center gap-2 rounded-lg bg-white pl-3.5 shadow-card focus-within:ring-2 focus-within:ring-primary/20 md:w-[420px]">
            <Search class="h-[18px] w-[18px] shrink-0 text-ink-muted" aria-hidden="true" />
            <input v-model="keyword" type="text" inputmode="search" aria-label="搜索人员" placeholder="搜索人员" autocomplete="off"
                class="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-ink placeholder:text-ink-muted focus:ring-0"
                @input="onInput" @keydown.enter="search" @focus="isFocused = true" @blur="isFocused = false" />
            <button v-if="keyword" type="button" aria-label="清空搜索" @click="setKeyword('')"
                class="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted">
                <CircleX class="h-4 w-4" aria-hidden="true" />
            </button>
        </div>

        <!-- 最近搜索：点进搜索框时显示 -->
        <div v-if="isFocused && !keyword && history.length" class="flex flex-wrap items-center gap-2" @mousedown.prevent>
            <button v-for="term in history" :key="term" type="button" @click="setKeyword(term)"
                class="h-9 rounded-lg bg-white px-3 text-sm text-ink shadow-card active:bg-black/[0.04]">{{ term }}</button>
            <button type="button" class="h-9 px-2 text-[13px] text-ink-muted" @click="clearHistory">清除记录</button>
        </div>

        <p class="mt-1.5 text-[13px] font-semibold leading-[18px] text-ink-muted">
            {{ keyword.trim() ? '搜索结果' : '最近人员' }}
        </p>

        <div v-if="list.length"
            class="overflow-hidden rounded-card bg-white shadow-card md:grid md:grid-cols-[repeat(auto-fill,minmax(330px,1fr))] md:gap-3 md:overflow-visible md:bg-transparent md:shadow-none">
            <button v-for="person in list" :key="person.acct" type="button" @click="emit('select', person)"
                class="flex min-h-[64px] w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left transition-colors last:border-b-0 hover:bg-[#FAFAFB] active:bg-black/[0.04] md:rounded-card md:border-0 md:bg-white md:shadow-card">
                <img :src="person.avatar || defaultAvatar" alt="" class="h-[42px] w-[42px] shrink-0 rounded-lg object-cover" />
                <span class="min-w-0 flex-1">
                    <span class="block truncate text-base font-medium leading-[22px] text-ink">{{ person.usrnam }}</span>
                    <span class="block truncate text-[13px] leading-[18px] text-ink-muted">{{ person.postnam }}</span>
                </span>
                <ChevronRight class="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            </button>
        </div>
        <div v-else-if="isLoading" class="rounded-card bg-white shadow-card" aria-busy="true">
            <div v-for="i in 3" :key="i" class="flex min-h-[64px] items-center gap-3 px-4">
                <div class="h-[42px] w-[42px] animate-pulse rounded-lg bg-slate-200/80"></div>
                <div class="h-3.5 w-1/3 animate-pulse rounded-full bg-slate-200/80"></div>
            </div>
        </div>
        <p v-else class="rounded-card bg-white px-4 py-8 text-center text-[15px] text-ink-secondary shadow-card">
            {{ keyword.trim() ? '没有找到这个人，请换个姓名试试' : '暂无最近人员，可直接搜索姓名' }}
        </p>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useUserSearch } from '@/hooks/useUserSearch'
import { ChevronRight, CircleX, Search } from 'lucide-vue-next'

const props = defineProps({
    recent: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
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
    history.value = [kw, ...history.value.filter(term => term !== kw)].slice(0, 8)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}
const clearHistory = () => {
    history.value = []
    localStorage.removeItem(HISTORY_KEY)
}

const isFocused = ref(false)
const { keyword, results, isSearching, onInput, search, setKeyword } = useUserSearch(saveHistory)

const list = computed(() => (keyword.value.trim() ? results.value : props.recent))
const isLoading = computed(() => (keyword.value.trim() ? isSearching.value : props.loading))
</script>
