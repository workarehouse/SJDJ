<template>
    <div class="flex flex-col gap-2.5">
        <div class="flex items-baseline justify-between">
            <span class="field-label">请选择人员</span>
            <span v-if="people.length" class="text-[13px] leading-5 text-primary-text">已选 {{ people.length }} 人</span>
        </div>

        <div v-if="loading && !chips.length" :class="GRID">
            <div v-for="i in 5" :key="i" class="flex flex-col items-center gap-1.5 py-1">
                <div class="h-12 w-12 animate-pulse rounded-full bg-option"></div>
                <div class="h-[18px] w-10 animate-pulse rounded-full bg-option"></div>
            </div>
        </div>
        <!-- 已选人员 + 最近人员：点一下选中，再点取消。未选中时头像右下角带空心圈，避免被当成已选 -->
        <div v-else-if="chips.length" :class="GRID">
            <button v-for="person in chips" :key="person.acct" type="button" :aria-pressed="isPicked(person)" :title="person.usrnam"
                :class="ITEM" @click="toggle(person)">
                <span class="relative">
                    <img :src="person.avatar || defaultAvatar" alt=""
                        class="h-12 w-12 rounded-full object-cover ring-offset-2 transition-shadow duration-200"
                        :class="isPicked(person) ? 'ring-2 ring-primary' : 'ring-0 ring-transparent'" />
                    <span v-if="!isPicked(person)" aria-hidden="true"
                        class="absolute -bottom-px -right-px h-3.5 w-3.5 rounded-full border-[1.5px] border-[#B8BBC2] bg-white"></span>
                    <Transition enter-active-class="transition duration-200 ease-spring" enter-from-class="scale-0 opacity-0"
                        leave-active-class="transition duration-100 ease-in" leave-to-class="scale-0 opacity-0">
                        <span v-if="isPicked(person)" aria-hidden="true"
                            class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-primary text-white">
                            <Check class="h-2.5 w-2.5" :stroke-width="4" />
                        </span>
                    </Transition>
                </span>
                <span class="max-w-full truncate px-0.5 text-[13px] leading-[18px] transition-colors"
                    :class="isPicked(person) ? 'font-semibold text-primary-text' : 'text-ink-secondary'">{{ person.usrnam }}</span>
            </button>
            <button type="button" aria-label="选择更多人员" :class="ITEM" @click="showPicker = true">
                <span class="flex h-12 w-12 items-center justify-center rounded-full bg-option text-ink-secondary">
                    <Plus class="h-5 w-5" aria-hidden="true" />
                </span>
                <span class="text-[13px] leading-[18px] text-ink-secondary">更多</span>
            </button>
        </div>
        <button v-else type="button"
            class="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-primary-soft text-[15px] font-semibold text-primary-strong transition-colors hover:bg-primary-tint active:bg-primary-tint"
            @click="showPicker = true">
            <UserPlus class="h-[18px] w-[18px]" aria-hidden="true" />
            选择人员
        </button>

        <FieldError :text="error" />

        <PeoplePicker v-model:show="showPicker" :selected="people" @confirm="people = $event" />
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import FieldError from '@/components/FieldError.vue'
import PeoplePicker from '@/components/PeoplePicker.vue'
import defaultAvatar from '@/assets/default-avatar.svg'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { Check, Plus, UserPlus } from 'lucide-vue-next'

const people = defineModel({ type: Array, default: () => [] })
const props = defineProps({
    recent: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
})

// 手机一行 5 个（4 位最近人员 + 更多），电脑端自动换行
const GRID = '-mx-2 grid grid-cols-5 gap-y-2 md:flex md:flex-wrap'
const ITEM = 'flex min-w-0 flex-col items-center gap-1.5 rounded-xl py-1 transition-transform duration-150 active:scale-95 md:w-[76px]'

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
