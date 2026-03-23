<script setup lang="ts">
    import { INPUT_KEY } from '../../utils/input-context';
    import { cn } from '@/lib/utils';

    const props = defineProps<{
        hasError?: boolean;
        class?: string;
    }>();

    const isFocused = ref(false);
    const hasError = computed(() => props.hasError ?? false);

    provide(INPUT_KEY, {
        isFocused,
        setFocused: (v: boolean) => {
            isFocused.value = v;
        },
        hasError,
    });
</script>

<template>
    <div :class="cn('mb-4', props.class)">
        <slot />
    </div>
</template>
