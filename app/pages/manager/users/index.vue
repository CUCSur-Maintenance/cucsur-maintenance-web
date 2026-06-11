<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { Role } from '~/types/prisma-enums';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Usuarios - Gestión' });

	type ApiDepartment = {
		id: string;
		name: string;
	} | null;

	type ApiUser = {
		id: string;
		name: string;
		email: string;
		role: Role;
		isActive: boolean;
		department: ApiDepartment;
	};

	type ApiUsersResponse = {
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
	const route = useRoute();
	const departmentId = computed(() => route.query.departmentId as string | undefined);

	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const role = ref('all');
	const statusFilter = ref('all');

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([role, statusFilter, departmentId], () => {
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
				},
			}),
		{ watch: [page, search, role, statusFilter, departmentId] },
	);

	const users = computed(() => usersResponse.value?.data ?? []);
	const meta = computed(() => usersResponse.value?.meta);

	const visiblePages = computed(() => {
		if (!meta.value) return [];
		const current = meta.value.page;
		const last = meta.value.lastPage;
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
	const totalUsers = computed(() => usersResponse.value?.meta.total ?? users.value.length);
	const totalHeads = computed(
		() => users.value.filter((u) => u.role === Role.DEPARTMENT_HEAD).length,
	);
	const totalTechnicians = computed(
		() => users.value.filter((u) => u.role === Role.TECHNICIAN).length,
	);
	const totalInactive = computed(() => users.value.filter((u) => !u.isActive).length);

	// Deactivate Modal State
	const isDeactivateModalOpen = ref(false);
	const userToDeactivate = ref<ApiUser | null>(null);

	async function activateUser(user: ApiUser) {
		try {
			await $api(`/users/activate/${user.id}`, { method: 'PATCH' });
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}

	function openDeactivateModal(user: ApiUser) {
		userToDeactivate.value = user;
		isDeactivateModalOpen.value = true;
	}

	async function confirmDeactivate() {
		if (!userToDeactivate.value) return;
		try {
			const targetId = userToDeactivate.value.id;

			await $api(`/users/deactivate/${targetId}`, { method: 'PATCH' });
			isDeactivateModalOpen.value = false;
			await refresh();

			showToast(async () => {
				await $api(`/users/activate/${targetId}`, { method: 'PATCH' });
				await refresh();
			});
		} catch (e) {
			console.error(e);
		}
	}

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
	});
</script>

<template>
	<div class="space-y-4">
		<header class="flex flex-wrap items-center justify-between gap-4 px-2">
			<div>
				<h1>Usuarios</h1>
				<p class="text-label text-muted-foreground">
					Administra los usuarios de la aplicación
				</p>
			</div>
			<div class="flex gap-2">
				<nuxt-link class="btn bg-brutalist-pink">
					<Icon icon="ion:key-outline" width="24" />
					Códigos de Acceso
				</nuxt-link>
				<nuxt-link class="btn">
					<Icon icon="ion:add" width="24" />
					Nuevo
				</nuxt-link>
			</div>
		</header>
		<div v-if="departmentId" class="flex items-center gap-2 px-2">
			<span
				class="inline-block rounded-full bg-zinc-200 px-3 py-1 text-xs font-bold text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
			>
				Filtrado por departamento
			</span>
			<NuxtLink
				to="/manager/users"
				class="text-xs text-muted-foreground underline hover:text-foreground"
			>
				Limpiar filtro
			</NuxtLink>
		</div>
		<section class="stats">
			<h2 class="stats__title mb-4">Resumen</h2>
			<div class="stats__grid">
				<div class="stats__card shadow-low">
					<div class="stats__icon stats__icon--primary box">
						<Icon icon="ion:people-outline" />
					</div>
					<span class="stats__value">{{ totalUsers }}</span>
					<span class="stats__label">Total Usuarios</span>
				</div>
				<div class="stats__card shadow-low">
					<div class="stats__icon stats__icon--orange box">
						<Icon icon="ion:briefcase-outline" />
					</div>
					<span class="stats__value">{{ totalHeads }}</span>
					<span class="stats__label">Jefes de Depto</span>
				</div>
				<div class="stats__card shadow-low">
					<div class="stats__icon stats__icon--green box">
						<Icon icon="ion:build-outline" />
					</div>
					<span class="stats__value">{{ totalTechnicians }}</span>
					<span class="stats__label">Técnicos</span>
				</div>
				<div class="stats__card shadow-low">
					<div class="stats__icon stats__icon--purple box">
						<Icon icon="ion:power-outline" />
					</div>
					<span class="stats__value">{{ totalInactive }}</span>
					<span class="stats__label">Inactivos</span>
				</div>
			</div>
		</section>
		<section class="rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950">
			<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div class="input-group mb-0 w-full max-w-sm">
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
				<div class="flex w-full flex-wrap gap-2 sm:w-auto">
					<select v-model="role" class="select h-fit w-full flex-1 sm:w-auto">
						<option value="all">Roles</option>
						<option value="DEPARTMENT_HEAD">Jefes</option>
						<option value="TECHNICIAN">Técnicos</option>
						<option value="MEMBER">Miembros</option>
					</select>
					<select v-model="statusFilter" class="select h-fit w-full flex-1 sm:w-auto">
						<option value="all">Estado</option>
						<option value="active">Activos</option>
						<option value="inactive">Inactivos</option>
					</select>
				</div>
			</div>

			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>Nombre</th>
							<th>Correo</th>
							<th>Rol</th>
							<th>Departamento</th>
							<th>Especialidad</th>
							<th>Estado</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && users.length === 0">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								Cargando usuarios...
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="7" class="py-8 text-center text-danger">
								No se pudo cargar la lista de usuarios.
							</td>
						</tr>
						<tr v-else-if="users.length === 0 && !pending">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								No hay usuarios registrados.
							</td>
						</tr>
						<tr
							v-for="user in users"
							:key="user.id"
							class="cursor-pointer"
							@click="navigateTo(`/manager/users/${user.id}`)"
						>
							<td>{{ user.name }}</td>
							<td>{{ user.email }}</td>
							<td>{{ ROLE_LABELS[user.role] }}</td>
							<td>{{ user.department?.name || '—' }}</td>
							<td>—</td>
							<td>
								<span
									class="status-badge"
									:class="
										user.isActive
											? 'status-badge--active'
											: 'status-badge--inactive'
									"
								>
									{{ user.isActive ? 'Activo' : 'Inactivo' }}
								</span>
							</td>
							<td @click.stop class="flex items-center">
								<button
									class="btn btn--square mr-2"
									@click="navigateTo(`/manager/users/${user.id}`)"
									title="Ver información del usuario"
								>
									<Icon icon="ion:eye" />
								</button>
								<button
									v-if="user.isActive"
									class="btn btn--square bg-danger"
									@click="openDeactivateModal(user)"
									title="Desactivar usuario"
								>
									<Icon icon="ion:ban" />
								</button>
								<button
									v-else
									class="btn btn--square bg-brutalist-green"
									@click="activateUser(user)"
									title="Activar usuario"
								>
									<Icon icon="ion:power-outline" />
								</button>
							</td>
						</tr>
					</tbody>
					<!-- tfoot opcional para totales o resúmenes -->
					<tfoot>
						<tr>
							<td colspan="6">Total</td>
							<td>{{ totalUsers }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<div class="my-6 flex flex-wrap items-center justify-end gap-2">
				<button
					class="btn btn--square"
					:class="{ 'btn--disabled': !meta?.hasPreviousPage }"
					:disabled="!meta?.hasPreviousPage || pending"
					@click="page--"
				>
					<Icon icon="ion:chevron-back" />
				</button>

				<template v-for="(p, index) in visiblePages" :key="index">
					<span v-if="p === '...'" class="px-2 font-bold text-muted-foreground">...</span>
					<button
						v-else
						class="btn btn--square h-10 w-10 p-0 text-base"
						:class="
							p === page
								? 'translate-x-0.5 translate-y-0.5 bg-muted-foreground! text-background! shadow-none!'
								: 'bg-background! text-foreground! hover:bg-zinc-100! dark:hover:bg-zinc-800!'
						"
						:disabled="pending"
						@click="page = p as number"
					>
						{{ p }}
					</button>
				</template>

				<button
					class="btn btn--square"
					:class="{ 'btn--disabled': !meta?.hasNextPage }"
					:disabled="!meta?.hasNextPage || pending"
					@click="page++"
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

	<!-- Toast Notification -->
	<div
		class="shadow-medium fixed right-4 bottom-4 z-50 flex items-center gap-4 rounded-xl bg-background p-4 transition-all duration-300"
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
						class="absolute inset-0 flex items-center justify-center text-muted-foreground"
						>{{ countdown }}</span
					>
				</transition>
			</div>
			<button class="btn w-auto bg-secondary px-4 py-1" @click="handleUndo">Deshacer</button>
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
		@apply grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4;
	}
	.stats__card {
		@apply flex flex-col justify-between rounded-3xl bg-white p-4 text-left dark:bg-zinc-950;
	}
	.stats__label {
		@apply text-sm font-medium text-muted-foreground;
	}
	.stats__value {
		@apply mt-2 text-4xl font-black text-foreground;
	}
	.stats__icon {
		@apply w-fit p-2;
	}
	/* Stats Icon Modifiers */
	.stats__icon--primary {
		@apply bg-primary;
	}
	.stats__icon--orange {
		@apply bg-brutalist-orange;
	}
	.stats__icon--green {
		@apply bg-brutalist-green;
	}
	.stats__icon--purple {
		@apply bg-brutalist-purple;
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
