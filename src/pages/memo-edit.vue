<template>
    <section class="min-h-screen bg-page pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <div class="mx-auto w-full max-w-md">
            <!-- 与创建表单（index.vue 备忘录）保持同一套样式 -->
            <form class="mx-4 flex flex-col gap-3 pt-4" novalidate @submit.prevent="onSubmit">
                <div class="overflow-hidden rounded-card bg-white shadow-card">
                    <!-- 人员 -->
                    <div>
                        <RouterLink to="/contacts"
                            class="flex min-h-[52px] items-center gap-3 px-4 py-2.5 transition-colors active:bg-black/[0.04]">
                            <span :class="labelClass">人员<span class="ml-0.5 text-rose-600">*</span></span>
                            <span class="ml-auto text-[15px] text-ink-muted">
                                {{ selectedContactsData.length ? `${selectedContactsData.length} 人` : '请选择' }}
                            </span>
                            <ChevronRight class="h-4 w-4 shrink-0 text-[#9A9CA3]" aria-hidden="true" />
                        </RouterLink>
                        <div v-if="selectedContactsData.length" class="flex flex-wrap gap-2 px-4 pb-3">
                            <span v-for="contact in selectedContactsData" :key="contact.acct"
                                class="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#F2F3F5] pl-1.5 pr-3">
                                <img :src="contact.avatar || defaultAvatar" alt=""
                                    class="h-7 w-7 shrink-0 rounded-full object-cover" />
                                <span class="text-[15px] text-ink">{{ contact.usrnam }}</span>
                            </span>
                        </div>
                    </div>

                    <div class="mx-4 h-px bg-line"></div>

                    <!-- 内容 -->
                    <label class="block px-4 py-3">
                        <span class="mb-2 block" :class="labelClass">内容<span class="ml-0.5 text-rose-600">*</span></span>
                        <textarea v-model="form.eventmsg" v-autosize rows="4" :maxlength="MSG_MAX" placeholder="请填写详情…"
                            class="block w-full resize-none overflow-hidden rounded-lg border-0 bg-page px-3 py-2.5 text-[15px] leading-6 text-ink placeholder:text-[#9A9CA3] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"></textarea>
                        <span class="mt-1.5 flex justify-end text-xs text-ink-muted">
                            {{ (form.eventmsg || '').length }}/{{ MSG_MAX }}
                        </span>
                    </label>

                    <div class="mx-4 h-px bg-line"></div>

                    <!-- 类别 -->
                    <div class="px-4 py-3.5">
                        <span :class="labelClass">类别<span class="ml-0.5 text-rose-600">*</span></span>
                        <div class="mt-3 grid grid-cols-2 gap-2.5">
                            <button v-for="opt in kpiTypeOptions" :key="opt.value" type="button"
                                :aria-pressed="form.kpisty === opt.value"
                                class="flex min-h-[60px] items-center gap-2.5 rounded-lg border-[1.5px] p-3 text-left transition-colors duration-200"
                                :class="kpiCardClass(opt.value)" @click="form.kpisty = opt.value">
                                <span class="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-md transition-colors duration-200"
                                    :class="kpiIconClass(opt.value)" aria-hidden="true">
                                    <component :is="opt.icon" class="h-[18px] w-[18px]" />
                                </span>
                                <span class="text-base font-semibold">{{ opt.label }}</span>
                            </button>
                        </div>
                    </div>

                    <!-- 具体事项单选列表 -->
                    <Transition enter-active-class="transition-all duration-200 ease-out"
                        enter-from-class="-translate-y-1 opacity-0" leave-active-class="transition-all duration-150 ease-in"
                        leave-to-class="-translate-y-1 opacity-0">
                        <div v-if="hasKpisty">
                            <div class="mx-4 h-px bg-line"></div>
                            <div class="px-4 pb-1.5 pt-3.5 text-[13px] font-semibold text-ink-muted">请选择具体事项</div>
                            <div role="radiogroup" aria-label="具体事项">
                                <div v-for="(opt, i) in kpiItemOptions" :key="opt"
                                    class="transition-colors duration-150"
                                    :class="[i > 0 ? 'border-t border-line' : '', form.kpiselect === opt ? kpiTone.tint : 'bg-white']">
                                    <button type="button" role="radio" :aria-checked="form.kpiselect === opt"
                                        class="flex min-h-[48px] w-full items-start gap-3 px-4 py-[13px] text-left"
                                        :class="form.kpiselect === opt ? '' : 'active:bg-black/[0.03]'"
                                        @click="form.kpiselect = opt">
                                        <span class="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150"
                                            :class="form.kpiselect === opt ? kpiTone.border : 'border-[#B8BBC2]'" aria-hidden="true">
                                            <span class="h-2.5 w-2.5 rounded-full transition-transform duration-150"
                                                :class="[kpiTone.dot, form.kpiselect === opt ? 'scale-100' : 'scale-0']"></span>
                                        </span>
                                        <span class="flex-1 text-[15px] leading-[22px] text-ink">{{ opt }}</span>
                                    </button>
                                    <div v-if="opt === '其他' && form.kpiselect === '其他'" class="-mt-1 pb-3 pl-12 pr-4">
                                        <input v-model="form.kpiselectOther" type="text" aria-label="其他" placeholder="请填写"
                                            class="h-10 w-full rounded-lg border border-black/10 bg-white px-3 text-[15px] text-ink shadow-none placeholder:text-[#9A9CA3] transition-colors focus:border-primary/60 focus:outline-none focus:ring-0" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Transition>
                </div>

                <!-- 保存按钮：跟随在表单下方 -->
                <button type="submit" :disabled="isSubmitting || submitSuccess"
                    class="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold tracking-wide text-white transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] active:bg-primary-text disabled:opacity-60 disabled:active:scale-100">
                    <LoaderCircle v-if="isSubmitting" class="h-4 w-4 animate-spin" aria-hidden="true" />
                    <Check v-else-if="submitSuccess" class="h-4 w-4" :stroke-width="2.6" aria-hidden="true" />
                    {{ isSubmitting ? '提交中…' : submitSuccess ? '保存成功' : '保存' }}
                </button>
            </form>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { useContactSelectionStore } from '@/store/contactSelection'
