<template>
    <AppSheet v-model:show="show" label="选择人员" tall>
        <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-ink">选择人员</h2>
            <button type="button" class="-mr-2 h-11 px-2 text-[15px] font-medium text-primary-text" @click="show = false">
                取消
            </button>
        </div>

        <div class="flex h-11 shrink-0 items-center gap-2 rounded-lg bg-page pl-3 focus-within:ring-2 focus-within:ring-primary/20">
            <Search class="h-[18px] w-[18px] shrink-0 text-ink-muted" aria-hidden="true" />
            <input v-model="keyword" type="text" inputmode="search" aria-label="搜索人员" placeholder="搜索姓名"
                autocomplete="off"
                class="h-10 min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-ink placeholder:text-ink-muted focus:ring-0"
                @input="onInput" @keydown.enter.prevent="search" />
            <button v-if="keyword" type="button" aria-label="清空搜索" @click="setKeyword('')"
                class="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted">
                <CircleX class="h-4 w-4" aria-hidden="true" />
            </button>
        </div>

        <!-- 已选人员：点一下移除 -->
        <div v-if="picked.length" class="flex max-h-[104px] shrink-0 flex-wrap gap-2 overflow-y-auto">
            <button v-for="person in picked" :key="person.acct" type="button" :aria-label="`移除${person.usrnam}`"
                class="flex h-11 items-center gap-1.5 rounded-lg bg-primary-soft pl-1.5 pr-3 text-[15px] font-medium text-primary-text"
                @click="toggle(person)">
                <img :src="person.avatar || defaultAvatar" alt="" class="h-7 w-7 rounded-full object-cover" />
                {{ person.usrnam }}
                <X class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
        </div>

        <p class="text-[13px] leading-[18px] text-ink-muted">{{ listTitle }}</p>

        <div class="-mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <template v-if="isLoading">
                <div v-for="i in 5" :key="i" class="flex min-h-[60px] items-center gap-3 px-1">
                    <div class="h-10 w-10 animate-pulse rounded-full bg-slate-200/80"></div>
                    <div class="h-3.5 w-1/3 animate-pulse rounded-full bg-slate-200/80"></div>
                </div>
            </template>
            <template v-else>
                <button v-for="person in list" :key="person.acct" type="button" role="checkbox"
                    :aria-checked="isPicked(person)"
                    class="flex min-h-[60px] w-full items-center gap-3 border-b border-line px-1 py-2 text-left transition-colors hover:bg-black/[0.02] active:bg-black/[0.04]"
                    @click="toggle(person)">
                    <img :src="person.avatar || defaultAvatar" alt="" class="h-10 w-10 shrink-0 rounded-full object-cover" />
                    <span class="min-w-0 flex-1">
                        <span class="block truncate text-base font-medium leading-[22px] text-ink">{{ person.usrnam }}</span>
                        <span class="block truncate text-[13px] leading-[18px] text-ink-muted">{{ person.postnam }}</span>
                    </span>
                    <span class="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border"
                        :class="isPicked(person) ? 'border-primary bg-primary text-white' : 'border-[#B8BBC2]'" aria-hidden="true">
                        <Check v-if="isPicked(person)" class="h-3.5 w-3.5" :stroke-width="3" />
                    </span>
                </button>
                <p v-if="!list.length" class="py-10 text-center text-[15px] text-ink-secondary">
                    {{ keyword.trim() ? '没有找到这个人，请换个姓名试试' : '暂无下属人员，可直接搜索其他同事' }}
                </p>
            </template>
        </div>

        <button type="button"
            class="h-12 shrink-0 rounded-lg bg-primary text-base font-semibold text-white transition-colors hover:bg-primary-text active:bg-primary-text"
            @click="onConfirm">
            {{ picked.length ? `确定（已选 ${picked.length} 人）` : '确定' }}
        </button>
    </AppSheet>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import dayjs from 'dayjs'
import http from '@/utils/http'
import AppSheet from '@/components/AppSheet.vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useUserSearch } from '@/hooks/useUserSearch'
import { Check, CircleX, Search, X } from 'lucide-vue-next'

const show = defineModel('show', { type: Boolean, default: false })
const props = defineProps({ selected: { type: Array, default: () => [] } })
const emit = defineEmits(['confirm'])

const picked = ref([])
const isPicked = person => picked.value.some(p => p.acct === person.acct)
const toggle = (person) => {
    picked.value = isPicked(person) ? picked.value.filter(p => p.acct !== person.acct) : [...picked.value, person]
}

const { keyword, results, isSearching, onInput, search, setKeyword } = useUserSearch()

// 我的下属
const members = ref([])
const isLoadingMembers = ref(false)
const fetchMembers = async () => {
    isLoadingMembers.value = true
    try {
        const bdat = dayjs().subtract(1, 'month').format('YYYY-MM-DD')
        const edat = dayjs().format('YYYY-MM-DD')
        members.value = (await http.post('/qw/findmyusers', { qryflg: 1, bdat, edat })) ?? []
    } catch {
        // 失败提示由 http 统一弹出
    } finally {
        isLoadingMembers.value = false
    }
}

const list = computed(() => (keyword.value.trim() ? results.value : members.value))
const isLoading = computed(() => (keyword.value.trim() ? isSearching.value : isLoadingMembers.value))
const listTitle = computed(() => {
    if (!keyword.value.trim()) return '我的下属，其他同事可直接搜索'
    return isSearching.value ? '搜索中…' : `搜索结果 ${results.value.length} 人`
})

// 每次打开都从当前已选开始，取消时不影响表单
watch(show, (visible) => {
    if (!visible) return
    picked.value = [...props.selected]
    setKeyword('')
    if (!members.value.length) fetchMembers()
})

const onConfirm = () => {
    emit('confirm', picked.value)
    show.value = false
}
</script>
