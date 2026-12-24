type ToastType = 'success' | 'info' | 'error'

interface ToastOptions {
    message: string
    delay?: number // 显示时长（毫秒）
}

type ToastInput = string | ToastOptions

// 图标：勾 / i / 叹号，不只靠颜色区分
const ICONS: Record<ToastType, { color: string; path: string }> = {
    success: { color: 'text-success', path: 'M6.2 10.3 8.8 12.9 13.8 7.4' },
    info: { color: 'text-primary', path: 'M10 9.2v4.6M10 6.3v.1' },
    error: { color: 'text-error', path: 'M10 5.9v4.9M10 13.7v.1' },
}

const getContainer = (): HTMLElement => {
    let container = document.getElementById('toast-container')
    if (!container) {
        container = document.createElement('div')
        container.id = 'toast-container'
        // 多条提示依次向下排列；容器本身不挡点击
        container.className = 'pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+12px)] z-[3000] flex flex-col items-center gap-2 px-4'
        document.body.appendChild(container)
    }
    return container
}

const show = (type: ToastType, input: ToastInput) => {
    const { message, delay = 3000 } = typeof input === 'string' ? { message: input } : input
    const { color, path } = ICONS[type]

    const toast = document.createElement('div')
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status')
    toast.className = 'pointer-events-auto flex w-full max-w-sm animate-rise items-start gap-2.5 rounded-[14px] bg-white pl-4 shadow-menu'
    toast.innerHTML = `
        <svg class="mt-3 h-5 w-5 shrink-0 ${color}" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="currentColor" />
            <path d="${path}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p class="min-w-0 flex-1 break-words py-[11px] text-[15px] leading-[22px] text-ink"></p>
        <button type="button" aria-label="关闭提示" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted">
            <svg class="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
        </button>
    `
    // 提示内容来自后端，按纯文本写入
    toast.querySelector('p')!.textContent = message
    toast.querySelector('button')!.addEventListener('click', () => toast.remove())

    getContainer().appendChild(toast)
    setTimeout(() => toast.remove(), delay)
}

const Toast = {
    success: (input: ToastInput) => show('success', input),
    info: (input: ToastInput) => show('info', input),
    error: (input: ToastInput) => show('error', input),
}

export default Toast
