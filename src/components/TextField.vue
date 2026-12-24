<template>
    <label class="group flex flex-col gap-1">
        <span class="flex items-baseline justify-between">
            <span class="field-label transition-colors duration-150 group-focus-within:text-primary-text">{{ label }}</span>
            <span class="text-xs tabular-nums text-ink-muted">{{ (text || '').length }}/{{ max }}</span>
        </span>
        <textarea ref="el" v-model="text" :rows="rows" :maxlength="max" :placeholder="placeholder" aria-required="true" :aria-invalid="Boolean(error)" @input="resize"
            class="block w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[17px] leading-[26px] text-ink placeholder:text-ink-muted focus:outline-none focus:ring-0"></textarea>
        <FieldError :text="error" class="mt-1" />
    </label>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import FieldError from '@/components/FieldError.vue'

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
    // 重新测量时先撑住外层高度，否则页面瞬间变矮，滚动位置会跳动
    const box = el.value.parentElement
    box.style.minHeight = `${box.offsetHeight}px`
    el.value.style.height = 'auto'
    el.value.style.height = `${el.value.scrollHeight}px`
    box.style.minHeight = ''
}
watch(text, () => nextTick(resize))
// 首次显示、旋转屏幕、调整窗口后宽度变化，重新计算高度
let width = 0
useResizeObserver(el, ([entry]) => {
    if (entry.contentRect.width === width) return
    width = entry.contentRect.width
    resize()
})
</script>
