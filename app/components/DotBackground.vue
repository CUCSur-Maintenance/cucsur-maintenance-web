<!--
    DotBackground
    Componente de fondo con patrón de puntos. Se adapta a cualquier contenedor.

    Props:
        color        — Clase Tailwind de fondo         (default: 'bg-white')
        dot-color    — Color de los puntos (CSS)       (default: rgba(0,0,0,0.35))
        dot-size     — Tamaño del punto en px          (default: 1)
        dot-spacing  — Separación entre puntos en px   (default: 20)
        class        — Clases para tamaño, forma, padding, etc.

    Ejemplos:
    Página completa:
        <DotBackground class="min-h-screen w-full"> ... </DotBackground>

    Card:
        <DotBackground color="bg-gray-50" class="rounded-xl border-2 p-6"> ... </DotBackground>

    Personalizado:
        <DotBackground color="bg-slate-900" dot-color="rgba(255,255,255,0.2)" :dot-spacing="30" class="p-8">
        ...
        </DotBackground>
-->
<script setup lang="ts">
    const props = defineProps<{
        color?: string;
        dotColor?: string;
        dotSize?: number;
        dotSpacing?: number;
        class?: string;
    }>();

    import { cn } from '@/lib/utils';

    const dot = computed(() => props.dotColor ?? 'rgba(0,0,0,0.35)');
    const size = computed(() => props.dotSize ?? 1);
    const spacing = computed(() => props.dotSpacing ?? 20);

    const dotStyle = computed(() => ({
        backgroundImage: `radial-gradient(circle at ${size.value}px ${size.value}px, ${dot.value} ${size.value}px, transparent 0)`,
        backgroundSize: `${spacing.value}px ${spacing.value}px`,
    }));
</script>

<template>
    <div :style="dotStyle" :class="cn(props.color ?? 'bg-white', props.class)">
        <slot />
    </div>
</template>
