<template>
    <!-- 手机从底部弹出，电脑居中显示 -->
    <van-popup v-model:show="show" :position="isDesktop ? 'center' : 'bottom'" round teleport="body" close-on-popstate
        :aria-label="label" :close-on-click-overlay="!locked"
        :style="isDesktop ? { width: '480px', maxWidth: 'calc(100vw - 32px)' } : {}" @closed="emit('closed')">
        <div class="flex flex-col gap-3.5 px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-6 md:max-h-[88vh] md:p-6"
            :class="tall ? 'h-[92dvh] md:h-[640px]' : 'max-h-[92dvh] overflow-y-auto'">
            <slot />
        </div>
    </van-popup>
</template>

<script setup>
import { useEventListener } from '@vueuse/core'
import { useIsDesktop } from '@/hooks/useIsDesktop'

const show = defineModel('show', { type: Boolean, default: false })
const props = defineProps({
    label: { type: String, required: true },
    // 固定高度：内容自行滚动
    tall: { type: Boolean, default: false },
    // 处理中：不允许点遮罩或按 Esc 关闭
    locked: { type: Boolean, default: false },
})
const emit = defineEmits(['closed'])

const isDesktop = useIsDesktop()

useEventListener(window, 'keydown', (event) => {
    if (event.key === 'Escape' && show.value && !props.locked) show.value = false
})
</script>
