import { useMediaQuery } from '@vueuse/core'

/** 是否为电脑布局，断点与 Tailwind 的 md 一致 */
export const useIsDesktop = () => useMediaQuery('(min-width: 768px)')
