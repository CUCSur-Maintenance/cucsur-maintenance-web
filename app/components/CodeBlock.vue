<script setup lang="ts">
	import { ref, watch } from 'vue';
	import { codeToHtml } from 'shiki';

	const props = withDefaults(
		defineProps<{
			code: string;
			lang?: string;
			theme?: string;
		}>(),
		{
			lang: 'html',
			theme: 'catppuccin-mocha',
		}
	);

	const highlightedCode = ref('');

	// We use a watcher to handle dynamic code changes if needed
	watch(
		() => [props.code, props.lang, props.theme],
		async () => {
			highlightedCode.value = await codeToHtml(props.code, {
				lang: props.lang,
				theme: props.theme,
			});
		},
		{ immediate: true }
	);
</script>

<template>
	<div v-html="highlightedCode" class="shiki-code-wrapper" />
</template>

<style scoped>
	@reference "../assets/css/main.css";

	.shiki-code-wrapper {
		@apply overflow-hidden rounded-xl border-2 border-foreground;
		min-height: 1em;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);
	}

	/* Overriding Shiki's default pre styles to match the project's brutalist aesthetic */
	:deep(pre) {
		@apply !m-0 !p-4 !text-sm !leading-relaxed !overflow-x-auto;
	}

	:deep(code) {
		@apply !bg-transparent !p-0 !border-none !shadow-none;
	}
</style>
