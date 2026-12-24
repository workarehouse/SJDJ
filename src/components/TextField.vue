<template>
    <label class="group flex flex-col gap-1.5">
        <span class="flex items-baseline justify-between">
            <span class="text-[15px] font-semibold leading-5 transition-colors duration-150"
                :class="error ? 'text-error' : 'text-ink group-focus-within:text-primary-text'">{{ label }}</span>
            <span class="text-xs tabular-nums text-ink-muted">{{ (text || '').length }}/{{ max }}</span>
        </span>
        <textarea ref="el" v-model="text" :rows="rows" :maxlength="max" :placeholder="placeholder" aria-required="true" :aria-invalid="Boolean(error)"
            class="block w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-base leading-6 text-ink placeholder:text-ink-muted focus:outline-none focus:ring-0"></textarea>
        <span v-if="error" role="alert" class="text-[13px] leading-[18px] text-error">{{ error }}</span>
    </label>
</template>

<script setup>
import { nextTick, onActivated, onMounted, ref, watch } from 'vue'

const text = defineModel({ type: String, default: '' })
defineProps({
    label: { type: String, required: true },
    placeholder: { type: String, default: '' },
    rows: { type: Number, default: 3 },
    max: { type: Number, default: 500 },
    error: { type: String, default: '' },
})

// 随内容自动撑高：rows 作为最小高度，不出现内部滚动
const el = ref(null)
const resize = () => {
    if (!el.value) return
    el.value.style.height = 'auto'
    el.value.style.height = `${el.value.scrollHeight}px`
}
onMounted(resize)
onActivated(resize)
watch(text, () => nextTick(resize))
</script>
