<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Crear Departamento' });

	const errors = ref({ name: '', enrollmentCode: '' });
	const name = ref('');
	const enrollmentCode = ref('');
</script>

<template>
	<div class="mx-auto max-w-125 space-y-4 rounded-3xl bg-white p-7 dark:bg-zinc-950">
		<h1 class="text-left! text-2xl">Crear Departamento</h1>

		<form action="" class="space-y-4">
			<div class="input-group">
				<label class="input-label" for="name">Nombre<span>*</span></label>

				<div class="input-box" :class="{ 'input-box--error': !!errors.name }">
					<span class="input-icon">
						<Icon icon="ion:text" :width="24" :height="24" />
					</span>

					<input
						v-model="name"
						id="name"
						class="input-field"
						type="text"
						placeholder="EJ. laboratorio de Química"
					/>
				</div>

				<!-- <Transition ...>
					<span v-if="errors.name" class="input-error">{{ errors.name }}</span>
				</Transition> -->
			</div>

			<div class="input-group">
				<span class="input-label"
					>Tipo de Inscripción<span class="text-danger">*</span></span
				>
				<div class="flex gap-2">
					<button class="pill">Público</button>
					<button class="pill bg-brutalist-yellow">Privado</button>
				</div>
			</div>

			<div class="input-group">
				<label class="input-label" for="enrollmentCode"
					>Código de Inscripción<span>*</span></label
				>

				<div class="input-box" :class="{ 'input-box--error': !!errors.enrollmentCode }">
					<span class="input-icon">
						<Icon icon="ion:key" :width="24" :height="24" />
					</span>

					<input
						v-model="name"
						id="name"
						class="input-field"
						type="text"
						placeholder="EJ. DEPTO-2026"
					/>
				</div>

				<!-- <Transition ...>
					<span v-if="errors.name" class="input-error">{{ errors.name }}</span>
				</Transition> -->
			</div>

			<div class="input-group">
				<span class="input-label">Asignar Jefe de Departamento (Opcional)</span>
				<button class="btn btn--secondary">
					<Icon icon="ion:people" :width="24" :height="24" />
					Seleccionar
				</button>
			</div>

			<div class="mt-8 flex justify-end">
				<button class="btn btn--disabled">
					Crear
					<Icon icon="ion:business" :width="24" :height="24" />
				</button>
			</div>
		</form>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	h1 {
		@apply text-center;
	}
</style>
