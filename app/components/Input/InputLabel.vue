<script setup lang="ts">
    defineProps<{ class?: string }>();
    import { cn } from '@/lib/utils';
</script>

<template>
    <span :class="cn('mb-1 block font-sans text-base font-medium text-foreground', $props.class)">
        <slot />
    </span>
</template>
