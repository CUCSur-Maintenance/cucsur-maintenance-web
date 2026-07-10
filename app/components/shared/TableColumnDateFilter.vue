<script setup lang="ts">
	import { ref, computed } from 'vue';
	import { Icon } from '@iconify/vue';
	import { onClickOutside } from '@vueuse/core';

	defineProps<{
		label: string;
	}>();

	const startDate = defineModel<string>('startDate', { default: '' });
	const endDate = defineModel<string>('endDate', { default: '' });

	const isOpen = ref(false);
	const dropdownRef = ref<HTMLElement | null>(null);

	onClickOutside(dropdownRef, () => {
		isOpen.value = false;
	});

	const hasActiveDate = computed(() => !!startDate.value || !!endDate.value);
</script>

<template>
	<div ref="dropdownRef" class="relative inline-block text-left">
		<button
			type="button"
			@click="isOpen = !isOpen"
			class="inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-wide text-foreground uppercase transition-opacity hover:opacity-80 focus:outline-none"
		>
			<span>{{ label }}</span>
			<Icon
				:icon="hasActiveDate ? 'ion:funnel' : 'ion:chevron-down-outline'"
				class="text-[10px]"
				:class="hasActiveDate ? 'text-foreground' : 'text-muted-foreground'"
			/>
		</button>

		<Transition name="fade-slide">
			<div
				v-if="isOpen"
				class="absolute right-0 z-50 mt-2 min-w-[240px] origin-top-right rounded-2xl bg-background p-4 font-sans text-xs text-foreground shadow-md focus:outline-none"
			>
				<div class="flex flex-col gap-3">
					<div class="flex flex-col gap-1">
						<label for="popover-startDate" class="text-xs font-bold normal-case"
							>Desde</label
						>
						<input
							id="popover-startDate"
							class="py-2"
							v-model="startDate"
							type="date"
						/>
					</div>

					<div class="flex flex-col gap-1">
						<label for="popover-endDate" class="text-xs font-bold normal-case"
							>Hasta</label
						>
						<input id="popover-endDate" class="py-2" v-model="endDate" type="date" />
					</div>

					<div v-if="hasActiveDate" class="mt-1 flex justify-end">
						<button
							type="button"
							@click="
								startDate = '';
								endDate = '';
							"
							class="cursor-pointer text-sm font-bold text-danger hover:underline"
						>
							Limpiar rango
						</button>
					</div>
				</div>
			</div>
		</Transition>
	</div>
</template>

<style scoped>
	/* Fade & Slide transition */
	.fade-slide-enter-active,
	.fade-slide-leave-active {
		transition:
			opacity 0.15s ease,
			transform 0.15s ease;
	}
	.fade-slide-enter-from,
	.fade-slide-leave-to {
		opacity: 0;
		transform: scale(0.95) translateY(-5px);
	}
</style>
