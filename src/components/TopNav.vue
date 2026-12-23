<template>
    <!-- 手机：分段切换 -->
    <div v-if="!desktopOnly" class="sticky top-0 z-30 bg-page/95 backdrop-blur-xl md:hidden">
        <div class="mx-auto w-full max-w-md px-4 pb-3 pt-4">
            <div role="tablist" aria-label="页面切换" class="relative grid grid-cols-3 rounded-lg bg-[#E8E9EB] p-1">
                <span
                    class="pointer-events-none absolute bottom-1 left-1 top-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
                    :class="instant ? '' : 'transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]'"
                    :style="{ transform: `translateX(${activeIndex * 100}%)` }"></span>
                <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="active === tab.value"
                    class="relative z-10 h-11 rounded-md text-[15px] transition-colors duration-200"
                    :class="active === tab.value ? 'font-semibold text-primary-text' : 'font-medium text-ink-secondary'"
                    @click="emit('change', tab.value)">
                    {{ tab.label }}
                </button>
            </div>
        </div>
    </div>

    <!-- 电脑：顶部导航栏 -->
    <header class="sticky top-0 z-30 hidden border-b border-[#E6E7EA] bg-white md:block">
        <div class="mx-auto flex w-full max-w-[1216px] items-center gap-8 px-8 py-2.5">
            <span class="text-lg font-bold text-ink">事件登记</span>
            <nav class="flex gap-1" aria-label="页面切换">
                <button v-for="tab in tabs" :key="tab.value" type="button"
                    :aria-current="active === tab.value ? 'page' : undefined"
                    class="h-11 rounded-lg px-5 text-[15px] transition-colors duration-150"
                    :class="active === tab.value ? 'bg-primary-soft font-semibold text-primary-text' : 'font-medium text-ink-secondary hover:bg-black/[0.04]'"
                    @click="emit('change', tab.value)">
                    {{ tab.label }}
                </button>
            </nav>
        </div>
    </header>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    active: { type: String, default: '' },
    // 切换时不播放滑动动画（从路由恢复时使用）
    instant: { type: Boolean, default: false },
    // 二级页面在手机上不显示导航
    desktopOnly: { type: Boolean, default: false },
})
const emit = defineEmits(['change'])

const tabs = [
    { label: '督办', value: 'supervise' },
    { label: '备忘录', value: 'record' },
    { label: '查询', value: 'query' },
]
const activeIndex = computed(() => Math.max(0, tabs.findIndex(tab => tab.value === props.active)))
</script>
