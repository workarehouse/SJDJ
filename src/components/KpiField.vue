<template>
    <!-- 手机上下排列；电脑左边选类别、右边选事项 -->
    <div class="md:flex md:gap-8">
        <div class="flex flex-col gap-2.5 md:w-[140px] md:shrink-0 md:border-b-0" :class="fieldClass" data-field="kpisty">
            <span class="field-label">类别</span>
            <div class="grid grid-cols-2 gap-2 md:grid-cols-1">
                <button v-for="opt in KINDS" :key="opt.value" type="button" :aria-pressed="kpisty === opt.value"
                    class="h-12 rounded-xl text-base font-semibold transition duration-200 active:scale-[0.98]"
                    :class="kpisty === opt.value ? 'bg-primary text-white' : 'bg-option text-ink hover:bg-fill'" @click="pickKind(opt.value)">
                    {{ opt.label }}
                </button>
            </div>
            <FieldError :text="errors.kpisty" />
        </div>

        <!-- 电脑端未选类别时也占好位置，选择后下方按钮不会移动 -->
        <div v-if="hasKind || isDesktop" class="relative flex scroll-mt-20 flex-col gap-1.5 md:min-w-0 md:flex-1" :class="fieldClass" data-field="kpiselect">
            <div class="flex items-center justify-between gap-3">
                <span class="field-label">具体事项</span>
                <button v-if="isCollapsed" type="button"
                    class="-my-3 -mr-2 h-11 px-2 text-sm font-medium text-primary-text" @click="isOpen = true">
                    重新选择
                </button>
                <span v-else-if="hasKind" class="text-[13px] leading-5 text-ink-muted">单选</span>
            </div>

            <!-- 手机上列表很长，提示放在列表前面才看得到 -->
            <FieldError :text="errors.kpiselect" />

            <!-- 手机选中后收起其余选项，减少滚动；电脑分两列，始终全部显示 -->
            <div :key="kpisty" role="radiogroup" aria-label="具体事项" class="flex flex-col md:-mx-2.5 md:grid md:grid-cols-2 md:gap-x-2"
                :class="hasKind ? 'animate-rise' : 'invisible'">
                <label v-for="opt in visibleOptions" :key="opt"
                    class="flex min-h-[48px] cursor-pointer items-center gap-3 border-b border-line py-[11px] text-base leading-6 text-ink transition-colors duration-150 last-of-type:border-b-0 active:bg-black/[0.03] md:gap-2.5 md:rounded-xl md:border-b-0 md:px-2.5 md:text-[15px]"
                    :class="kpiselect === opt ? 'font-medium md:bg-primary-soft' : 'md:hover:bg-black/[0.03]'">
                    <!-- 用 click 而不是 change：重新点当前选项也要能收起 -->
                    <input type="radio" name="kpiselect" :value="opt" :checked="kpiselect === opt"
                        class="h-5 w-5 shrink-0 cursor-pointer border-[#B8BBC2] text-primary focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-primary/40"
                        @click="pickItem(opt)" />
                    {{ opt }}
                </label>
                <input v-if="kpiselect === OTHER" v-model="kpiselectOther" type="text" data-field="kpiselectOther" aria-label="其他事项" placeholder="请填写具体事项"
                    class="h-12 w-full rounded-xl border-0 bg-option px-3 text-base text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary/40 md:text-[15px]"
                    :aria-invalid="Boolean(errors.kpiselectOther)" />
            </div>
            <FieldError :text="errors.kpiselectOther" class="mt-1" />
            <p v-if="!hasKind" class="absolute inset-0 flex items-center justify-center text-[15px] text-ink-muted">请先选择类别</p>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { POSITIVE_KPI_OPTIONS, NEGATIVE_KPI_OPTIONS } from '@/enum'
import FieldError from '@/components/FieldError.vue'
import { useIsDesktop } from '@/hooks/useIsDesktop'

const OTHER = '其他'
const KINDS = [
    { label: '正向表现', value: 1 },
    { label: '负向问题', value: -1 },
]

const kpisty = defineModel('kpisty', { type: [Number, String], default: null })
const kpiselect = defineModel('kpiselect', { type: String, default: '' })
const kpiselectOther = defineModel('kpiselectOther', { type: String, default: '' })
defineProps({
    errors: { type: Object, default: () => ({}) },
    // 字段容器的间距与分隔线，由所在表单决定
    fieldClass: { type: String, default: '' },
})

const isDesktop = useIsDesktop()
const hasKind = computed(() => kpisty.value === 1 || kpisty.value === -1)
const isPositive = computed(() => kpisty.value === 1)

const isOpen = ref(!kpiselect.value)
const isCollapsed = computed(() => !isDesktop.value && !isOpen.value && Boolean(kpiselect.value))
// 表单被清空后重新展开
watch(kpiselect, (value) => {
    if (!value) isOpen.value = true
})

const options = computed(() => [...(isPositive.value ? POSITIVE_KPI_OPTIONS : NEGATIVE_KPI_OPTIONS), OTHER])
const visibleOptions = computed(() => (isCollapsed.value ? options.value.filter(opt => opt === kpiselect.value) : options.value))

// 切换正/负向时重置具体事项
const pickKind = (value) => {
    if (kpisty.value === value) return
    kpisty.value = value
    kpiselect.value = ''
    kpiselectOther.value = ''
    isOpen.value = true
}

const pickItem = (opt) => {
    kpiselect.value = opt
    isOpen.value = false
}
</script>
