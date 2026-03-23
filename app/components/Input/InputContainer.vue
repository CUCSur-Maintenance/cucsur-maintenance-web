<script setup lang="ts">
    import { INPUT_KEY } from '../../utils/input-context';
    import { cn } from '@/lib/utils';

    defineProps<{ class?: string }>();

    const { isFocused, hasError } = inject(INPUT_KEY)!;
</script>

<template>
    <!-- Capa de sombra offset (efecto brutalista) -->
    <div class="rounded-xl" style="box-shadow: 2px 2px 0 0 var(--color-shadow)">
        <div
            :class="
                cn(
                    'flex-row items-center rounded-xl border-2 border-foreground bg-background',
                    'flex flex-row items-center',
                    'transition-colors duration-150',
                    isFocused && 'bg-background-focused',
                    hasError && 'border-brutalist-red',
                    $props.class,
                )
            "
        >
            <slot />
        </div>
    </div>
</template>
