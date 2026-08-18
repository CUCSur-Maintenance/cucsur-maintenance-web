<script setup lang="ts">
	import { useEventListener } from '@vueuse/core';
	import { computed, onUnmounted, watch } from 'vue';

	const isOpen = defineModel<boolean>({ default: false });

	const props = withDefaults(
		defineProps<{
			title?: string;
			size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
			closeOnBackdrop?: boolean;
		}>(),
		{
			size: 'sm',
			closeOnBackdrop: true,
		},
	);

	const emit = defineEmits<{
		close: [];
	}>();

	function close() {
		isOpen.value = false;
		emit('close');
	}

	// Close on Escape key
	if (import.meta.client) {
		useEventListener('keydown', (e: KeyboardEvent) => {
			if (e.key === 'Escape' && isOpen.value) {
				close();
			}
		});
	}

	// Prevent background scroll when modal is open
	watch(
		isOpen,
		(value) => {
			if (import.meta.client) {
				if (value) {
					document.body.style.overflow = 'hidden';
				} else {
					document.body.style.overflow = '';
				}
			}
		},
		{ immediate: true },
	);

	onUnmounted(() => {
		if (import.meta.client) {
			document.body.style.overflow = '';
		}
	});

	const sizeClasses = computed(() => {
		switch (props.size) {
			case 'md':
				return 'max-w-md';
			case 'lg':
				return 'max-w-lg';
			case 'xl':
				return 'max-w-xl';
			case '2xl':
				return 'max-w-2xl';
			case '3xl':
				return 'max-w-3xl';
			case '4xl':
				return 'max-w-4xl';
			case '5xl':
				return 'max-w-5xl';
			case 'sm':
			default:
				return 'max-w-sm';
		}
	});
</script>

<template>
	<Teleport to="body">
		<Transition name="modal">
			<div
				v-if="isOpen"
				class="fixed inset-0 z-300 flex items-center justify-center bg-surface-bright/30 px-4 py-8 backdrop-blur-sm"
				@click="closeOnBackdrop ? close() : null"
			>
				<div
					class="modal-content max-h-full w-full overflow-y-auto rounded-3xl bg-surface-dim p-6 shadow-2xl"
					:class="sizeClasses"
					@click.stop
				>
					<!-- Header/Title -->
					<div class="mb-2 flex items-start justify-between gap-4">
						<slot name="header">
							<h3 v-if="title" class="font-super text-xl font-extrabold">
								{{ title }}
							</h3>
						</slot>
					</div>

					<!-- Body Content -->
					<div>
						<slot />
					</div>

					<!-- Footer/Actions -->
					<div v-if="$slots.footer" class="mt-6 flex justify-end gap-3">
						<slot name="footer" />
					</div>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<style scoped>
	/* Hide scrollbar on the modal content */
	.modal-content {
		scrollbar-width: none;
		-ms-overflow-style: none;
	}
	.modal-content::-webkit-scrollbar {
		display: none;
	}

	/* Overlay Fade transition */
	.modal-enter-active,
	.modal-leave-active {
		transition: opacity 0.25s ease;
	}

	.modal-enter-from,
	.modal-leave-to {
		opacity: 0;
	}

	/* Springy scaling transition for the dialog card */
	.modal-enter-active .modal-content,
	.modal-leave-active .modal-content {
		transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.modal-enter-from .modal-content,
	.modal-leave-to .modal-content {
		transform: scale(0.9) translateY(10px);
	}
</style>
