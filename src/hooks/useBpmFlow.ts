import { onBeforeUnmount, onMounted, reactive } from 'vue'
import { markLaunching } from '@/hooks/useLaunching'
import http from '@/utils/http'
import { getBpmSid } from '@/utils/bpmSid'
import Toast from '@/utils/Toast'
import { PROC_TASK, type EventRecord } from '@/utils/eventRecord'

/** 督办流程：查看流程、发起任务单（先核对再发起）。onLaunched 用于发起后刷新列表 */
export function useBpmFlow(onLaunched: () => void) {
    const flow = reactive({
        openingId: '',
        launching: false,
        showConfirm: false,
        target: null as EventRecord | null,
        view,
        askLaunch,
        launch,
    })

    // getsuptskprocurl 按 procsty 返回对应流程的跳转链接；失败提示由 http 统一弹出
    async function view(item: EventRecord, procsty = PROC_TASK) {
        if (!item?.id || flow.openingId) return
        flow.openingId = item.id
        // 点击时同步打开空白新窗口，避免请求返回后再 window.open 被浏览器拦截
        const win = window.open('', '_blank')
        try {
            const sid = await getBpmSid()
            const result: any = await http.post('/qw/getsuptskprocurl', { id: item.id, procsty, sid })
            const url = result?.result
            if (!url) {
                win?.close()
                Toast.info('未获取到跳转地址')
                return
            }
            if (win && !win.closed) win.location.href = url
            else if (!window.open(url, '_blank')) window.location.href = url // 新窗口被拦截时回退为当前页跳转
        } catch {
            win?.close()
        } finally {
            flow.openingId = ''
        }
    }

    function askLaunch(item: EventRecord) {
        if (!item?.id || flow.launching) return
        flow.target = item
        flow.showConfirm = true
    }

    async function launch() {
        if (!flow.target || flow.launching) return
        flow.launching = true
        try {
            const { id } = flow.target
            await http.post('/qw/createsuptskpro', { id })
            markLaunching({ id })
            flow.showConfirm = false
            Toast.success('任务单已发起')
            onLaunched()
        } catch {
            // 失败提示由 http 统一弹出，弹窗保留以便重试
        } finally {
            flow.launching = false
        }
    }

    // 跳转出去或切到后台时收起「跳转中」遮罩
    const clearOpening = () => {
        flow.openingId = ''
    }
    const onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') clearOpening()
    }
    onMounted(() => {
        window.addEventListener('pagehide', clearOpening)
        document.addEventListener('visibilitychange', onVisibilityChange)
    })
    onBeforeUnmount(() => {
        window.removeEventListener('pagehide', clearOpening)
        document.removeEventListener('visibilitychange', onVisibilityChange)
    })

    return flow
}
