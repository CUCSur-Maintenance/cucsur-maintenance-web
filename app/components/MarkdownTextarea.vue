<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { onMounted, ref, watch } from 'vue';

	const modelValue = defineModel<string>({ default: '' });

	const props = defineProps<{
		placeholder?: string;
		class?: string;
	}>();

	const editorRef = ref<HTMLDivElement | null>(null);

	// Active states for toolbar buttons
	const activeStates = ref({
		bold: false,
		italic: false,
		underline: false,
		list: false,
	});

	function updateActiveStates() {
		if (!editorRef.value) return;
		const doc = document as any;
		activeStates.value.bold = doc.queryCommandState('bold');
		activeStates.value.italic = doc.queryCommandState('italic');
		activeStates.value.underline = doc.queryCommandState('underline');
		activeStates.value.list = doc.queryCommandState('insertUnorderedList');
	}

	// Flag to prevent cursor jumping when updating from modelValue
	let isLocalChange = false;

	function updateModelValue() {
		if (!editorRef.value) return;
		isLocalChange = true;
		modelValue.value = editorRef.value.innerHTML;
		isLocalChange = false;
	}

	watch(modelValue, (newVal) => {
		if (isLocalChange || !editorRef.value) return;
		// Sync the innerHTML with the new value if it differs
		if (editorRef.value.innerHTML !== newVal) {
			editorRef.value.innerHTML = newVal || '';
		}
	});

	onMounted(() => {
		if (editorRef.value) {
			editorRef.value.innerHTML = modelValue.value || '';
			checkEmpty();
			updateActiveStates();
		}
	});

	function format(command: string, value: string = '') {
		(document as any).execCommand(command, false, value);
		updateModelValue();
		checkEmpty();
		updateActiveStates();
		if (editorRef.value) {
			editorRef.value.focus();
		}
	}

	// Helper to handle placeholder visibility
	const isEmpty = ref(true);
	function checkEmpty() {
		if (!editorRef.value) return;
		const text = editorRef.value.textContent || '';
		const html = editorRef.value.innerHTML || '';
		// Check if it's empty or only contains empty tags
		isEmpty.value = text.trim().length === 0 && html !== '<br>';
	}

	function handleInput() {
		checkEmpty();
		updateModelValue();
	}

	function handleKeyDown(event: KeyboardEvent) {
		const isMeta = event.ctrlKey || event.metaKey;
		if (!isMeta) return;

		switch (event.key.toLowerCase()) {
			case 'b':
				event.preventDefault();
				format('bold');
				break;
			case 'i':
				event.preventDefault();
				format('italic');
				break;
			case 'u':
				event.preventDefault();
				format('underline');
				break;
		}
	}

	function onFocus() {
		checkEmpty();
		updateActiveStates();
	}
</script>

<template>
	<div
		class="flex flex-col overflow-hidden rounded-xl border-2 border-outline bg-surface-container-high shadow-[2px_2px_0_0_var(--color-shadow)]"
	>
		<!-- Editor Area -->
		<div class="relative min-h-64 bg-transparent text-on-surface">
			<div
				ref="editorRef"
				contenteditable="true"
				class="wysiwyg-editor min-h-64 p-3 text-base leading-relaxed outline-hidden focus:outline-hidden"
				@input="handleInput"
				@blur="updateModelValue"
				@focus="onFocus"
				@keydown="handleKeyDown"
				@keyup="updateActiveStates"
				@mouseup="updateActiveStates"
			></div>
			<!-- Custom Placeholder -->
			<div
				v-if="isEmpty && placeholder"
				class="pointer-events-none absolute top-3 left-3 text-base text-on-surface-variant select-none"
			>
				{{ placeholder }}
			</div>
		</div>
		<!-- Toolbar -->
		<div
			class="flex items-center gap-2 border-t-2 border-outline bg-zinc-50 p-2 dark:bg-zinc-900"
		>
			<button
				type="button"
				class="btn mb-1 cursor-pointer py-2 transition-all select-none"
				:class="activeStates.bold ? 'text-white!' : 'btn--nothing p-2 text-on-surface'"
				title="Negrita (Ctrl+B)"
				@mousedown.prevent="format('bold')"
			>
				<Icon icon="heroicons:bold" width="16" />
			</button>
			<button
				type="button"
				class="btn mb-1 cursor-pointer py-2 transition-all select-none"
				:class="activeStates.italic ? 'text-zinc-50!' : 'btn--nothing p-2 text-on-surface'"
				title="Itálica (Ctrl+I)"
				@mousedown.prevent="format('italic')"
			>
				<Icon icon="heroicons:italic" width="16" />
			</button>
			<button
				type="button"
				class="btn mb-1 cursor-pointer py-2 underline transition-all select-none"
				:class="
					activeStates.underline ? 'text-zinc-50!' : 'btn--nothing p-2 text-on-surface'
				"
				title="Subrayado (Ctrl+U)"
				@mousedown.prevent="format('underline')"
			>
				<Icon icon="heroicons:underline" width="16" />
			</button>
			<button
				type="button"
				class="btn mb-1 cursor-pointer py-2 underline transition-all select-none"
				:class="activeStates.list ? 'text-zinc-50!' : 'btn--nothing p-2 text-on-surface'"
				title="Lista Desordenada"
				@mousedown.prevent="format('insertUnorderedList')"
			>
				<Icon icon="heroicons:list-bullet" width="16" />
			</button>
		</div>
	</div>
</template>

<style scoped>
	.wysiwyg-editor {
		word-break: break-word;
	}
	.wysiwyg-editor :deep(ul) {
		list-style-type: disc !important;
		padding-left: 1.5rem !important;
		margin-top: 0.5rem !important;
		margin-bottom: 0.5rem !important;
	}
	.wysiwyg-editor :deep(ol) {
		list-style-type: decimal !important;
		padding-left: 1.5rem !important;
		margin-top: 0.5rem !important;
		margin-bottom: 0.5rem !important;
	}
</style>
