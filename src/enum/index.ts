export enum IssuesStatus {}

// 正向事项列表
export const POSITIVE_KPI_OPTIONS = [
    '主动进取，以身作则',
    '践行文化，自我驱动',
    '谋篇布局，架构清晰',
    '建标推行，复盘优化',
    '当断则断，敢担责任',
]

// 负向事项列表
export const NEGATIVE_KPI_OPTIONS = [
    '消极应付，怕得罪人',
    '被动应付，缺乏斗志',
    '缺乏全局，章法混乱',
    '无视标准，凭经验办事',
    '议而不决，推诿甩锅',
]

// 获取所有 KPI 选项
export const getAllKpiOptions = () => [...POSITIVE_KPI_OPTIONS, ...NEGATIVE_KPI_OPTIONS]