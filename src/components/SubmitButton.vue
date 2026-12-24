<template>
    <div>
        <!-- 还差哪些必填项；电脑端始终预留一行，出现时按钮不移动 -->
        <p aria-live="polite" class="text-center text-[13px] leading-[18px] text-ink-secondary md:mb-2 md:min-h-[18px]" :class="hint ? 'mb-2' : ''">{{ hint }}</p>
        <button type="submit" :disabled="loading || disabled"
            class="flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-primary text-[17px] font-semibold text-white transition duration-150 hover:bg-primary-text active:scale-[0.98] active:bg-primary-text disabled:opacity-60">
            <LoaderCircle v-if="loading" class="h-4 w-4 animate-spin" aria-hidden="true" />
            {{ loading ? '提交中…' : text }}
        </button>
    </div>
</template>

<script setup>
import { LoaderCircle } from 'lucide-vue-next'

defineProps({
    text: { type: String, required: true },
    hint: { type: String, default: '' },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
})
</script>