import { useFormStore } from '@/store/form'
import defaultAvatar from '@/assets/default-avatar.svg'
import { POSITIVE_KPI_OPTIONS, NEGATIVE_KPI_OPTIONS, getAllKpiOptions } from '@/enum'
import { Check, ChevronRight, CircleAlert, LoaderCircle, ThumbsUp } from 'lucide-vue-next'

const MSG_MAX = 500

// 后端返回的 kpisty 可能是字符串，统一转为数字 1 / -1，未选为 ''
const normalizeKpisty = (value) => {
    const num = Number(value)
    return num === 1 || num === -1 ? num : ''
}

const route = useRoute()
const router = useRouter()
const isSubmitting = ref(false)
const submitSuccess = ref(false)

// 统一用 Pinia 管理表单
const formStore = useFormStore()
let initData = {}
try {
    if (route.query.data) {
        initData = JSON.parse(decodeURIComponent(route.query.data))
    }
} catch (e) {
    initData = {}
}
if (!formStore.id) {
    formStore.setForm({
        id: route.query.id || initData.id || '',
        eventmsg: initData.eventmsg || '',
        kpisty: normalizeKpisty(initData.kpisty),
        logsty: initData.logsty ?? '',
        kpiselect: initData.kpiselect || '',
        kpiselectOther: initData.kpiselectOther || '',
    })
}
const form = formStore

// 初始化后处理 kpistyitem：如果存在则解析为 kpiselect 或 kpiselectOther
const initializeKpistyItem = () => {
    if (!initData.kpistyitem) return

    const allOptions = getAllKpiOptions()
    if (allOptions.includes(initData.kpistyitem)) {
        // 在预定列表中，直接赋值
        form.kpiselect = initData.kpistyitem
        form.kpiselectOther = ''
        return
    }

    // 不在列表中，设为“其他”
    form.kpiselect = '其他'
    form.kpiselectOther = initData.kpistyitem
}

const contactSelectionStore = useContactSelectionStore()

// ===== 类别 / 具体事项：样式与创建表单（index.vue）一致 =====
const labelClass = 'shrink-0 whitespace-nowrap text-[15px] font-medium text-ink'

// 文本域随内容自动撑高
const resizeTextarea = (el) => {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
}
const vAutosize = {
    mounted(el) {
        resizeTextarea(el)
        el.addEventListener('input', () => resizeTextarea(el))
    },
    updated(el) {
        resizeTextarea(el)
    },
}

const kpiTypeOptions = [
    { label: '正向表现', value: 1, icon: ThumbsUp },
    { label: '负向问题', value: -1, icon: CircleAlert },
]

const hasKpisty = computed(() => form.kpisty === 1 || form.kpisty === -1)

