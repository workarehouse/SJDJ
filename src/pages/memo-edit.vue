<template>
    <section class="min-h-screen bg-page md:pb-10">
        <TopNav active="record" desktop-only @change="tab => router.push({ path: '/', query: { tab } })" />

        <!-- 与登记表单（index.vue 备忘录）保持同一套样式 -->
        <form class="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-3 pt-1 md:min-h-0 md:max-w-[1080px] md:gap-4 md:px-8 md:pt-3"
            novalidate @submit.prevent="onSubmit">
            <div>
                <button type="button" class="ml-2 flex h-11 items-center gap-0.5 px-2 text-base text-primary-text md:-ml-2 md:text-[15px]" @click="router.back()">
                    <ChevronLeft class="h-5 w-5" aria-hidden="true" />
                    返回
                </button>
                <h1 class="px-4 text-[28px] font-bold leading-9 text-ink md:px-0 md:text-[30px] md:leading-10">编辑备忘录</h1>
            </div>

            <div class="flex flex-col gap-3 px-4 md:flex-row md:flex-wrap md:items-start md:gap-4 md:px-0">
                <div class="flex flex-col gap-3 md:min-w-0 md:flex-[999_1_480px] md:gap-4">
                    <div :class="CARD">
                        <PeopleField v-model="people" :class="FIELD" data-field="contacts" :recent="recentPeople"
                            :loading="isLoadingRecent" :error="formErrors.contacts" />
                    </div>
                    <div :class="CARD">
                        <TextField v-model="form.eventmsg" :class="FIELD" data-field="eventmsg" label="内容"
                            :rows="isDesktop ? 8 : 2" placeholder="发生了什么？写清时间和事情经过" :error="formErrors.eventmsg" />
                    </div>
                </div>
                <div class="flex flex-col gap-4 md:min-w-0 md:flex-[1_1_400px]">
                    <div :class="CARD">
                        <KpiField v-model:kpisty="form.kpisty" v-model:kpiselect="form.kpiselect"
                            v-model:kpiselect-other="form.kpiselectOther" :field-class="FIELD" :errors="formErrors" />
                    </div>
                    <div class="hidden md:block">
                        <SubmitButton :loading="isSubmitting" :disabled="isSaved" :text="submitText" />
                    </div>
                </div>
            </div>

            <div class="sticky bottom-0 z-20 mt-auto bg-page/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-2.5 backdrop-blur-xl md:hidden">
                <SubmitButton :loading="isSubmitting" :disabled="isSaved" :text="submitText" />
            </div>
        </form>
    </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { getAllKpiOptions } from '@/enum'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { useRecentPeople } from '@/hooks/useRecentPeople'
import KpiField from '@/components/KpiField.vue'
import PeopleField from '@/components/PeopleField.vue'
import SubmitButton from '@/components/SubmitButton.vue'
import TextField from '@/components/TextField.vue'
import TopNav from '@/components/TopNav.vue'
import { ChevronLeft } from 'lucide-vue-next'

const CARD = 'rounded-card bg-white px-4 md:px-6'
const FIELD = 'border-b border-line py-3.5 last:border-b-0 md:py-5'

const route = useRoute()
const router = useRouter()
const isDesktop = useIsDesktop()

let initData = {}
try {
    if (route.query.data) initData = JSON.parse(decodeURIComponent(route.query.data))
} catch {
    initData = {}
}

// 具体事项：在预设列表中直接选中，否则归为「其他」并回填文本
const parseKpistyItem = (item) => {
    if (!item) return { kpiselect: '', kpiselectOther: '' }
    if (getAllKpiOptions().includes(item)) return { kpiselect: item, kpiselectOther: '' }
    return { kpiselect: '其他', kpiselectOther: item }
}

const form = reactive({
    eventmsg: initData.eventmsg || '',
    // 后端返回的 kpisty 可能是字符串，统一转为数字 1 / -1，其余视为未选
    kpisty: [1, -1].includes(Number(initData.kpisty)) ? Number(initData.kpisty) : null,
    ...parseKpistyItem(initData.kpistyitem),
})

// ===== 人员 =====
const people = ref(Array.isArray(initData.revusr) ? initData.revusr : [])
const { recentPeople, isLoadingRecent, fetchRecentPeople } = useRecentPeople()

// 用户是否已动过人员：查询结果晚到时不覆盖
let isPeopleTouched = false
const fillPeople = async () => {
    // 列表返回的可能是账号字符串，需查出姓名和头像
    if (!initData.revusr || Array.isArray(initData.revusr)) return
    try {
        const users = await http.post('/qw/searchusers', { keyword: initData.revusr })
        if (isPeopleTouched || !Array.isArray(users) || !users.length) return
        // 搜索是模糊匹配，优先取账号完全一致的人，避免带出其他人
        const accts = String(initData.revusr).split(',')
        const exact = users.filter(user => accts.includes(user.acct))
        people.value = exact.length ? exact : users
    } catch {
        // 失败提示由 http 统一弹出，可手动选择
    }
}

onMounted(() => {
    fetchRecentPeople()
    fillPeople()
})

// ===== 校验与保存 =====
const formErrors = reactive({ contacts: '', eventmsg: '', kpisty: '', kpiselect: '', kpiselectOther: '' })
const validateForm = () => {
    const isOther = form.kpiselect === '其他'
    formErrors.contacts = people.value.length ? '' : '请选择人员'
    formErrors.eventmsg = form.eventmsg.trim() ? '' : '请填写内容'
    formErrors.kpisty = form.kpisty === null ? '请选择类别' : ''
    formErrors.kpiselect = form.kpisty !== null && !form.kpiselect ? '请选择具体事项' : ''
    formErrors.kpiselectOther = isOther && !form.kpiselectOther.trim() ? '请填写具体事项' : ''
    return Object.keys(formErrors).find(key => formErrors[key])
}
watch(people, () => {
    isPeopleTouched = true
    formErrors.contacts = ''
})
watch(() => form.eventmsg, () => {
    formErrors.eventmsg = ''
})
watch(() => [form.kpisty, form.kpiselect, form.kpiselectOther], () => {
    formErrors.kpisty = formErrors.kpiselect = formErrors.kpiselectOther = ''
})

const isSubmitting = ref(false)
const isSaved = ref(false)
const submitText = computed(() => (isSaved.value ? '保存成功' : '保存'))
let backTimer = null

const onSubmit = async () => {
    if (isSubmitting.value || isSaved.value) return
    const invalid = validateForm()
    if (invalid) {
        await nextTick()
        document.querySelector(`[data-field="${invalid === 'kpiselectOther' ? 'kpiselect' : invalid}"]`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
    }

    isSubmitting.value = true
    try {
        await http.post('/qw/saveevent', {
            id: route.query.id || initData.id || '',
            eventmsg: form.eventmsg,
            kpisty: form.kpisty,
            logsty: initData.logsty ?? '',
            kpistyitem: form.kpiselect === '其他' ? form.kpiselectOther : form.kpiselect,
            toUsers: people.value.map(person => person.acct).filter(Boolean).join(','),
        })
        isSaved.value = true
        Toast.success('保存成功')
        backTimer = setTimeout(() => router.back(), 800)
    } catch {
        // 失败提示由 http 统一弹出，已填内容保留
    } finally {
        isSubmitting.value = false
    }
}
onBeforeUnmount(() => clearTimeout(backTimer))
</script>

<route lang="yaml">
meta:
    title: 编辑备忘录
    layout: Default
</route>
