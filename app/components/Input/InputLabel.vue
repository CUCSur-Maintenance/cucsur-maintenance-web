<script setup lang="ts">
    defineProps<{ class?: string }>();
    import { cn } from '@/lib/utils';
</script>

<template>
    <span :class="cn('mb-1 block text-label font-sans font-semibold', $props.class)">
        <slot />
    </span>
</template>
