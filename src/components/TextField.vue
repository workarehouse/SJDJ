<template>
    <label class="flex flex-col gap-2">
        <span class="flex items-baseline justify-between">
            <span class="text-[15px] font-medium" :class="error ? 'text-error' : 'text-ink'">{{ label }}<span
                    class="ml-0.5 text-danger">*</span></span>
            <span class="text-xs tabular-nums text-ink-muted">{{ (text || '').length }}/{{ max }}</span>
        </span>
        <textarea ref="el" v-model="text" :rows="rows" :maxlength="max" :placeholder="placeholder"
            class="block w-full resize-none overflow-hidden rounded-lg border px-3 py-2.5 text-base leading-6 text-ink placeholder:text-ink-muted transition-colors duration-150 focus:border-primary focus:bg-white focus:outline-none focus:ring-0"
            :class="error ? 'border-danger/60 bg-[#FFF5F6]' : 'border-page bg-page'"></textarea>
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
    // 高度含边框（box-sizing: border-box），补上上下边框的 2px
    el.value.style.height = `${el.value.scrollHeight + 2}px`
}
onMounted(resize)
onActivated(resize)
watch(text, () => nextTick(resize))
</script>
