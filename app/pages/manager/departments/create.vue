<script setup lang="ts">
	import { ref, computed, watch } from 'vue';
	import { Icon } from '@iconify/vue';
	import z from 'zod';
	import { ROLE_CONFIG } from '#imports';
	import { Role } from '~/types/prisma-enums';
	import type { ApiResponse } from '~/types/api';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Crear Área' });

	const { $api } = useNuxtApp();

	const loading = ref(false);
	const errorMessage = ref('');

	const isSelectHeadModalOpen = ref(false);

	// Head selection modal state & data fetching
	const modalSearchInput = ref('');
	const modalSearch = ref('');
	const modalPage = ref(1);

	let modalSearchTimeout: any;
	watch(modalSearchInput, (newVal) => {
		clearTimeout(modalSearchTimeout);
		modalSearchTimeout = setTimeout(() => {
			modalSearch.value = newVal;
			modalPage.value = 1;
		}, 500);
	});

	type ApiUser = {
		id: string;
		name: string;
		email: string;
		role: Role;
		isActive: boolean;
		avatar?: any;
		department: { id: string; name: string } | null;
	};

	type ApiUsersResponse = ApiResponse<ApiUser>;

	const { data: headsResponse, pending: headsPending } = await useAsyncData<ApiUsersResponse>(
		'department-heads',
		() =>
			$api('/users/list', {
				query: {
					page: modalPage.value,
					search: modalSearch.value || undefined,
					role: 'DEPARTMENT_HEAD,MEMBER',
					isActive: true,
				},
			}),
		{ watch: [modalPage, modalSearch] },
	);

	const departmentHeads = computed(() => headsResponse.value?.data ?? []);
	const modalMeta = computed(() => headsResponse.value?.meta);

	const selectedHead = ref<any>(null);
	const tempSelectedHead = ref<any>(null);

	function openSelectModal() {
		tempSelectedHead.value = selectedHead.value;
		isSelectHeadModalOpen.value = true;
	}

	function confirmSelectHead() {
		selectedHead.value = tempSelectedHead.value;
		isSelectHeadModalOpen.value = false;
	}

	// Form values & validation
	const errors = ref({ name: '', enrollmentCode: '' });
	const name = ref('');
	const isPublic = ref(true);
	const enrollmentCode = ref('');
	const isCodeManuallyEdited = ref(false);
	const randomSuffix = ref('');

	function generateEnrollmentCode(nameVal: string) {
		if (!nameVal) return '';
		if (!randomSuffix.value) {
			const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
			let suffix = '';
			for (let i = 0; i < 6; i++) {
				suffix += chars.charAt(Math.floor(Math.random() * chars.length));
			}
			randomSuffix.value = suffix;
		}
		const slug = nameVal
			.toUpperCase()
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/[^A-Z0-9\s-]/g, '')
			.trim()
			.replace(/\s+/g, '-');
		return slug ? `${slug}-${randomSuffix.value}` : '';
	}

	watch(name, (newName) => {
		if (!newName) {
			randomSuffix.value = '';
		}
		if (!isCodeManuallyEdited.value) {
			enrollmentCode.value = generateEnrollmentCode(newName);
		}
	});

	function onCodeInput(event: Event) {
		const target = event.target as HTMLInputElement;
		if (!target.value) {
			isCodeManuallyEdited.value = false;
			enrollmentCode.value = generateEnrollmentCode(name.value);
		} else {
			isCodeManuallyEdited.value = true;
		}
	}

	const createDepartmentSchema = z
		.object({
			name: z.string().min(1, 'El nombre es obligatorio.'),
			isPublic: z.boolean().default(false),
			enrollmentCode: z.string().optional(),
		})
		.superRefine(({ isPublic, enrollmentCode }, ctx) => {
			if (!isPublic && (!enrollmentCode || enrollmentCode.trim() === '')) {
				ctx.addIssue({
					code: 'custom',
					message: 'Debe ingresar un código de inscripción cuando el área es privada.',
					path: ['enrollmentCode'],
				});
			}
		});

	async function handleCreate() {
		errors.value = { name: '', enrollmentCode: '' };
		errorMessage.value = '';

		const validation = createDepartmentSchema.safeParse({
			name: name.value,
			isPublic: isPublic.value,
			enrollmentCode: enrollmentCode.value,
		});

		if (!validation.success) {
			validation.error.issues.forEach((issue) => {
				const path = issue.path[0];
				if (path === 'name') errors.value.name = issue.message;
				if (path === 'enrollmentCode') errors.value.enrollmentCode = issue.message;
			});
			return;
		}

		loading.value = true;
		try {
			await $api('/departments/create', {
				method: 'POST',
				body: {
					name: name.value,
					isPublic: isPublic.value,
					enrollmentCode: isPublic.value ? null : enrollmentCode.value,
					headUserId: selectedHead.value?.id || null,
				},
			});
			navigateTo('/manager/departments');
		} catch (err: any) {
			console.error(err);
			errorMessage.value = err.data?.message || 'Error al crear el área.';
		} finally {
			loading.value = false;
		}
	}
