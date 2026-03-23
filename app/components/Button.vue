<script setup lang="ts">
    import { Icon } from '@iconify/vue';
    import { cn } from '@/lib/utils';

    type Variant = 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost';
    type Size = 'sm' | 'md' | 'lg';

    const props = defineProps<{
        label?: string;
        variant?: Variant;
        size?: Size;
        disabled?: boolean;
        uppercase?: boolean;
        icon?: string;
        class?: string;
    }>();

    const variantClasses: Record<Variant, string> = {
        primary: 'bg-primary text-white border-foreground',
        secondary: 'bg-brutalist-green text-foreground border-foreground',
        destructive: 'bg-brutalist-red text-white border-foreground',
        outline: 'bg-background text-foreground border-foreground',
        ghost: 'bg-transparent text-foreground border-transparent shadow-none! active:translate-x-0! active:translate-y-0!',
    };

    const sizeClasses: Record<Size, string> = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-5 py-2.5 text-base',
        lg: 'px-7 py-3.5 text-lg',
    };

    const variant = computed(() => props.variant ?? 'primary');
    const size = computed(() => props.size ?? 'md');

    const classes = computed(() =>
        cn(
            'btn',
            variantClasses[variant.value],
            sizeClasses[size.value],
            props.uppercase && 'uppercase',
            props.disabled && 'opacity-50 cursor-not-allowed',
            props.class,
        ),
    );
</script>

<template>
    <button :disabled="disabled" :class="classes">
        <slot>{{ label }}</slot>
        <Icon v-if="icon" :icon="icon" />
    </button>
</template>

<style scoped>
    @reference '~/assets/css/main.css';

    .btn {
        @apply inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 font-display font-bold tracking-wide transition-all duration-100 ease-out select-none;

        /* Brutalist hard shadow — reemplaza el View wrapper de RN */
        box-shadow: 3px 3px 0px 0px var(--color-shadow);
    }

    .btn:not(:disabled):active {
        transform: translate(3px, 3px);
        box-shadow: none;
    }
</style>
