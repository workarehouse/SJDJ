<template>
    <div class="flex h-11 items-center gap-2 rounded-xl bg-fill pl-3 transition-shadow duration-150 focus-within:ring-2 focus-within:ring-primary/40">
        <Search class="h-[18px] w-[18px] shrink-0 text-ink-secondary" aria-hidden="true" />
        <input ref="el" v-model="keyword" type="text" inputmode="search" enterkeyhint="search" autocomplete="off"
            :aria-label="placeholder" :placeholder="placeholder"
            class="h-full min-w-0 flex-1 border-0 bg-transparent p-0 pr-3 text-base text-ink placeholder:text-ink-secondary focus:ring-0"
            @input="onInput" @keydown.enter="onEnter" @focus="emit('focus')" @blur="emit('blur')" />
        <button v-if="keyword" type="button" aria-label="清空搜索" @click="emit('clear')"
            class="flex h-11 w-11 shrink-0 items-center justify-center text-ink-secondary">
            <CircleX class="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { CircleX, Search } from 'lucide-vue-next'

const keyword = defineModel({ type: String, default: '' })
defineProps({ placeholder: { type: String, required: true } })
const emit = defineEmits(['input', 'search', 'clear', 'focus', 'blur'])

// 输入法选词过程中内容还没确定，不触发搜索（选词结束后会再触发一次 input）
const onInput = (event) => {
    if (!event.isComposing) emit('input')
}
const onEnter = (event) => {
    if (event.isComposing) return
    event.preventDefault()
    emit('search')
}

const el = ref(null)
defineExpose({ focus: () => el.value?.focus() })
</script>