</script>

<template>
	<div class="mx-auto max-w-125 space-y-4 rounded-3xl bg-white p-6 dark:bg-zinc-950">
		<header class="mb-6 space-y-2">
			<div class="box mx-auto w-fit bg-brutalist-green text-white">
				<Icon icon="ion:business" width="42" height="42" />
			</div>
			<h1>Crear Área</h1>
			<p class="text-label text-center font-bold text-muted-foreground">
				Agrega una nueva área del CUCSur.
			</p>
		</header>

		<form @submit.prevent="handleCreate" class="space-y-4">
			<!-- Name -->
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
						placeholder="EJ. Laboratorio de Química"
					/>
				</div>

				<span v-if="errors.name" class="input-error mt-1 block">{{ errors.name }}</span>
			</div>

			<!-- Public / Private -->
			<div class="input-group">
				<span class="input-label"
					>Tipo de Inscripción<span class="text-danger">*</span></span
				>
				<div class="flex gap-2">
					<button
						type="button"
						class="tag p-2 transition-all active:shadow-none"
						:class="{ 'bg-brutalist-green text-black': isPublic }"
						@click="isPublic = true"
					>
						<Icon icon="ion:earth" />
						Público
					</button>
					<button
						type="button"
						class="tag p-2 transition-all active:shadow-none"
						:class="{ 'bg-brutalist-purple text-white': !isPublic }"
						@click="isPublic = false"
					>
						<Icon icon="ion:lock-closed" />
						Privado
					</button>
				</div>
			</div>

			<!-- Enrollment Code -->
			<Transition
				enter-active-class="transition-all duration-200 ease-out"
				enter-from-class="opacity-0 -translate-y-2"
				leave-active-class="transition-all duration-200 ease-in"
				leave-to-class="opacity-0 -translate-y-2"
			>
				<div v-if="!isPublic" class="input-group">
					<label class="input-label" for="enrollmentCode"
						>Código de Inscripción<span>*</span></label
					>

					<div class="input-box" :class="{ 'input-box--error': !!errors.enrollmentCode }">
						<span class="input-icon">
							<Icon icon="ion:key" :width="24" :height="24" />
						</span>

						<input
							v-model="enrollmentCode"
							id="enrollmentCode"
							class="input-field"
							type="text"
							placeholder="EJ. DEPTO-2026"
							@input="onCodeInput"
						/>
					</div>

					<span v-if="errors.enrollmentCode" class="input-error mt-1 block">{{
						errors.enrollmentCode
					}}</span>
				</div>
			</Transition>

			<!-- Selected Head Info / Selector Button -->
			<div class="input-group">
				<span class="input-label">Asignar Jefe de Área (Opcional)</span>

				<div
					v-if="selectedHead"
					class="flex items-center justify-between rounded-xl border-2 border-foreground bg-zinc-50 p-3 shadow-[2px_2px_0px_0px_var(--color-shadow)] dark:bg-zinc-900"
				>
					<div>
						<p class="font-sans font-bold text-foreground">{{ selectedHead.name }}</p>
						<p class="text-xs text-muted-foreground">{{ selectedHead.email }}</p>
						<p
							v-if="selectedHead.department"
							class="mt-1 text-xs font-semibold text-primary"
						>
							Actualmente en: {{ selectedHead.department.name }}
						</p>
					</div>
					<button
						type="button"
						class="btn btn--square bg-danger!"
						@click="selectedHead = null"
						title="Quitar jefe"
					>
						<Icon icon="ion:trash-outline" />
					</button>
				</div>

				<button
					v-else
					class="btn btn--secondary uppercase"
					type="button"
					@click="openSelectModal"
				>
					<Icon icon="ion:people" :width="24" :height="24" />
					Seleccionar
				</button>
			</div>

			<!-- Error Feedback & Submission -->
			<p v-if="errorMessage" class="text-right text-sm font-bold text-danger">
				{{ errorMessage }}
			</p>

			<div class="mt-8 flex justify-end">
				<button
					class="btn uppercase"
					:class="{ 'btn--disabled': loading }"
					:disabled="loading"
					type="submit"
				>
					<Icon icon="ion:business" :width="24" :height="24" />
					{{ loading ? 'Creando...' : 'Crear' }}
				</button>
			</div>
		</form>
	</div>

	<!-- Selector Modal -->
	<BaseModal v-model="isSelectHeadModalOpen" size="xl" title="Seleccionar Jefe de Área">
		<div class="space-y-4">
			<!-- Search bar -->
			<div class="input-group mb-2">
				<div class="input-box">
					<span class="input-icon">
						<Icon icon="ion:search-outline" :width="24" :height="24" />
					</span>
					<input
						v-model="modalSearchInput"
						type="text"
						class="input-field"
						placeholder="Buscar por nombre o correo..."
					/>
				</div>
			</div>

			<!-- List -->
			<div
				v-if="headsPending && departmentHeads.length === 0"
				class="py-8 text-center text-muted-foreground"
			>
				Cargando usuarios...
			</div>
			<div
				v-else-if="departmentHeads.length === 0"
				class="py-8 text-center text-muted-foreground"
			>
				No se encontraron usuarios.
			</div>
			<div v-else class="max-h-72 space-y-2 overflow-y-auto pr-1">
				<div
					v-for="head in departmentHeads"
					:key="head.id"
					class="box mb-2 flex cursor-pointer items-center justify-between rounded-xl bg-background p-3 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
					:class="{
						'border-primary bg-zinc-100! dark:bg-zinc-800!':
							tempSelectedHead?.id === head.id,
					}"
					@click="tempSelectedHead = head"
				>
					<div class="flex items-center gap-3">
						<UserAvatar :avatar="head.avatar" size="md" class="shadow-none" />
						<div>
							<p class="font-sans font-bold text-foreground">
								{{ head.name }}
							</p>
							<p class="text-xs text-muted-foreground">{{ head.email }}</p>
							<p v-if="head.department" class="mt-1 text-[10px] font-semibold text-primary">
								Actualmente en: {{ head.department.name }}
							</p>
						</div>
					</div>
					<div class="flex items-center gap-2">
						<span
							v-if="ROLE_CONFIG[head.role as Role]"
							class="inline-flex items-center gap-1 rounded-lg border-2 border-foreground px-2 py-0.5 text-[10px] font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
							:style="{
								backgroundColor: ROLE_CONFIG[head.role as Role].color,
								color: ROLE_CONFIG[head.role as Role].textColor,
							}"
						>
							<Icon
								:icon="ROLE_CONFIG[head.role as Role].icon"
								class="text-xs"
							/>
							{{ ROLE_CONFIG[head.role as Role].label }}
						</span>
						<Icon
							v-if="tempSelectedHead?.id === head.id"
							icon="ion:checkmark-circle"
							class="text-2xl text-primary"
						/>
					</div>
				</div>
			</div>

			<!-- Pagination component inside the modal -->
			<BasePagination
				v-if="modalMeta && modalMeta.lastPage > 1"
				v-model="modalPage"
				:has-next-page="modalMeta.hasNextPage"
				:has-previous-page="modalMeta.hasPreviousPage"
				:last-page="modalMeta.lastPage"
				:pending="headsPending"
			/>
		</div>

		<template #footer>
			<div class="flex flex-wrap justify-end gap-3">
				<button
					class="btn btn--secondary uppercase"
					type="button"
					@click="isSelectHeadModalOpen = false"
				>
					<Icon icon="ion:close-circle" :width="18" :height="18" />
					Cancelar
				</button>
				<button class="btn uppercase" type="button" @click="confirmSelectHead">
					<Icon icon="ion:checkmark-circle" :width="18" :height="18" />
					Aceptar
				</button>
			</div>
		</template>
	</BaseModal>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	h1 {
		@apply text-center;
	}<
</style>
