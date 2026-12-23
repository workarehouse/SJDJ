<template>
    <div class="flex flex-col gap-2.5">
        <div class="flex items-center gap-2">
            <span class="text-[15px] font-medium" :class="error ? 'text-error' : 'text-ink'">人员<span
                    class="ml-0.5 text-danger">*</span></span>
            <span class="text-[13px] text-ink-muted">{{ people.length ? `已选 ${people.length} 人` : '可多选' }}</span>
            <button type="button" class="-my-2.5 -mr-2 ml-auto flex h-11 items-center px-2 text-sm font-medium text-primary-text"
                @click="showPicker = true">
                更多人员
                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
        </div>

        <div v-if="loading && !chips.length" class="grid grid-cols-4 gap-2 md:flex">
            <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-lg bg-page md:h-12 md:w-24"></div>
        </div>
        <!-- 已选人员 + 最近人员：点一下选中，再点取消 -->
        <div v-else-if="chips.length" class="grid grid-cols-4 gap-2 md:flex md:flex-wrap">
            <button v-for="person in chips" :key="person.acct" type="button" :aria-pressed="isPicked(person)"
                class="relative flex h-20 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1 text-[15px] font-medium transition-colors duration-150 md:h-12 md:flex-row md:gap-2 md:pl-2 md:pr-3.5"
                :class="isPicked(person) ? 'border-primary bg-primary-soft text-primary-text' : 'border-[#E6E7EA] bg-white text-ink hover:bg-black/[0.02]'"
                @click="toggle(person)">
                <img :src="person.avatar || defaultAvatar" alt="" class="h-10 w-10 shrink-0 rounded-full object-cover md:h-8 md:w-8" />
                <span class="max-w-full truncate leading-[22px] md:max-w-[8em]">{{ person.usrnam }}</span>
                <span v-if="isPicked(person)" aria-hidden="true"
                    class="absolute right-1 top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white bg-primary text-white md:-right-[7px] md:-top-[7px]">
                    <Check class="h-2.5 w-2.5" :stroke-width="4" />
                </span>
            </button>
        </div>
        <button v-else type="button"
            class="flex h-12 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#C4C6CC] text-[15px] font-medium text-primary-text"
            @click="showPicker = true">
            <UserPlus class="h-[18px] w-[18px]" aria-hidden="true" />
            选择人员
        </button>

        <p v-if="error" role="alert" class="text-[13px] leading-[18px] text-error">{{ error }}</p>

        <PeoplePicker v-model:show="showPicker" :selected="people" @confirm="people = $event" />
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import PeoplePicker from '@/components/PeoplePicker.vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { Check, ChevronRight, UserPlus } from 'lucide-vue-next'

const people = defineModel({ type: Array, default: () => [] })
const props = defineProps({
    recent: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
})

const showPicker = ref(false)
const isDesktop = useIsDesktop()

const isPicked = person => people.value.some(p => p.acct === person.acct)
const toggle = (person) => {
    people.value = isPicked(person) ? people.value.filter(p => p.acct !== person.acct) : [...people.value, person]
}

// 不在最近人员里的已选人员排在前面，保证选了谁都看得见
const chips = computed(() => {
    const recent = props.recent.slice(0, isDesktop.value ? 6 : 4)
    const others = people.value.filter(p => !recent.some(r => r.acct === p.acct))
    return [...others, ...recent]
})
</script>
