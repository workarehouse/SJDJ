<template>
    <section class="min-h-screen bg-page md:pb-10">
        <TopNav active="record" desktop-only @change="tab => router.push({ path: '/', query: { tab } })" />

        <!-- 与登记表单（index.vue 备忘录）保持同一套样式 -->
        <form class="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-3 pt-1 md:min-h-0 md:max-w-[1080px] md:gap-4 md:px-8 md:pt-3"
            novalidate @submit.prevent="onSubmit">
            <div>
                <button type="button" class="ml-2 flex h-11 items-center gap-0.5 px-2 text-base text-primary-text md:-ml-2 md:text-[15px]" @click="goBack">
                    <ChevronLeft class="h-5 w-5" aria-hidden="true" />
                    返回
                </button>
                <h1 class="page-title px-4 md:px-0">编辑备忘录</h1>
            </div>

            <div class="flex flex-col gap-3 px-4 md:flex-row md:flex-wrap md:items-start md:gap-4 md:px-0">
                <div class="flex flex-col gap-3 md:min-w-0 md:basis-full md:flex-row md:flex-wrap md:gap-4">
                    <div :class="[CARD, HALF_PEOPLE]">
                        <PeopleField v-model="people" :class="FIELD" data-field="contacts" :recent="recentPeople"
                            :loading="isLoadingRecent" :error="formErrors.contacts" />
                    </div>
                    <div :class="[CARD, HALF_TEXT]">
                        <TextField v-model="form.eventmsg" :class="FIELD" data-field="eventmsg" label="内容"
                            :rows="isDesktop ? 4 : 2" placeholder="发生了什么？写清时间和事情经过" :error="formErrors.eventmsg" />
                    </div>
                </div>
                <div class="flex flex-col gap-4 md:min-w-0 md:basis-full">
                    <div :class="CARD">
                        <KpiField v-model:kpisty="form.kpisty" v-model:kpiselect="form.kpiselect"
                            v-model:kpiselect-other="form.kpiselectOther" :field-class="FIELD" :errors="formErrors" />
                    </div>
                    <div class="hidden md:-mt-2 md:ml-auto md:block md:w-72">
                        <SubmitButton :loading="isSubmitting" :disabled="isSaved" :text="submitText" :hint="missingText" />
                    </div>
                </div>
            </div>

            <div class="sticky bottom-0 z-20 mt-auto bg-page/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-2.5 backdrop-blur-xl md:hidden">
                <SubmitButton :loading="isSubmitting" :disabled="isSaved" :text="submitText" :hint="missingText" />
            </div>
        </form>
    </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import http from '@/utils/http'
import Toast from '@/utils/Toast'
import { getAllKpiOptions } from '@/enum'
import { useIsDesktop } from '@/hooks/useIsDesktop'
import { useRecentPeople } from '@/hooks/useRecentPeople'
import { getKpiRequired, useRequiredCheck } from '@/hooks/useRequiredCheck'
import KpiField from '@/components/KpiField.vue'
import PeopleField from '@/components/PeopleField.vue'
import SubmitButton from '@/components/SubmitButton.vue'
import TextField from '@/components/TextField.vue'
import TopNav from '@/components/TopNav.vue'
import { ChevronLeft } from 'lucide-vue-next'

const CARD = 'rounded-card bg-white px-4 md:px-6'
// 电脑端：人员、内容并排，窗口较窄时自动换行
const HALF_PEOPLE = 'md:min-w-0 md:flex-[1_1_564px]' // 刚好一行放下 6 位最近人员 + 更多
const HALF_TEXT = 'md:min-w-0 md:flex-[1_1_400px]'
// 电脑端下边距留出一行校验提示的位置（FieldError）
const FIELD = 'relative border-b border-line py-3.5 last:border-b-0 md:pb-8 md:pt-5'

const route = useRoute()
const router = useRouter()
const isDesktop = useIsDesktop()

// 直接打开本页时没有上一页，回到查询列表
const goBack = () => {
    if (window.history.state?.back) router.back()
    else router.replace({ path: '/', query: { tab: 'query' } })
}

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
const { errors: formErrors, missingText, checkRequired } = useRequiredCheck(() => [
    { field: 'contacts', name: '人员', message: '请选择人员', filled: people.value.length > 0 },
    { field: 'eventmsg', name: '内容', message: '请填写内容', filled: Boolean(form.eventmsg.trim()) },
    ...getKpiRequired(form),
])
watch(people, () => {
    isPeopleTouched = true
})

const isSubmitting = ref(false)
const isSaved = ref(false)
const submitText = computed(() => (isSaved.value ? '保存成功' : '保存'))
let backTimer = null

const onSubmit = async () => {
    if (isSubmitting.value || isSaved.value) return
    if (!checkRequired()) return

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
        backTimer = setTimeout(goBack, 800)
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
