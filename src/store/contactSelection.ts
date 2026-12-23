import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useContactSelectionStore = defineStore('contactSelection', () => {
    // 首页新建登记所选人员
    const selectedContacts = ref<any[]>([])
    // 编辑备忘录所选人员：与新建登记分开存放，避免互相带入
    const memoContacts = ref<any[]>([])

    const setSelectedContacts = (contacts: any[]) => {
        selectedContacts.value = Array.isArray(contacts) ? contacts : []
    }

    const clearSelectedContacts = () => {
        selectedContacts.value = []
    }

    const setMemoContacts = (contacts: any[]) => {
        memoContacts.value = Array.isArray(contacts) ? contacts : []
    }

    return {
        selectedContacts,
        memoContacts,
        setSelectedContacts,
        clearSelectedContacts,
        setMemoContacts,
    }
})
