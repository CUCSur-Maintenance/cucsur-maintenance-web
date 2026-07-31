<script setup lang="ts">
	import DOMPurify from 'dompurify';
	import MarkdownIt from 'markdown-it';
	import { onMounted, ref, watch } from 'vue';

	const props = defineProps<{
		content: string;
	}>();

	// Robust MarkdownIt constructor resolver
	const MarkdownItConstructor =
		typeof MarkdownIt === 'function' ? MarkdownIt : (MarkdownIt as any).default;

	const md = new MarkdownItConstructor({
		html: true,
		linkify: true,
		typographer: true,
	});

	const rendered = ref(props.content || '');

	// Robust DOMPurify sanitizer resolver
	function sanitizeHtml(html: string) {
		if (!import.meta.client) {
			return html; // Don't run DOMPurify on server to avoid window issues
		}

		try {
			// 1. Direct sanitize call if DOMPurify is already instantiated
			if (typeof DOMPurify.sanitize === 'function') {
				return DOMPurify.sanitize(html);
			}

			// 2. Resolve default export
			const purify = typeof DOMPurify === 'function' ? DOMPurify : (DOMPurify as any).default;
			if (purify) {
				if (typeof purify.sanitize === 'function') {
					return purify.sanitize(html);
				}
				if (typeof purify === 'function') {
					// It's a factory function, call it with window
					const instance = purify(window);
					if (instance && typeof instance.sanitize === 'function') {
						return instance.sanitize(html);
					}
				}
			}
		} catch (e) {
			console.error('DOMPurify sanitization failed, returning raw html', e);
		}
		return html;
	}

	function renderContent() {
		try {
			const raw = md.render(props.content || '');
			rendered.value = sanitizeHtml(raw);
		} catch (e) {
			console.error('Markdown rendering failed, showing raw content', e);
			rendered.value = props.content || '';
		}
	}

	onMounted(() => {
		renderContent();
	});

	watch(
		() => props.content,
		() => {
			renderContent();
		},
		{ immediate: true },
	);
</script>

<template>
	<div class="markdown-body" v-html="rendered"></div>
</template>

<style>
	/* styles for parsed markdown inside .markdown-body */
	.markdown-body ul {
		list-style-type: disc !important;
		padding-left: 1.5rem !important;
		margin-top: 0.5rem !important;
		margin-bottom: 0.5rem !important;
	}
	.markdown-body ol {
		list-style-type: decimal !important;
		padding-left: 1.5rem !important;
		margin-top: 0.5rem !important;
		margin-bottom: 0.5rem !important;
	}
	.markdown-body p {
		margin-top: 0.25rem !important;
		margin-bottom: 0.25rem !important;
		line-height: 1.625 !important;
	}
	.markdown-body strong {
		font-weight: 700 !important;
	}
	.markdown-body em {
		font-style: italic !important;
	}
	.markdown-body u {
		text-decoration: underline !important;
	}
</style>
