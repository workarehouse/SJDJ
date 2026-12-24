<template>
    <!-- 电脑端显示在字段预留的下边距里，出现时不会把下面的内容和按钮往下挤 -->
    <span v-if="text" role="alert"
        class="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-error md:absolute md:bottom-2 md:left-0 md:mt-0">
        <CircleAlert class="h-4 w-4 shrink-0 fill-error text-white" aria-hidden="true" />
        {{ text }}
    </span>
</template>

<script setup>
import { CircleAlert } from 'lucide-vue-next'

defineProps({
    text: { type: String, default: '' },
})
</script>
