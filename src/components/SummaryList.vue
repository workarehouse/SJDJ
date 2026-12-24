<template>
    <dl class="rounded-xl bg-page px-3.5 py-1">
        <div v-for="row in rows" :key="row.label" class="flex gap-3 py-[9px] text-sm">
            <dt class="w-[84px] shrink-0 text-ink-muted">{{ row.label }}</dt>
            <dd class="line-clamp-3 min-w-0 flex-1 break-words text-ink">{{ row.value }}</dd>
        </div>
    </dl>
</template>

<script setup>
defineProps({ rows: { type: Array, required: true } })
</script>
