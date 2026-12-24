<template>
    <button type="submit" :disabled="loading || disabled"
        class="flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-primary text-[17px] font-semibold text-white transition duration-150 hover:bg-primary-text active:scale-[0.98] active:bg-primary-text disabled:opacity-60">
        <LoaderCircle v-if="loading" class="h-4 w-4 animate-spin" aria-hidden="true" />
        {{ loading ? '提交中…' : text }}
    </button>
</template>

<script setup>
import { LoaderCircle } from 'lucide-vue-next'

defineProps({
    text: { type: String, required: true },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
})
</script>
