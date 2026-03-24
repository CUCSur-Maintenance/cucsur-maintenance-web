<script setup lang="ts">
    import { Icon } from '@iconify/vue';
    import { cn } from '@/lib/utils';

    const show = defineModel<boolean>({ default: false });

    defineProps<{ class?: string }>();
</script>

<template>
    <button
        type="button"
        :class="cn('flex items-center pr-4 text-foreground', $props.class)"
        @click="show = !show"
    >
        <Icon
            :icon="show ? 'ion:eye-off-outline' : 'ion:eye-outline'"
            :width="24"
            :height="24"
        />
    </button>
</template>
