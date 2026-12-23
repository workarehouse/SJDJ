<template>
    <div class="flex flex-col gap-2.5" :class="fieldClass" data-field="kpisty">
        <span class="text-[15px] font-medium" :class="errors.kpisty ? 'text-error' : 'text-ink'">类别<span
                class="ml-0.5 text-danger">*</span></span>
        <div class="grid grid-cols-2 gap-2">
            <button v-for="opt in KINDS" :key="opt.value" type="button" :aria-pressed="kpisty === opt.value"
                class="h-12 rounded-lg border text-base font-semibold transition-colors duration-150"
                :class="kindClass(opt.value)" @click="pickKind(opt.value)">
                {{ opt.label }}
            </button>
        </div>
        <p v-if="errors.kpisty" role="alert" class="text-[13px] leading-[18px] text-error">{{ errors.kpisty }}</p>
    </div>

    <div v-if="hasKind" class="flex flex-col gap-1.5" :class="fieldClass" data-field="kpiselect">
        <div class="flex items-center justify-between">
            <span class="text-[15px] font-medium" :class="itemError ? 'text-error' : 'text-ink'">具体事项<span
                    class="ml-0.5 text-danger">*</span></span>
            <button v-if="kpiselect && !isOpen" type="button"
                class="-my-2.5 -mr-2 h-11 px-2 text-sm font-medium text-primary-text" @click="isOpen = true">
                重新选择
            </button>
        </div>
        <!-- 选中后收起其余选项，减少滚动 -->
        <div role="radiogroup" aria-label="具体事项" class="flex flex-col">
            <button v-for="opt in visibleOptions" :key="opt" type="button" role="radio" :aria-checked="kpiselect === opt"
                class="flex min-h-[46px] w-full items-start gap-2.5 rounded-lg px-2.5 py-[11px] text-left text-[15px] leading-[22px] text-ink transition-colors duration-150"
                :class="kpiselect === opt ? (isPositive ? 'bg-[#F1FAF4]' : 'bg-[#F3F7FE]') : 'hover:bg-black/[0.02] active:bg-black/[0.04]'"
                @click="pickItem(opt)">
                <span class="mt-px h-5 w-5 shrink-0 rounded-full bg-white" aria-hidden="true"
                    :class="kpiselect === opt ? ['border-[6px]', isPositive ? 'border-success' : 'border-primary'] : 'border border-[#B8BBC2]'"></span>
                {{ opt }}
            </button>
        </div>
        <input v-if="kpiselect === OTHER" v-model="kpiselectOther" type="text" aria-label="其他事项" placeholder="请填写具体事项"
            class="h-11 w-full rounded-lg border bg-white px-3 text-base text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-0"
            :class="errors.kpiselectOther ? 'border-danger/60' : 'border-[#E6E7EA]'" />
        <p v-if="itemError" role="alert" class="text-[13px] leading-[18px] text-error">{{ itemError }}</p>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { POSITIVE_KPI_OPTIONS, NEGATIVE_KPI_OPTIONS } from '@/enum'

const OTHER = '其他'
const KINDS = [
    { label: '正向表现', value: 1 },
    { label: '负向问题', value: -1 },
]

const kpisty = defineModel('kpisty', { type: [Number, String], default: null })
const kpiselect = defineModel('kpiselect', { type: String, default: '' })
const kpiselectOther = defineModel('kpiselectOther', { type: String, default: '' })
const props = defineProps({
    errors: { type: Object, default: () => ({}) },
    // 字段容器的间距与分隔线，由所在表单决定
    fieldClass: { type: String, default: '' },
})

const hasKind = computed(() => kpisty.value === 1 || kpisty.value === -1)
const isPositive = computed(() => kpisty.value === 1)
const itemError = computed(() => props.errors.kpiselect || props.errors.kpiselectOther)

const isOpen = ref(!kpiselect.value)
// 表单被清空后重新展开
watch(kpiselect, (value) => {
    if (!value) isOpen.value = true
})

const options = computed(() => [...(isPositive.value ? POSITIVE_KPI_OPTIONS : NEGATIVE_KPI_OPTIONS), OTHER])
const visibleOptions = computed(() => (isOpen.value ? options.value : options.value.filter(opt => opt === kpiselect.value)))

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

// 正向=绿，负向=蓝（避免红色带来的负面观感）
const kindClass = (value) => {
    if (kpisty.value === value)
        return value === 1 ? 'border-success bg-success-soft text-success' : 'border-primary bg-primary-soft text-primary-text'
    return [props.errors.kpisty ? 'border-danger/60' : 'border-[#E6E7EA]', 'bg-white text-ink hover:bg-black/[0.02]']
}
</script>
