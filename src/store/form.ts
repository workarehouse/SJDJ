import { defineStore } from 'pinia'

export const useFormStore = defineStore('form', {
    state: () => ({
        id: '',
        eventmsg: '',
        kpisty: '',
        logsty: '',
        kpiselect: '', // 具体事项
        kpiselectOther: '', // 具体事项选「其他」时的文本
    }),
    actions: {
        setForm(data) {
            this.id = data.id || ''
            this.eventmsg = data.eventmsg || ''
            this.kpisty = data.kpisty ?? ''
            this.logsty = data.logsty ?? ''
            this.kpiselect = data.kpiselect || ''
            this.kpiselectOther = data.kpiselectOther || ''
        },
        resetForm() {
            this.id = ''
            this.eventmsg = ''
            this.kpisty = ''
            this.logsty = ''
            this.kpiselect = ''
            this.kpiselectOther = ''
        },
    },
})
