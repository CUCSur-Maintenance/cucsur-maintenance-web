<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import * as z from 'zod';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Detalles del Departamento' });

	const route = useRoute();
	const { id } = route.params;

	const validationSchema = z.object({
		name: z.string().min(1, 'El nombre es requerido'),
		isPublic: z.boolean(),
		enrollmentCode: z.string().nullable().optional(),
	});

	const { defineField, handleSubmit, errors, setValues, resetForm } = useForm({
		validationSchema: toTypedSchema(validationSchema),
	});

	const [name, nameProps] = defineField('name');
	const [isPublic, isPublicProps] = defineField('isPublic');
	const [enrollmentCode, enrollmentCodeProps] = defineField('enrollmentCode');

	type ApiUserPreview = {
		id: string;
		name: string;
		role: string;
	};

	type ApiDepartment = {
		id: string;
		name: string;
		isPublic: boolean;
		enrollmentCode: string | null;
		createdAt: string;
		updatedAt: string;
		headUserId: string | null;
		head: {
			id: string;
			name: string;
			email: string;
			role: string;
		} | null;
		members: ApiUserPreview[];
		_count: {
			members: number;
			reports: number;
		};
	};

	const { $api } = useNuxtApp();
	const {
		data: department,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiDepartment>(`manager-dept-${id}`, () =>
		$api(`/departments/view/${id}`),
	);

	const currentTab = ref('details');
	const isEditing = ref(false);
	const initialData = ref<Partial<ApiDepartment>>({});

	watch(
		department,
		(val) => {
			if (val) {
				setValues({
					name: val.name,
					isPublic: val.isPublic,
					enrollmentCode: val.enrollmentCode,
				});
				if (Object.keys(initialData.value).length === 0) {
					initialData.value = { ...val };
				}
			}
		},
		{ immediate: true },
	);

	const startEditing = () => {
		isEditing.value = true;
	};

	const cancelEditing = () => {
		isEditing.value = false;
		resetForm({
			values: {
				name: initialData.value.name,
				isPublic: initialData.value.isPublic,
				enrollmentCode: initialData.value.enrollmentCode,
			},
		});
	};

	const saveChanges = handleSubmit(async (values) => {
		if (!department.value) return;

		const payload: Record<string, any> = {};

		if (values.name !== initialData.value.name) payload.name = values.name;
		if (values.isPublic !== initialData.value.isPublic) payload.isPublic = values.isPublic;
		if (values.enrollmentCode !== initialData.value.enrollmentCode)
			payload.enrollmentCode = values.enrollmentCode;

		if (Object.keys(payload).length === 0) {
			isEditing.value = false;
			return;
		}

		try {
			await $api(`/departments/edit/${id}`, {
				method: 'PATCH',
				body: payload,
			});

			isEditing.value = false;
			await refresh();
			initialData.value = { ...department.value };
		} catch (err) {
			console.error('Error al actualizar el departamento:', err);
		}
	});

	const createdDate = computed(() => {
		if (!department.value?.createdAt) return 'Fecha desconocida';
		const date = new Date(department.value.createdAt);
		const formatter = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
		const formatted = formatter.format(date);
		return `Creado en ${formatted.charAt(0).toUpperCase() + formatted.slice(1)}`;
	});
</script>

<template>
	<div class="space-y-6">
		<header class="section shadow-low gap-4">
			<div class="flex items-end justify-between px-1 pb-4">
				<span class="text-sm font-medium text-muted-foreground">
					<NuxtLink to="/manager/departments" class="underline">Departamentos</NuxtLink>
					/ {{ department?.name || 'Departamento' }}
				</span>
				<button v-if="!isEditing" class="btn uppercase" @click="startEditing">
					<Icon icon="ion:pencil" width="24" />
					Editar
				</button>
				<button v-else class="btn btn--secondary uppercase" @click="cancelEditing">
					<Icon icon="ion:close" width="24" />
					Cancelar
				</button>
			</div>
			<div class="header__banner"></div>
			<div class="flex flex-col gap-2 p-4">
				<h1 class="text-2xl">{{ name || 'Departamento' }}</h1>
				<div class="mt-2 mb-4">
					<span
						:class="`badge mr-2 ${isPublic ? 'bg-green-200 text-green-900' : 'bg-zinc-200 text-zinc-900'}`"
					>
						{{ isPublic ? 'Público' : 'Privado' }}
					</span>
				</div>
				<div class="mt-4 space-y-3 text-muted-foreground">
					<div class="flex items-center gap-3">
						<Icon icon="ion:person-outline" width="24" />
						<span>Jefe: {{ department?.head?.name || 'Sin asignar' }}</span>
					</div>
					<div class="flex items-center gap-3">
						<Icon icon="ion:people-outline" width="24" />
						<span>{{ department?._count.members || 0 }} miembros</span>
					</div>
					<div class="flex items-center gap-3">
						<Icon icon="ion:document-text-outline" width="24" />
						<span>{{ department?._count.reports || 0 }} reportes</span>
					</div>
					<div class="flex items-center gap-3">
						<Icon icon="ion:calendar-outline" width="24" />
						<span>{{ createdDate }}</span>
					</div>
				</div>
			</div>
		</header>

		<section class="section shadow-low p-6">
			<div v-if="department" class="space-y-6">
				<div class="flex max-w-100 flex-col gap-4">
					<!-- Name -->
					<div class="input-group mb-0">
						<label class="input-label">Nombre del Departamento</label>
						<div
							class="input-box"
							:class="{ 'input-box--error': errors.name }"
						>
							<span class="input-icon">
								<Icon icon="ion:business-outline" width="24" />
							</span>
							<input
								v-model="name"
								v-bind="nameProps"
								type="text"
								class="input-field"
								placeholder="Nombre del departamento"
								:disabled="!isEditing"
							/>
						</div>
						<span v-if="errors.name" class="input-error">{{
							errors.name
						}}</span>
					</div>

					<!-- isPublic -->
					<div class="input-group mb-0">
						<label class="input-label">Visibilidad</label>
						<select
							v-model="isPublic"
							v-bind="isPublicProps"
							class="select w-full"
							:disabled="!isEditing"
						>
							<option :value="true">Público</option>
							<option :value="false">Privado</option>
						</select>
						<span v-if="errors.isPublic" class="input-error">{{
							errors.isPublic
						}}</span>
					</div>

					<!-- Enrollment Code -->
					<div v-if="!isPublic" class="input-group mb-0">
						<label class="input-label">Código de Inscripción</label>
						<div
							class="input-box"
							:class="{ 'input-box--error': errors.enrollmentCode }"
						>
							<span class="input-icon">
								<Icon icon="ion:key-outline" width="24" />
							</span>
							<input
								v-model="enrollmentCode"
								v-bind="enrollmentCodeProps"
								type="text"
								class="input-field"
								placeholder="Opcional. Ej: DEPTO-2026"
								:disabled="!isEditing"
							/>
						</div>
						<span v-if="errors.enrollmentCode" class="input-error">{{
							errors.enrollmentCode
						}}</span>
						<p class="mt-1 text-xs text-muted-foreground">
							Código necesario si la cuenta se registrará por sí misma
							(auto-registro).
						</p>
					</div>
				</div>

				<div v-if="isEditing" class="mt-6 flex justify-end gap-2 pt-6">
					<button class="btn btn--secondary uppercase" @click="cancelEditing">
						Cancelar
					</button>
					<button class="btn btn--primary uppercase" @click="saveChanges">
						<Icon icon="ion:save" width="24" />
						Guardar
					</button>
				</div>
			</div>
		</section>
		<section class="section">
			<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<h2 class="text-xl font-bold">Reportes</h2>
				<div class="input-group mb-0 w-full max-w-sm">
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:search-outline" :width="24" :height="24" />
						</span>
						<input
							type="text"
							class="input-field"
							placeholder="Buscar por ID o asunto..."
						/>
					</div>
				</div>
			</div>
			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>ID</th>
							<th>Asunto</th>
							<th>Estado</th>
							<th>Fecha</th>
							<th>Acciones</th>
						</tr>
					</thead>
				</table>
			</div>
		</section>

		<section class="section">
			<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<h2 class="text-xl font-bold">Miembros Totales</h2>
				<div class="input-group mb-0 w-full max-w-sm">
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:search-outline" :width="24" :height="24" />
						</span>
						<input
							type="text"
							class="input-field"
							placeholder="Buscar por nombre o rol..."
						/>
					</div>
				</div>
			</div>
			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>Nombre</th>
							<th>Rol</th>
							<th>Estado</th>
							<th>Acciones</th>
						</tr>
					</thead>
				</table>
			</div>
			<div class="mt-6 flex justify-center">
				<NuxtLink
					:to="`/manager/users?departmentId=${id}`"
					class="btn btn--secondary w-full justify-center text-center uppercase sm:w-auto"
				>
					<Icon icon="ion:list-outline" width="24" />
					Ver Todos Los Miembros
				</NuxtLink>
			</div>
		</section>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.section {
		@apply rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950;
	}
	.header__banner {
		@apply mb-2 h-48 w-full rounded-[8px] bg-zinc-100 bg-cover bg-center bg-no-repeat p-4;
		background-image: url('/assets/images/banners/banner-2.webp');
	}
	.badge {
		@apply inline-block rounded-full px-3 py-1 text-xs font-bold;
	}
</style>
