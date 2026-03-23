<script setup lang="ts">
    import { cn } from '@/lib/utils';

    type TextVariant =
        | 'h1'
        | 'h2'
        | 'h3'
        | 'body'
        | 'bodySemiBold'
        | 'bodyBold'
        | 'label'
        | 'caption';

    const props = defineProps<{
        variant?: TextVariant;
        color?: string;
        type?: 'solid' | 'muted' | 'brand';
        muted?: boolean;
        brand?: boolean;
        solid?: boolean;
        uppercase?: boolean;
        as?: string;
        class?: string;
    }>();

    const variantClasses: Record<TextVariant, string> = {
        h1: 'font-display-bold text-2xl',
        h2: 'font-display-bold text-xl',
        h3: 'font-display-semibold text-lg',
        body: 'font-sans text-base',
        bodySemiBold: 'font-sans-semibold text-base',
        bodyBold: 'font-sans-bold text-base',
        label: 'font-sans-medium text-sm',
        caption: 'font-sans text-xs',
    };

    const variantTags: Record<TextVariant, string> = {
        h1: 'h1',
        h2: 'h2',
        h3: 'h3',
        body: 'p',
        bodySemiBold: 'p',
        bodyBold: 'p',
        label: 'span',
        caption: 'span',
    };

    const tag = computed(() => props.as ?? variantTags[props.variant ?? 'body']);

    const colorClass = computed((): string => {
        if (props.muted || props.type === 'muted') return 'text-muted-foreground';
        if (props.brand || props.type === 'brand') return 'text-primary';
        if (props.solid || props.type === 'solid') return 'text-foreground';
        if (props.color && !props.color.startsWith('#')) return `text-${props.color}`;
        return 'text-foreground';
    });

    // Hex colors no pueden ser clases dinámicas de Tailwind — usamos style inline
    const colorStyle = computed(() =>
        props.color?.startsWith('#') ? { color: props.color } : undefined,
    );

    const classes = computed(() =>
        cn(
            variantClasses[props.variant ?? 'body'],
            colorClass.value,
            props.uppercase && 'uppercase',
            props.class,
        ),
    );
</script>

<template>
    <component :is="tag" :class="classes" :style="colorStyle">
        <slot />
    </component>
</template>
