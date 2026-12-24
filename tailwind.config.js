/** @type {import('tailwindcss').Config} */
const animate = require('tailwindcss-animate')
const defaultTheme = require('tailwindcss/defaultTheme')

// 颜色取自 src/style/main.css 中的 :root 变量（RGB 三元组），支持 bg-primary/10 这类透明度写法
const token = name => `rgb(var(--c-${name}) / <alpha-value>)`

export default {
    darkMode: ['class'],
    content: ['./index.html', './pages/**/*.{ts,tsx,vue}', './components/**/*.{ts,tsx,vue}', './src/**/*.{ts,tsx,vue}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Microsoft YaHei"', '"Helvetica Neue"', ...defaultTheme.fontFamily.sans]
            },
            colors: {
                // 品牌蓝：图标、选中描边、装饰
                brand: token('brand'),
                primary: {
                    // 按钮底色（白字对比度 4.8:1）
                    DEFAULT: token('primary'),
                    // 链接、选中文字（对比度 5.2:1）
                    text: token('primary-text'),
                    // 浅蓝底上的文字（对比度 5:1 以上）
                    strong: token('primary-strong'),
                    // 次按钮、提示条底色
                    soft: token('primary-soft'),
                    // 选中的筛选胶囊、导航底色
                    tint: token('primary-tint'),
                },
                success: { DEFAULT: token('success'), soft: token('success-soft') },
                danger: { DEFAULT: token('danger'), soft: token('danger-soft') },
                // 校验提示文字
                error: token('error'),
                warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
                ink: { DEFAULT: token('ink'), secondary: token('ink-secondary'), muted: token('ink-muted') },
                page: token('page'),
                line: token('line'),
                // 搜索框、分段控件底色
                fill: token('fill'),
                // 表单中未选中的选项底色
                option: token('option'),
            },
            borderRadius: {
                card: '16px',
            },
            boxShadow: {
                // 下拉菜单
                'menu': '0 10px 36px rgba(20,24,34,0.2), 0 0 0 1px rgba(20,24,34,0.05)',
                'card': '0 1px 2px rgba(0,0,0,0.05)',
                'card-elevated': '0 2px 10px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)',
                'button-primary': '0 4px 16px rgba(38,126,240,0.38)',
            },
            keyframes: {
                // 内容出现时淡入并轻微上移
                rise: {
                    from: { opacity: 0, transform: 'translateY(8px)' },
                    to: { opacity: 1, transform: 'none' }
                },
                'accordion-down': {
                    from: { height: 0 },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: 0 }
                },
                // 校验失败时出错卡片左右抖动
                shake: {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '20%, 60%': { transform: 'translateX(-6px)' },
                    '40%, 80%': { transform: 'translateX(6px)' }
                }
            },
            animation: {
                rise: 'rise 0.26s cubic-bezier(0.2, 0, 0, 1) backwards',
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                shake: 'shake 0.3s ease-in-out'
            }
        }
    },
    plugins: [
        require("@tailwindcss/typography"), //Tailwind CSS 排版
        require('@tailwindcss/forms'), //Tailwind CSS 表单
        require('tailwindcss-debug-screens'), //Tailwind CSS 调试屏幕
        animate
    ]
}
