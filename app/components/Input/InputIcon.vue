<script setup lang="ts">
    import { Icon } from '@iconify/vue';
    import { cn } from '@/lib/utils';

    defineProps<{
        icon: string;
        size?: number;
        class?: string;
    }>();
</script>

<template>
    <span :class="cn('flex items-center pl-4 text-foreground', $props.class)">
        <Icon :icon="icon" :width="size ?? 24" :height="size ?? 24" />
    </span>
</template>
