import { useWindowSize } from '@vueuse/core'
import { ref, watch } from 'vue'

// 高度减少超过该值才认为是键盘弹出，排除地址栏收放等小幅变化
const MIN_KEYBOARD_HEIGHT = 150

const isEditing = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '')

/**
 * 手机软键盘是否弹出（安卓弹出键盘时会压缩页面高度，此时收起底部标签栏，给输入区留出空间）。
 * 按高度而不是焦点判断：点提交按钮时输入框会先失焦，若此时布局变化会点不中按钮
 */
export function useKeyboardOpen() {
    const { width, height } = useWindowSize()
    const isKeyboardOpen = ref(false)
    let fullHeight = height.value

    watch([width, height], ([w, h], [prevWidth]) => {
        const editing = isEditing() && window.matchMedia('(pointer: coarse)').matches
        fullHeight = w !== prevWidth || !editing ? h : Math.max(fullHeight, h)
        isKeyboardOpen.value = editing && fullHeight - h > MIN_KEYBOARD_HEIGHT
    })

    return isKeyboardOpen
}
