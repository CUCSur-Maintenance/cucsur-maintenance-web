<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import * as z from 'zod';
	import { Role } from '~/types/prisma-enums';
	import { ROLE_LABELS } from '~/utils/labels';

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

	type ApiUser = {
		id: string;
		name: string;
		email: string;
		role: Role;
		isActive: boolean;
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
		members: ApiUser[];
		_count: {
			members: number;
			reports: number;
		};
	};

	type ApiMembersResponse = {
		data: ApiUser[];
		meta: {
			total: number;
			page: number;
			lastPage: number;
			hasNextPage: boolean;
			hasPreviousPage: boolean;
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

	// Members list pagination, search and filter state
	const membersPage = ref(1);
	const membersSearchInput = ref('');
	const membersSearch = ref('');
	const membersRole = ref('all');
	const membersStatusFilter = ref('all');

	let membersSearchTimeout: any;
	watch(membersSearchInput, (newVal) => {
		clearTimeout(membersSearchTimeout);
		membersSearchTimeout = setTimeout(() => {
			membersSearch.value = newVal;
			membersPage.value = 1;
		}, 500);
	});

	watch([membersRole, membersStatusFilter], () => {
		membersPage.value = 1;
	});

	const {
		data: membersResponse,
		pending: membersPending,
		error: membersError,
		refresh: refreshMembers,
	} = await useAsyncData<ApiMembersResponse>(
		`manager-dept-members-${id}`,
		() =>
			$api('/users/list', {
				query: {
					departmentId: id,
					page: membersPage.value,
					search: membersSearch.value || undefined,
					role: membersRole.value === 'all' ? undefined : membersRole.value,
					isActive:
						membersStatusFilter.value === 'all'
							? undefined
							: membersStatusFilter.value === 'active',
				},
			}),
		{ watch: [membersPage, membersSearch, membersRole, membersStatusFilter] },
	);

	const members = computed(() => membersResponse.value?.data ?? []);
	const membersMeta = computed(() => membersResponse.value?.meta);

	const visibleMembersPages = computed(() => {
		if (!membersMeta.value) return [];
		const current = membersMeta.value.page;
		const last = membersMeta.value.lastPage;
		const delta = 1;
		const range = [];
		for (let i = Math.max(2, current - delta); i <= Math.min(last - 1, current + delta); i++) {
			range.push(i);
		}
		if (current - delta > 2) {
			range.unshift('...');
		}
		if (current + delta < last - 1) {
			range.push('...');
		}
		range.unshift(1);
		if (last > 1) {
			range.push(last);
		}
		return range;
	});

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

	async function activateUser(user: ApiUser) {
		try {
			await $api(`/users/activate/${user.id}`, { method: 'PATCH' });
			await refreshMembers();
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}

	// Deactivate Modal State
	const isDeactivateModalOpen = ref(false);
	const userToDeactivate = ref<ApiUser | null>(null);

	function openDeactivateModal(user: ApiUser) {
		userToDeactivate.value = user;
		isDeactivateModalOpen.value = true;
	}

	async function confirmDeactivate() {
		if (!userToDeactivate.value) return;
		try {
			await $api(`/users/deactivate/${userToDeactivate.value.id}`, { method: 'PATCH' });
			isDeactivateModalOpen.value = false;
			await refreshMembers();
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}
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
						<div class="input-box" :class="{ 'input-box--error': errors.name }">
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
						<span v-if="errors.name" class="input-error">{{ errors.name }}</span>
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
			<div class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
				<h2 class="text-xl font-bold">Miembros</h2>
				<div class="flex w-full flex-col gap-4 sm:flex-row sm:items-end lg:justify-end">
					<div class="input-group mb-0 w-full max-w-sm">
						<div class="input-box">
							<span class="input-icon">
								<Icon icon="ion:search-outline" :width="24" :height="24" />
							</span>
							<input
								v-model="membersSearchInput"
								type="text"
								class="input-field"
								placeholder="Buscar por nombre o correo..."
							/>
						</div>
					</div>
					<div class="flex w-full flex-wrap gap-2 sm:w-auto">
						<select v-model="membersRole" class="select h-fit w-full flex-1 sm:w-auto">
							<option value="all">Roles</option>
							<option value="DEPARTMENT_HEAD">Jefes</option>
							<option value="MEMBER">Miembros</option>
						</select>
						<select
							v-model="membersStatusFilter"
							class="select h-fit w-full flex-1 sm:w-auto"
						>
							<option value="all">Estado</option>
							<option value="active">Activos</option>
							<option value="inactive">Inactivos</option>
						</select>
					</div>
				</div>
			</div>
			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>Nombre</th>
							<th>Rol</th>
							<th>Correo</th>
							<th>Estado</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': membersPending }">
						<tr v-if="membersPending && members.length === 0">
							<td colspan="5" class="py-8 text-center text-muted-foreground">
								Cargando usuarios...
							</td>
						</tr>
						<tr v-else-if="membersError">
							<td colspan="5" class="py-8 text-center text-danger">
								No se pudo cargar la lista de usuarios.
							</td>
						</tr>
						<tr v-else-if="members.length === 0 && !membersPending">
							<td colspan="5" class="py-8 text-center text-muted-foreground">
								No hay usuarios registrados en este departamento.
							</td>
						</tr>

						<tr
							v-for="member in members"
							:key="member.id"
							@click="navigateTo(`/manager/users/${member.id}`)"
						>
							<td>{{ member.name }}</td>
							<td>{{ ROLE_LABELS[member.role] }}</td>
							<td>{{ member.email }}</td>
							<td>
								<span
									class="status-badge"
									:class="
										member.isActive
											? 'status-badge--active'
											: 'status-badge--inactive'
									"
								>
									{{ member.isActive ? 'Activo' : 'Inactivo' }}
								</span>
							</td>
							<td @click.stop class="flex items-center">
								<button
									class="btn btn--square mr-2"
									@click="navigateTo(`/manager/users/${member.id}`)"
									title="Ver información del usuario"
								>
									<Icon icon="ion:eye" />
								</button>
								<button
									v-if="member.isActive"
									class="btn btn--square bg-danger"
									@click="openDeactivateModal(member)"
									title="Desactivar usuario"
								>
									<Icon icon="ion:ban" />
								</button>
								<button
									v-else
									class="btn btn--square bg-brutalist-green"
									@click="activateUser(member)"
									title="Activar usuario"
								>
									<Icon icon="ion:power-outline" />
								</button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<!-- Pagination -->
			<div class="my-6 flex flex-wrap items-center justify-end gap-2">
				<button
					class="btn btn--square"
					:class="{ 'btn--disabled': !membersMeta?.hasPreviousPage }"
					:disabled="!membersMeta?.hasPreviousPage || membersPending"
					@click="membersPage--"
				>
					<Icon icon="ion:chevron-back" />
				</button>

				<template v-for="(p, index) in visibleMembersPages" :key="index">
					<span v-if="p === '...'" class="px-2 font-bold text-muted-foreground">...</span>
					<button
						v-else
						class="btn btn--square h-10 w-10 p-0 text-base"
						:class="
							p === membersPage
								? 'translate-x-0.5 translate-y-0.5 bg-muted-foreground! text-background! shadow-none!'
								: 'bg-background! text-foreground! hover:bg-zinc-100! dark:hover:bg-zinc-800!'
						"
						:disabled="membersPending"
						@click="membersPage = p as number"
					>
						{{ p }}
					</button>
				</template>

				<button
					class="btn btn--square"
					:class="{ 'btn--disabled': !membersMeta?.hasNextPage }"
					:disabled="!membersMeta?.hasNextPage || membersPending"
					@click="membersPage++"
				>
					<Icon icon="ion:chevron-forward" />
				</button>
			</div>
		</section>
	</div>

	<!-- Deactivate Modal -->
	<div
		v-if="isDeactivateModalOpen"
		class="fixed inset-0 z-50 flex items-center justify-center bg-background/30 p-4 backdrop-blur-sm"
		@click="isDeactivateModalOpen = false"
	>
		<div
			class="w-full max-w-sm rounded-3xl border-2 border-foreground bg-background p-6 shadow-[2px_2px_0px_0px_var(--color-shadow)]"
			@click.stop
		>
			<h3 class="mb-2 font-display text-xl font-bold">Desactivar usuario</h3>
			<p class="mb-6 font-sans text-muted-foreground">
				¿Estás seguro de que deseas desactivar a
				<strong>{{ userToDeactivate?.name }}</strong
				>? Perderá el acceso temporalmente.
			</p>
			<div class="flex justify-end gap-3">
				<button
					class="btn bg-background! text-foreground! hover:bg-zinc-100 dark:hover:bg-zinc-800"
					@click="isDeactivateModalOpen = false"
				>
					Cancelar
				</button>
				<button class="btn btn--danger" @click="confirmDeactivate">Desactivar</button>
			</div>
		</div>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.section {
		@apply rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950;
	}
	.header__banner {
		@apply mb-2 h-48 w-full rounded-lg bg-zinc-100 bg-cover bg-center bg-no-repeat p-4;
		background-image: url('/assets/images/banners/banner-2.webp');
	}
	.badge {
		@apply inline-block rounded-full px-3 py-1 text-xs font-bold;
	}

	.status-badge {
		@apply inline-flex items-center gap-1.5 leading-none text-foreground;
	}

	.status-badge::before {
		content: '';
		@apply h-2 w-2 rounded-full border border-foreground/30;
	}

	.status-badge--active::before {
		@apply bg-brutalist-green;
	}

	.status-badge--inactive::before {
		@apply bg-danger;
	}
</style>