// 具体事项：按正向/负向切换，末尾追加「其他」
const kpiItemOptions = computed(() => {
    const list = form.kpisty === 1 ? POSITIVE_KPI_OPTIONS : NEGATIVE_KPI_OPTIONS
    return [...list, '其他']
})

// 当前类别对应的选中色：正向=绿，负向=中性蓝
const kpiTone = computed(() => form.kpisty === 1
    ? { tint: 'bg-[#F1FAF4]', border: 'border-success', dot: 'bg-success' }
    : { tint: 'bg-[#F3F7FE]', border: 'border-primary', dot: 'bg-primary' })

const kpiCardClass = (value) => {
    if (form.kpisty === value)
        return value === 1 ? 'border-success bg-success-soft text-success' : 'border-primary bg-primary-soft text-primary-text'
    return 'border-[#E6E7EA] bg-white text-ink active:bg-black/[0.03]'
}

const kpiIconClass = (value) => {
    if (form.kpisty === value)
        return value === 1 ? 'bg-success text-white' : 'bg-primary text-white'
    return 'bg-[#F2F3F5] text-ink-secondary'
}

// 人员选择数据改为 revusr 字段
const selectedContactsData = ref(Array.isArray(initData.revusr) ? initData.revusr : [])

// 获取可选人员
const fetchUsers = async () => {
    try {
        const res = await http.post('/qw/searchusers', { keyword: initData.revusr || '' })
        return res || []
    } catch (e) {
        return []
    }
}

const contactDisplayText = computed(() => {
    return selectedContactsData.value
        .map(user => user?.usrnam)
        .filter(Boolean)
        .join(',')
})

const syncContactsFromStore = () => {
    const contacts = contactSelectionStore.selectedContacts
    if (Array.isArray(contacts) && contacts.length > 0) {
        selectedContactsData.value = contacts
    }
}

onMounted(async () => {
    const contacts = contactSelectionStore.selectedContacts
    if (!Array.isArray(contacts) || contacts.length === 0) {
        // 只有在 pinia 为空时才查接口
        const users = await fetchUsers()
        if (Array.isArray(users) && users.length > 0) {
            contactSelectionStore.setSelectedContacts(users)
            selectedContactsData.value = users
        }
    } else {
        selectedContactsData.value = contacts
    }
    // 初始化 kpiselect 和 kpiselectOther
    initializeKpistyItem()
})

const onSubmit = async () => {
    if (isSubmitting.value || submitSuccess.value) return
    if (!selectedContactsData.value.length) {
        Toast.fail('请选择人员')
        return
    }
    if (!form.eventmsg.trim()) {
        Toast.fail('请填写内容')
        return
    }
    if (form.kpisty === null || form.kpisty === '') {
        Toast.fail('请选择类别')
        return
    }
    // 实际每帮孩选择类别后须选择具体事项或填写其他
    if (form.kpisty !== null && form.kpisty !== '') {
        if (!form.kpiselect) {
            Toast.fail('请选择具体事项')
            return
        }
        if (form.kpiselect === '其他' && !form.kpiselectOther.trim()) {
            Toast.fail('请填写其他事项')
            return
        }
    }
    isSubmitting.value = true
    try {

        console.log(form);

        await http.post('/qw/saveevent', {
            id: form.id,
            eventmsg: form.eventmsg,
            kpisty: form.kpisty,
            logsty: form.logsty,
            kpistyitem: form.kpiselect === '其他' ? form.kpiselectOther : form.kpiselect,
            toUsers: selectedContactsData.value.map(c => c.acct).filter(Boolean).join(','),
        })
        submitSuccess.value = true
        setTimeout(() => {
            submitSuccess.value = false
            router.back()
        }, 1000)
    } finally {
        isSubmitting.value = false
    }
}

// 仅返回到 person-list 时清空 contactSelectionStore
import { onBeforeRouteLeave } from 'vue-router'
import { watch } from 'vue'

// 切换正/负向时重置具体下拉与其他文本
watch(() => form.kpisty, () => {
    form.kpiselect = ''
    form.kpiselectOther = ''
})

onBeforeRouteLeave((to, from, next) => {
    // 判断目标路由是否为 person-list
    if (to.name === 'person-list' || to.path === '/person-list') {
        contactSelectionStore.setSelectedContacts([])
        formStore.resetForm()
    }
    next()
})
</script>

<style scoped></style>

<route lang="yaml">
meta:
  title: 编辑备忘录
  layout: Default
</route>
