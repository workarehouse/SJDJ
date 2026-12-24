<template>
    <van-pull-refresh v-model="isRefreshing" pulling-text="下拉刷新" loosing-text="松开刷新" loading-text="正在刷新" :success-text="successText"
        class="!overflow-visible [--van-pull-refresh-head-font-size:13px] [--van-loading-spinner-color:rgb(var(--c-ink-muted))] [--van-loading-text-color:rgb(var(--c-ink-muted))] [--van-pull-refresh-head-text-color:rgb(var(--c-ink-muted))]"
        :style="{ '--pull-offset': `${offset}px` }" @change="offset = $event.distance" @refresh="onRefresh">
        <slot />
    </van-pull-refresh>
</template>

<script setup>
// 模板说明：Vant 默认 overflow: hidden 会让里面的搜索栏无法吸顶，所以改为 visible
import { ref } from 'vue'

const props = defineProps({
    // 重新加载数据，返回是否成功
    refresh: { type: Function, required: true },
})

const isRefreshing = ref(false)
// 内容当前下移的距离，吸顶栏用 --pull-offset 抵消，刷新中往下滑时才不会悬空
const offset = ref(0)
// 成功才显示「已更新」；失败提示由 http 统一弹出
const successText = ref('')

const onRefresh = async () => {
    let isUpdated = false
    try {
        isUpdated = await props.refresh()
    } finally {
        successText.value = isUpdated ? '已更新' : ''
        isRefreshing.value = false
    }
}
</script>
