import { computed, nextTick, ref, watch } from 'vue'

export interface RequiredItem {
    /** 对应页面上的 data-field */
    field: string
    /** 汇总里的简称，如「内容」 */
    name: string
    /** 字段下方的提示，如「请填写工作内容」 */
    message: string
    filled: boolean
}

/**
 * 必填校验：提交后只在第一个未填的字段下方标红，其余未填项用一句话汇总在按钮上方，填一项少一项。
 * @param getItems 当前表单的必填项，按页面从上到下的顺序
 */
export function useRequiredCheck(getItems: () => RequiredItem[]) {
    // 点过提交后才开始提示
    const isChecked = ref(false)
    // 当前标红的字段
    const currentField = ref('')
    const missing = computed(() => getItems().filter(item => !item.filled))

    const errors = computed<Record<string, string>>(() => {
        const item = missing.value.find(item => item.field === currentField.value)
        return item ? { [item.field]: item.message } : {}
    })
    const missingText = computed(() => {
        if (!isChecked.value || !missing.value.length) return ''
        return `还差 ${missing.value.length} 项：${missing.value.map(item => item.name).join('、')}`
    })

    // 填好后取消标红；之后再清空也不会马上变红，等下次提交再提示
    watch(errors, (value) => {
        if (!Object.keys(value).length) currentField.value = ''
    })

    /** 全部填好返回 true，否则标出第一个未填项并滚动过去 */
    const checkRequired = () => {
        isChecked.value = true
        const first = missing.value[0]
        currentField.value = first?.field ?? ''
        if (!first) return true

        nextTick(() => {
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            const el = document.querySelector<HTMLElement>(`[data-field="${first.field}"]`)
            // 比半屏还高的字段（如具体事项列表）居中会把标题和提示滚出屏幕，改为对齐顶部
            const block = el && el.offsetHeight > window.innerHeight / 2 ? 'start' : 'center'
            el?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block })
        })
        return false
    }

    const clearCheck = () => {
        isChecked.value = false
        currentField.value = ''
    }

    return { errors, missingText, checkRequired, clearCheck }
}

/** 备忘录的类别、具体事项（登记页与编辑页共用）；选「其他」时必须补充说明 */
export function getKpiRequired(form: { kpisty: number | string | null, kpiselect: string, kpiselectOther: string }): RequiredItem[] {
    return [
        { field: 'kpisty', name: '类别', message: '请选择类别', filled: form.kpisty !== null },
        form.kpiselect === '其他'
            ? { field: 'kpiselectOther', name: '具体事项', message: '请填写具体事项', filled: Boolean(form.kpiselectOther.trim()) }
            : { field: 'kpiselect', name: '具体事项', message: '请选择具体事项', filled: Boolean(form.kpiselect) },
    ]
}
