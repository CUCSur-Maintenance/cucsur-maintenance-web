<!--
    DotBackground
    Componente de fondo con patrón de puntos. Se adapta a cualquier contenedor.

    Props:
        color        — Color de fondo            (default: #ffffff)
        dot-color    — Color de los puntos       (default: rgba(0,0,0,0.35))
        dot-size     — Tamaño del punto en px    (default: 1)
        dot-spacing  — Separación entre puntos   (default: 20)
        class        — Clases para tamaño, forma, padding, etc.

    Ejemplos:
    Página completa:
        <DotBackground class="min-h-screen w-full"> ... </DotBackground>

    Card:
        <DotBackground class="rounded-xl border-2 p-6"> ... </DotBackground>

    Personalizado:
        <DotBackground color="#1a1a2e" dot-color="rgba(255,255,255,0.2)" :dot-spacing="30" class="p-8">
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

    const bg = computed(() => props.color ?? '#ffffff');
    const dot = computed(() => props.dotColor ?? 'rgba(0,0,0,0.35)');
    const size = computed(() => props.dotSize ?? 1);
    const spacing = computed(() => props.dotSpacing ?? 20);

    const style = computed(() => ({
        backgroundColor: bg.value,
        backgroundImage: `radial-gradient(circle at ${size.value}px ${size.value}px, ${dot.value} ${size.value}px, transparent 0)`,
        backgroundSize: `${spacing.value}px ${spacing.value}px`,
    }));
</script>

<template>
    <div :style="style" :class="props.class">
        <slot />
    </div>
</template>
