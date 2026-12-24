<template>
    <!-- 手机从底部弹出，电脑居中显示 -->
    <van-popup v-model:show="show" :position="isDesktop ? 'center' : 'bottom'" round teleport="body" close-on-popstate
        :aria-label="label" :close-on-click-overlay="!locked"
        :style="isDesktop ? { width: '480px', maxWidth: 'calc(100vw - 32px)' } : {}" @closed="emit('closed')">
        <div class="flex flex-col gap-3.5 px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-6 md:max-h-[88vh] md:p-6"
            :class="tall ? 'h-[92dvh] md:h-[640px]' : 'max-h-[92dvh] overflow-y-auto'">
            <slot />
        </div>
        <button v-if="closable" type="button" aria-label="关闭" :disabled="locked"
            class="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-page hover:text-ink active:bg-page disabled:opacity-60"
            @click="show = false">
            <X class="h-5 w-5" aria-hidden="true" />
        </button>
    </van-popup>
</template>

<script setup>
import { useEventListener } from '@vueuse/core'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { X } from 'lucide-vue-next'

const show = defineModel('show', { type: Boolean, default: false })
const props = defineProps({
    label: { type: String, required: true },
    // 固定高度：内容自行滚动
    tall: { type: Boolean, default: false },
    // 右上角显示关闭按钮
    closable: { type: Boolean, default: false },
    // 处理中：不允许关闭
    locked: { type: Boolean, default: false },
})
const emit = defineEmits(['closed'])

const isDesktop = useIsDesktop()

useEventListener(window, 'keydown', (event) => {
    if (event.key === 'Escape' && show.value && !props.locked) show.value = false
})
</script>
