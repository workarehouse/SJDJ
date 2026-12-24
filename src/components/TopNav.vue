<template>
    <!-- 手机：底部标签栏；键盘弹出时收起，给输入区留空间 -->
    <nav v-if="!desktopOnly" v-show="!hidden" aria-label="页面切换"
        class="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E4E8] bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <div class="mx-auto grid h-[55px] w-full max-w-md grid-cols-3">
            <button v-for="tab in tabs" :key="tab.value" type="button" :aria-current="active === tab.value ? 'page' : undefined"
                class="group flex flex-col items-center justify-center gap-0.5 transition-colors duration-200 focus-visible:-outline-offset-2"
                :class="active === tab.value ? 'text-primary-text' : 'text-ink-secondary'" @click="emit('change', tab.value)">
                <component :is="tab.icon" class="h-6 w-6 transition-transform duration-150 group-active:scale-90"
                    :stroke-width="active === tab.value ? 2.1 : 1.8" aria-hidden="true" />
                <span class="text-xs leading-4" :class="active === tab.value ? 'font-semibold' : 'font-medium'">{{ tab.label }}</span>
            </button>
        </div>
    </nav>

    <!-- 电脑：顶部导航栏 -->
    <header class="sticky top-0 z-30 hidden border-b border-[#E2E4E8] bg-white md:block">
        <div class="mx-auto flex w-full max-w-[1216px] items-center gap-7 px-8 py-2">
            <span class="text-lg font-bold text-ink">事件登记</span>
            <nav class="flex gap-1" aria-label="页面切换">
                <button v-for="tab in tabs" :key="tab.value" type="button"
                    :aria-current="active === tab.value ? 'page' : undefined"
                    class="h-11 rounded-xl px-[18px] text-[15px] transition-colors duration-150"
                    :class="active === tab.value ? 'bg-primary-tint font-semibold text-primary-strong' : 'font-medium text-ink-secondary hover:bg-black/[0.04]'"
                    @click="emit('change', tab.value)">
                    {{ tab.label }}
                </button>
            </nav>
        </div>
    </header>
</template>

<script setup>
import { ClipboardCheck, PenLine, TextSearch } from 'lucide-vue-next'

defineProps({
    active: { type: String, default: '' },
    // 二级页面在手机上不显示导航
    desktopOnly: { type: Boolean, default: false },
    // 临时收起手机标签栏
    hidden: { type: Boolean, default: false },
})
const emit = defineEmits(['change'])

const tabs = [
    { label: '督办', value: 'supervise', icon: ClipboardCheck },
    { label: '备忘录', value: 'record', icon: PenLine },
    { label: '查询', value: 'query', icon: TextSearch },
]
</script>
