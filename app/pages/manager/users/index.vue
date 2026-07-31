<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import UserCard from '~/components/user/UserCard.vue';
	import type { ApiUsersStats } from '~/types/api';
	import { Role, TechnicianSpecialty } from '~/types/domain.types';
	import { ROLE_CONFIG, SPECIALTY_LABELS, TECHNICIAN_SPECIALTY_CONFIG } from '~/utils/labels';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Usuarios - Gestión' });

	import type { ApiResponse, ApiUser } from '~/types/api';

	type ApiUsersResponse = ApiResponse<ApiUser>;

	const { $api } = useNuxtApp();
	const route = useRoute();
	const departmentId = computed(() => route.query.departmentId as string | undefined);

	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const role = ref('all');
	const statusFilter = ref('all');
	const specialtyFilter = ref('all');

	const roleOptions = {
		[Role.DEPARTMENT_HEAD]: 'Jefe',
		[Role.TECHNICIAN]: 'Técnico',
		[Role.MEMBER]: 'Miembro',
	};

	const statusOptions = {
		active: 'Activo',
		inactive: 'Inactivo',
	};

	const hasActiveFilters = computed(() => {
		return (
			role.value !== 'all' || statusFilter.value !== 'all' || specialtyFilter.value !== 'all'
		);
	});

	function clearAllFilters() {
		role.value = 'all';
		statusFilter.value = 'all';
		specialtyFilter.value = 'all';
	}

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([role, statusFilter, departmentId, specialtyFilter], () => {
		page.value = 1;
	});

	const {
		data: usersResponse,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiUsersResponse>(
		'manager-users',
		() =>
			$api('/users/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					role: role.value === 'all' ? undefined : role.value,
					isActive:
						statusFilter.value === 'all' ? undefined : statusFilter.value === 'active',
					departmentId: departmentId.value || undefined,
					specialty: specialtyFilter.value === 'all' ? undefined : specialtyFilter.value,
				},
			}),
		{ watch: [page, search, role, statusFilter, departmentId, specialtyFilter] },
	);

	const users = computed(() => usersResponse.value?.data ?? []);
	const meta = computed(() => usersResponse.value?.meta);

	const totalUsers = computed(() => usersResponse.value?.meta.total ?? users.value.length);

	async function activateUser(userId: string) {
		try {
			await $api(`/users/activate/${userId}`, { method: 'PATCH' });
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}

	async function confirmDeactivate(userId: string) {
		try {
			await $api(`/users/deactivate/${userId}`, { method: 'PATCH' });
			await refresh();

			showToast(async () => {
				await $api(`/users/activate/${userId}`, { method: 'PATCH' });
				await refresh();
			});
		} catch (e) {
			console.error(e);
		}
	}

	const { data: stats } = await useAsyncData<ApiUsersStats>('manager-users-stats', () =>
		$api('/users/stats'),
	);

	const toast = ref({
		visible: false,
		onUndo: null as (() => Promise<void>) | null,
	});
	const countdown = ref(5);
	let countdownInterval: ReturnType<typeof setInterval>;

	function showToast(onUndo?: () => Promise<void>) {
		clearInterval(countdownInterval);
		toast.value = { visible: true, onUndo: onUndo || null };
		countdown.value = 5;

		countdownInterval = setInterval(() => {
			if (countdown.value > 1) {
				countdown.value--;
			} else {
				clearInterval(countdownInterval);
				toast.value.visible = false;
			}
		}, 1000);
	}

	async function handleUndo() {
		if (toast.value.onUndo) {
			clearInterval(countdownInterval);
			await toast.value.onUndo();
			toast.value.visible = false;
		}
	}

	onUnmounted(() => {
		clearNuxtData('manager-users');
		clearNuxtData('manager-users-stats');
	});
</script>

<template>
	<div class="space-y-4">
		<header class="flex flex-wrap items-center justify-between gap-4 px-2">
			<div>
				<h1>Usuarios</h1>
				<p class="text-label font-bold text-on-surface-variant">
					Administra los usuarios de la aplicación.
				</p>
			</div>
			<div class="flex gap-2">
				<nuxt-link class="btn bg-brutalist-purple uppercase" to="/manager/access-codes">
					<Icon icon="ion:key" width="24" />
					Claves
				</nuxt-link>
				<nuxt-link class="btn uppercase" to="/manager/users/new">
					<Icon icon="ion:person-add" width="24" />
					Nuevo
				</nuxt-link>
			</div>
		</header>
		<div v-if="departmentId" class="flex items-center gap-2 px-2">
			<span
				class="inline-block rounded-full bg-zinc-200 px-3 py-1 text-xs font-bold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
			>
				Filtrado por área
			</span>
			<NuxtLink
				to="/manager/users"
				class="text-xs text-on-surface-variant underline hover:text-on-surface"
			>
				Limpiar filtro
			</NuxtLink>
		</div>
		<section class="stats">
			<h2 class="stats__title">Resumen</h2>
			<div class="stats__grid">
				<StatCard
					label="Totales"
					:value="stats?.total ?? 0"
					icon="ion:people"
					icon-class="bg-primary"
				/>
				<StatCard
					label="Jefes de Área"
					:value="stats?.departmentHeads ?? 0"
					icon="ion:briefcase"
					icon-class="bg-brutalist-purple"
				/>
				<StatCard
					label="Técnicos"
					:value="stats?.technicians ?? 0"
					icon="ion:build"
					icon-class="bg-brutalist-orange"
				/>
				<StatCard
					label="Miembros"
					:value="stats?.members ?? 0"
					icon="ion:person"
					icon-class="bg-brutalist-cyan"
				/>
				<StatCard
					label="Activos"
					:value="stats?.actives ?? 0"
					icon="ion:checkmark-circle"
					icon-class="bg-brutalist-green"
				/>
				<StatCard
					label="Inactivos"
					:value="stats?.inactives ?? 0"
					icon="ion:close-circle"
					icon-class="bg-danger"
				/>
			</div>
		</section>
		<section class="rounded-3xl bg-surface-container p-4 shadow-sm">
			<div class="input-group mb-6 w-full max-w-sm">
				<label for="search" class="input-label">Buscar</label>
				<div class="input-box">
					<span class="input-icon">
						<Icon icon="ion:search-outline" :width="24" :height="24" />
					</span>
					<input
						id="search"
						v-model="searchInput"
						type="text"
						class="input-field"
						placeholder="Buscar por nombre o correo..."
					/>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Role Filter -->
				<template v-if="role !== 'all'">
					<span>usuarios con rol</span>
					<span
						v-if="ROLE_CONFIG[role as Role]"
						class="tag"
						:style="{
							backgroundColor: ROLE_CONFIG[role as Role].color,
							color: ROLE_CONFIG[role as Role].textColor,
						}"
					>
						<Icon :icon="ROLE_CONFIG[role as Role].icon" class="shrink-0 text-sm" />
						{{ ROLE_CONFIG[role as Role].label }}
						<button @click="role = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
					<span v-else class="tag">
						{{ role }}
						<button @click="role = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Status Filter -->
				<template v-if="statusFilter !== 'all'">
					<span>con estado</span>
					<span
						class="tag user-status-badge inline-flex items-center gap-1.5"
						:class="
							statusFilter === 'active'
								? 'user-status-badge--active'
								: 'user-status-badge--inactive'
						"
					>
						{{ statusFilter === 'active' ? 'Activo' : 'Inactivo' }}
						<button @click="statusFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Specialty Filter -->
				<template v-if="specialtyFilter !== 'all'">
					<span>con especialidad</span>
					<span
						v-if="TECHNICIAN_SPECIALTY_CONFIG[specialtyFilter as TechnicianSpecialty]"
						class="tag"
						:style="{
							backgroundColor:
								TECHNICIAN_SPECIALTY_CONFIG[specialtyFilter as TechnicianSpecialty]
									.color,
							color: TECHNICIAN_SPECIALTY_CONFIG[
								specialtyFilter as TechnicianSpecialty
							].textColor,
						}"
					>
						<Icon
							:icon="
								TECHNICIAN_SPECIALTY_CONFIG[specialtyFilter as TechnicianSpecialty]
									.icon
							"
							class="shrink-0 text-sm"
						/>
						{{ SPECIALTY_LABELS[specialtyFilter as TechnicianSpecialty] }}
						<button @click="specialtyFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
					<span v-else class="tag">
						{{ specialtyFilter }}
						<button @click="specialtyFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>
			</div>

			<!-- Clear Filters Button -->
			<button
				v-if="hasActiveFilters"
				@click="clearAllFilters"
				class="btn mb-4 px-3 py-1 text-sm"
			>
				<Icon icon="ion:trash-outline" />
				Limpiar
			</button>

			<!-- Mobile User Cards View -->
			<div
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': pending }"
			>
				<div
					v-if="pending && users.length === 0"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					Cargando usuarios...
				</div>
				<div
					v-else-if="error"
					class="box bg-surface-container-high p-8 text-center font-bold text-on-surface-variant"
				>
					¡Algo salió mal!
				</div>
				<div
					v-else-if="users.length === 0 && !pending"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					No hay usuarios registrados.
				</div>
				<UserCard
					v-for="user in users"
					:key="user.id"
					:user="user"
					@deactivate="confirmDeactivate"
					@activate="activateUser"
				/>
			</div>

			<!-- Desktop Table View -->
			<div class="table-wrapper hidden sm:block">
				<table class="table">
					<thead>
						<tr>
							<th></th>
							<th>Nombre</th>
							<th>Correo</th>
							<th>
								<TableColumnFilter
									label="Rol"
									v-model="role"
									:options="roleOptions"
								>
									<template #option="{ option, optionKey }">
										<span
											v-if="ROLE_CONFIG[optionKey as Role]"
											class="tag"
											:style="{
												backgroundColor:
													ROLE_CONFIG[optionKey as Role].color,
												color: ROLE_CONFIG[optionKey as Role].textColor,
											}"
										>
											<Icon
												:icon="ROLE_CONFIG[optionKey as Role].icon"
												class="shrink-0 text-sm"
											/>
											{{ option }}
										</span>
										<span v-else>{{ option }}</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>Área</th>
							<th>
								<TableColumnFilter
									label="Especialidad"
									v-model="specialtyFilter"
									:options="SPECIALTY_LABELS"
								>
									<template #option="{ option, optionKey }">
										<span
											v-if="
												TECHNICIAN_SPECIALTY_CONFIG[
													optionKey as TechnicianSpecialty
												]
											"
											class="tag text-xs"
											:style="{
												backgroundColor:
													TECHNICIAN_SPECIALTY_CONFIG[
														optionKey as TechnicianSpecialty
													].color,
												color: TECHNICIAN_SPECIALTY_CONFIG[
													optionKey as TechnicianSpecialty
												].textColor,
											}"
										>
											<Icon
												:icon="
													TECHNICIAN_SPECIALTY_CONFIG[
														optionKey as TechnicianSpecialty
													].icon
												"
												class="shrink-0 text-sm"
											/>
											{{ option }}
										</span>
										<span v-else>{{ option }}</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="statusFilter"
									:options="statusOptions"
								>
									<template #option="{ option, optionKey }">
										<span
											class="user-status-badge font-normal"
											:class="
												optionKey === 'active'
													? 'user-status-badge--active'
													: 'user-status-badge--inactive'
											"
										>
											{{ option }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && users.length === 0">
							<td colspan="8" class="py-8 text-center text-on-surface-variant">
								Cargando usuarios...
							</td>
						</tr>
						<tr v-else-if="error">
							<td
								colspan="8"
								class="py-8 text-center font-bold text-on-surface-variant"
							>
								¡Algo salió mal!
							</td>
						</tr>
						<tr v-else-if="users.length === 0 && !pending">
							<td colspan="8" class="py-8 text-center text-on-surface-variant">
								No hay usuarios registrados.
							</td>
						</tr>
						<tr
							v-for="user in users"
							:key="user.id"
							class="cursor-pointer"
							@click="navigateTo(`/manager/users/${user.id}`)"
						>
							<td>
								<UserAvatar :avatar="user.avatar" class="shadow-none" />
							</td>
							<td class="font-bold">{{ user.name }}</td>
							<td>{{ user.email }}</td>
							<td>
								<span
									v-if="ROLE_CONFIG[user.role as Role]"
									class="tag"
									:style="{
										backgroundColor: ROLE_CONFIG[user.role as Role].color,
										color: ROLE_CONFIG[user.role as Role].textColor,
									}"
								>
									<Icon
										:icon="ROLE_CONFIG[user.role as Role].icon"
										class="shrink-0 text-sm"
									/>
									{{ ROLE_CONFIG[user.role as Role].label }}
								</span>
								<span v-else class="text-on-surface-variant italic">Sin rol</span>
							</td>
							<td>
								<NuxtLink
									v-if="user.department?.id"
									:to="`/manager/departments/${user.department?.id}`"
									class="underline"
								>
									{{ user.department?.name }}
								</NuxtLink>
								<span v-else class="text-on-surface-variant italic">Sin área</span>
							</td>
							<td>
								<span
									v-if="
										user.specialty &&
										TECHNICIAN_SPECIALTY_CONFIG[
											user.specialty as TechnicianSpecialty
										]
									"
									class="tag"
									:style="{
										backgroundColor:
											TECHNICIAN_SPECIALTY_CONFIG[
												user.specialty as TechnicianSpecialty
											].color,
										color: TECHNICIAN_SPECIALTY_CONFIG[
											user.specialty as TechnicianSpecialty
										].textColor,
									}"
								>
									<Icon
										:icon="
											TECHNICIAN_SPECIALTY_CONFIG[
												user.specialty as TechnicianSpecialty
											].icon
										"
										width="18"
									/>
									{{ SPECIALTY_LABELS[user.specialty as TechnicianSpecialty] }}
								</span>
								<span v-else>—</span>
							</td>
							<td>
								<span
									class="user-status-badge"
									:class="
										user.isActive
											? 'user-status-badge--active'
											: 'user-status-badge--inactive'
									"
								>
									{{ user.isActive ? 'Activo' : 'Inactivo' }}
								</span>
							</td>
							<td @click.stop class="space-y-2 space-x-2">
								<button
									class="btn btn--square"
									@click="navigateTo(`/manager/users/${user.id}`)"
									title="Ver información del usuario"
								>
									<Icon icon="ion:eye" />
								</button>
								<button
									v-if="user.isActive && user.role !== Role.MANAGER"
									class="btn btn--square bg-danger"
									@click="confirmDeactivate(user.id)"
									title="Desactivar usuario"
								>
									<Icon icon="ion:close-circle" />
								</button>
								<button
									v-else-if="!user.isActive && user.role !== Role.MANAGER"
									class="btn btn--square bg-brutalist-green"
									@click="activateUser(user.id)"
									title="Activar usuario"
								>
									<Icon icon="ion:checkmark-circle" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="7">Total</td>
							<td>{{ totalUsers }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<Pagination
				v-model="page"
				:has-next-page="meta?.hasNextPage"
				:has-previous-page="meta?.hasPreviousPage"
				:last-page="meta?.lastPage"
				:pending="pending"
			/>
		</section>
	</div>

	<!-- Toast Notification -->
	<div
		class="shadow-medium fixed right-4 bottom-4 z-50 flex items-center gap-4 rounded-xl bg-surface-container-high p-4 transition-all duration-300"
		:class="
			toast.visible
				? 'translate-y-0 opacity-100'
				: 'pointer-events-none translate-y-10 opacity-0'
		"
	>
		<div v-if="toast.onUndo" class="flex items-center gap-3">
			<div class="relative h-6 w-3 overflow-hidden text-center text-lg font-bold">
				<transition name="slide-down">
					<span
						:key="countdown"
						class="absolute inset-0 flex items-center justify-center text-on-surface-variant"
						>{{ countdown }}</span
					>
				</transition>
			</div>
			<button class="btn w-auto px-4 py-1 uppercase" @click="handleUndo">Deshacer</button>
		</div>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4 px-2 sm:px-0;
	}
	.stats__grid {
		@apply grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4;
	}

	/* Toast Slide Down Transition */
	.slide-down-enter-active,
	.slide-down-leave-active {
		transition: all 0.3s ease;
	}
	.slide-down-enter-from {
		transform: translateY(-100%);
		opacity: 0;
	}
	.slide-down-leave-to {
		transform: translateY(100%);
		opacity: 0;
	}
</style>
