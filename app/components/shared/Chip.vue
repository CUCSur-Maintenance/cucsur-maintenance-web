<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	const props = withDefaults(
		defineProps<{
			label?: string;
			icon?: string;
			bgColor?: string;
			textColor?: string;
		}>(),
		{
			label: '',
			icon: '',
			bgColor: '',
			textColor: '',
		},
	);

	const isColor = (value: string) => /^(#|rgb|hsl|var\()/.test(value);

	const bgClass = computed(() =>
		props.bgColor && !isColor(props.bgColor) ? props.bgColor : 'bg-surface-container',
	);
	const textClass = computed(() =>
		props.textColor && !isColor(props.textColor) ? props.textColor : 'text-on-surface',
	);
	const style = computed(() => ({
		...(props.bgColor && isColor(props.bgColor) ? { backgroundColor: props.bgColor } : {}),
		...(props.textColor && isColor(props.textColor) ? { color: props.textColor } : {}),
	}));
</script>

<template>
	<span class="tag" :class="[bgClass, textClass]" :style="style">
		<Icon v-if="icon" :icon="icon" class="shrink-0 text-sm" />
		<slot>{{ label }}</slot>
	</span>
</template>
