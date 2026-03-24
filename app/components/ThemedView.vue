<!--
	ThemedView — Tarjeta con estilo brutalista, soporte para temas y animación al presionar.

	Props:
	  borderRadius?      number          Radio de borde en px. Por defecto 12.
	  borderWidth?       number          Ancho del borde en px. Por defecto 2.
	  borderStyle?       string          Estilo CSS del borde. Por defecto 'solid'.
	  shadowOffset?      0 | 1 | 2 | 3  Profundidad de la sombra (0 = sin sombra). Por defecto 1.
	  shadowColor?       string          Color hex o CSS de la sombra primaria. Por defecto var(--color-shadow).
	  withDoubleShadow?  boolean         Activa segunda capa de sombra detrás de la primaria. Por defecto false.
	  doubleShadowColor? string          Color hex de la sombra secundaria. Por defecto '#9ca3af' (gray-400).
	  backgroundColor?   string          Color de fondo de la tarjeta. Por defecto var(--color-background).
	  borderColor?       string          Color del borde. Por defecto var(--color-foreground).
	  onPress?           () => void      Si se provee, la tarjeta se vuelve presionable con animación brutalista.
	  class?             string          Clases adicionales para el contenedor.

	Uso básico:
	  <ThemedView>
	    <p>Contenido</p>
	  </ThemedView>

	Con sombra más profunda y doble capa:
	  <ThemedView :shadow-offset="2" with-double-shadow>
	    <p>Tarjeta con profundidad</p>
	  </ThemedView>

	Presionable con callback:
	  <ThemedView :on-press="() => console.log('press')">
	    <p>Haz click</p>
	  </ThemedView>

	Con colores personalizados:
	  <ThemedView shadow-color="#ff6b6b" border-color="#ff6b6b" background-color="#fff0f0" :border-radius="8">
	    <p>Tarjeta roja</p>
	  </ThemedView>
-->
<script setup lang="ts">
import { cn } from '@/lib/utils';

type ShadowDepth = 0 | 1 | 2 | 3;

// Offset en px de la sombra primaria (más cercana al card)
const OFFSET_MAP: Record<ShadowDepth, number> = { 0: 0, 1: 2, 2: 4, 3: 8 };
// Offset en px de la sombra secundaria (más alejada, visible detrás de la primaria)
const SECONDARY_OFFSET_MAP: Record<ShadowDepth, number> = { 0: 0, 1: 8, 2: 12, 3: 16 };

const props = withDefaults(
	defineProps<{
		/** Radio de borde en px. Por defecto 12 (equivale a rounded-xl). */
		borderRadius?: number;
		/** Ancho del borde. Por defecto 2. */
		borderWidth?: number;
		/** Estilo del borde. Por defecto 'solid'. */
		borderStyle?: string;
		/** Profundidad de la sombra offset (0 = sin sombra). Por defecto 1. */
		shadowOffset?: ShadowDepth;
		/** Color hex de la sombra primaria. Por defecto var(--color-shadow). */
		shadowColor?: string;
		/** Activa una segunda capa de sombra para mayor profundidad. */
		withDoubleShadow?: boolean;
		/** Color hex de la sombra secundaria. Por defecto gray-400. */
		doubleShadowColor?: string;
		/** Color de fondo de la tarjeta. Por defecto var(--color-background). */
		backgroundColor?: string;
		/** Color del borde. Por defecto var(--color-foreground). */
		borderColor?: string;
		/** Si se provee, la tarjeta se vuelve presionable con animación brutalista. */
		onPress?: () => void;
		class?: string;
	}>(),
	{
		borderRadius: 12,
		borderWidth: 2,
		borderStyle: 'solid',
		shadowOffset: 1,
		withDoubleShadow: false,
		doubleShadowColor: '#9ca3af',
	},
);

const primaryOffset = computed(() => OFFSET_MAP[props.shadowOffset]);
const secondaryOffset = computed(() => SECONDARY_OFFSET_MAP[props.shadowOffset]);
const hasShadow = computed(() => props.shadowOffset > 0);
const isPressable = computed(() => !!props.onPress);

const resolvedShadowColor = computed(() => props.shadowColor ?? 'var(--color-shadow)');
const resolvedBorderColor = computed(() => props.borderColor ?? 'var(--color-foreground)');
const resolvedBackgroundColor = computed(() => props.backgroundColor ?? 'var(--color-background)');

/*
 * CSS custom properties inyectadas via :style.
 * Las clases de Tailwind con arbitrary values las consumen como var(--tv-*).
 * Separar colores/tamaños en vars evita regenerar clases dinámicas.
 */
const cssVars = computed(() => ({
	'--tv-offset': `${primaryOffset.value}px`,
	'--tv-offset2': `${secondaryOffset.value}px`,
	'--tv-shadow': resolvedShadowColor.value,
	'--tv-shadow2': props.doubleShadowColor,
	borderRadius: `${props.borderRadius}px`,
	borderWidth: `${props.borderWidth}px`,
	borderStyle: props.borderStyle,
	borderColor: resolvedBorderColor.value,
	backgroundColor: resolvedBackgroundColor.value,
}));

/*
 * box-shadow brutalista: la sombra primaria (offset pequeño) va PRIMERO en la lista
 * y se renderiza encima; la secundaria (offset mayor) queda detrás y asoma en diagonal.
 * Orden CSS box-shadow: primer valor = más al frente.
 */
const shadowClass = computed(() => {
	if (!hasShadow.value) return '';
	const primary = '[box-shadow:var(--tv-offset)_var(--tv-offset)_0_0_var(--tv-shadow)]';
	const double =
		'[box-shadow:var(--tv-offset)_var(--tv-offset)_0_0_var(--tv-shadow),var(--tv-offset2)_var(--tv-offset2)_0_0_var(--tv-shadow2)]';
	return props.withDoubleShadow ? double : primary;
});

function handleClick() {
	props.onPress?.();
}
</script>

<template>
	<div
		:class="
			cn(
				'overflow-hidden p-4 transition-[transform,box-shadow] duration-100 ease-out',
				shadowClass,
				isPressable && 'tv-pressable cursor-pointer select-none',
				props.class,
			)
		"
		:style="cssVars"
		@click="handleClick"
	>
		<slot />
	</div>
</template>

<style scoped>
@reference '@/assets/css/main.css';

/* Estado pressed: el card se desplaza hacia la sombra y esta desaparece (efecto brutalista) */
.tv-pressable:active {
	transform: translate(var(--tv-offset), var(--tv-offset));
	box-shadow: none;
}
</style>
