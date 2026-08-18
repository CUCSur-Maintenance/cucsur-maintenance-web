<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import type { AvatarConfig } from '~/constants/avatarConfig';
	import type { ApiDepartmentStats } from '~/types/departments.types';
	import { DEPARTMENT_VISIBILITY_CONFIG } from '~/utils/labels';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Áreas - Gestión' });

	type ApiDepartment = {
		id: string;
		name: string;
		isPublic: boolean;
		head: {
			id: string;
			name: string;
			email: string;
			avatar?: AvatarConfig | string | null;
		} | null;
		_count: {
			members: number;
			reports: number;
		};
	};

	type ApiDepartmentsResponse = {
		data: ApiDepartment[];
		meta: {
			total: number;
			page: number;
			lastPage: number;
			hasNextPage: boolean;
			hasPreviousPage: boolean;
		};
	};

	const { $api } = useNuxtApp();

	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const accessFilter = ref('all');

	const accessOptions = {
		public: 'Público',
		private: 'Privado',
	};

	const hasActiveFilters = computed(() => {
		return accessFilter.value !== 'all' || search.value !== '';
	});

	function clearAllFilters() {
		accessFilter.value = 'all';
		search.value = '';
		searchInput.value = '';
	}

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([accessFilter], () => {
		page.value = 1;
	});

	const {
		data: departmentsResponse,
		pending,
		error,
	} = await useAsyncData<ApiDepartmentsResponse>(
		'manager-departments',
		() =>
			$api('/departments/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					isPublic:
						accessFilter.value === 'all'
							? undefined
							: accessFilter.value === 'public'
								? true
								: false,
				},
			}),
		{ watch: [page, search, accessFilter] },
	);

	const departments = computed(() => departmentsResponse.value?.data ?? []);
	const meta = computed(() => departmentsResponse.value?.meta);

	const { data: stats } = await useAsyncData<ApiDepartmentStats>(
		'manager-departments-stats',
		() => $api('/departments/stats'),
	);

	onUnmounted(() => {
		clearNuxtData('manager-departments');
		clearNuxtData('manager-departments-stats');
	});
</script>

<template>
	<div class="space-y-4">
		<header class="header-section">
			<div class="w-full md:w-auto">
				<h1 class="text-h1--super text-center md:text-left leading-none">Áreas</h1>
				<img
					src="/decoration/underline-05.svg"
					alt=""
					aria-hidden="true"
					class="w-52 pointer-events-none select-none dark:invert mx-auto md:m-0"
				/>
				<p class="text-label text-center font-bold text-on-surface-variant md:text-left mt-2">
					Administra los lugares del CUCSur.
				</p>
			</div>
			<div class="flex w-full justify-center gap-2 md:w-auto md:justify-start">
				<nuxt-link class="btn uppercase" to="/manager/departments/new">
					<Icon icon="ion:add" width="24" />
					Nuevo
				</nuxt-link>
			</div>
		</header>

		<section class="stats">
			<h2 class="stats__title">Resumen</h2>
			<div class="stats__grid">
				<StatCard
					label="Totales"
					:value="stats?.total ?? 0"
					icon="ion:business"
					icon-class="bg-primary"
				/>
				<StatCard
					label="Públicos"
					:value="stats?.public ?? 0"
					icon="ion:earth"
					icon-class="bg-brutalist-green"
				/>
				<StatCard
					label="Privados"
					:value="stats?.private ?? 0"
					icon="ion:lock-closed"
					icon-class="bg-brutalist-purple"
				/>
				<StatCard
					label="Sin Jefe"
					:value="stats?.withoutHead ?? 0"
					icon="ion:sad"
					icon-class="bg-brutalist-orange"
				/>
			</div>
		</section>

		<section class="rounded-3xl bg-surface-container p-4 shadow-sm">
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
							placeholder="Busca por nombre o encargado..."
						/>
					</div>
				</div>

				<!-- Quick Filter Bar -->
				<div class="flex gap-2">
					<button
						v-for="(label, key) in accessOptions"
						:key="key"
						class="tag p-2 transition-all active:shadow-none"
						:class="{
							'bg-brutalist-green text-black':
								accessFilter === key && key === 'public',
							'bg-brutalist-purple text-white':
								accessFilter === key && key === 'private',
							'bg-zinc-100 text-on-surface-variant dark:bg-zinc-800':
								accessFilter !== key,
						}"
						@click="accessFilter = accessFilter === key ? 'all' : key"
					>
						<Icon :icon="key === 'public' ? 'ion:earth' : 'ion:lock-closed'" />
						{{ label }}
					</button>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Search query -->
				<template v-if="search">
					<span>áreas que contienen</span>
					<span class="tag">
						"{{ search }}"
						<button
							@click="
								searchInput = '';
								search = '';
							"
							class="ml-1 flex items-center"
						>
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Access Filter -->
				<template v-if="accessFilter !== 'all'">
					<span>con acceso</span>
					<span
						class="tag"
						:class="
							accessFilter === 'public'
								? 'bg-brutalist-green text-black'
								: 'bg-brutalist-purple text-white'
						"
					>
						<Icon :icon="accessFilter === 'public' ? 'ion:earth' : 'ion:lock-closed'" />
						{{ accessFilter === 'public' ? 'Público' : 'Privado' }}
						<button @click="accessFilter = 'all'" class="ml-1 flex items-center">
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

			<!-- Loading State -->
			<div
				v-if="pending && departments.length === 0"
				class="py-8 text-center text-on-surface-variant"
			>
				Cargando áreas...
			</div>

			<!-- Error State -->
			<div v-else-if="error" class="py-8 text-center font-bold text-danger">
				No se pudo cargar la lista de áreas.
			</div>

			<!-- Empty State -->
			<div
				v-else-if="departments.length === 0"
				class="py-8 text-center text-on-surface-variant"
			>
				No hay áreas registradas.
			</div>

			<!-- Cards Grid -->
			<div
				v-else
				class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
				:class="{ 'pointer-events-none opacity-50': pending }"
			>
				<div
					v-for="dept in departments"
					:key="dept.id"
					class="box flex cursor-pointer flex-col justify-between rounded-xl bg-surface-container-high p-4 transition-colors hover:bg-sch-hover"
					@click="navigateTo(`/manager/departments/${dept.id}`)"
				>
					<div class="space-y-3">
						<div class="flex items-start justify-between gap-2">
							<h3 class="text-lg font-bold text-on-surface">{{ dept.name }}</h3>
							<Chip
								:icon="
									DEPARTMENT_VISIBILITY_CONFIG[
										String(dept.isPublic) as 'true' | 'false'
									].icon
								"
								:label="
									DEPARTMENT_VISIBILITY_CONFIG[
										String(dept.isPublic) as 'true' | 'false'
									].label
								"
								:bg-color="
									DEPARTMENT_VISIBILITY_CONFIG[
										String(dept.isPublic) as 'true' | 'false'
									].color
								"
								:text-color="
									DEPARTMENT_VISIBILITY_CONFIG[
										String(dept.isPublic) as 'true' | 'false'
									].textColor
								"
								class="shrink-0"
							/>
						</div>

						<!-- Head Info -->
						<div class="border-t border-zinc-200 pt-3 dark:border-zinc-800">
							<p
								class="mb-2 text-[10px] font-bold tracking-wider text-on-surface-variant uppercase"
							>
								Jefe asignado
							</p>
							<div v-if="dept.head" class="flex items-center gap-3">
								<UserAvatar
									:avatar="dept.head.avatar"
									size="md"
									class="shadow-none"
								/>
								<div class="min-w-0">
									<nuxt-link
										@click.stop="navigateTo(`/manager/users/${dept.head.id}`)"
										class="truncate font-sans text-sm font-bold text-on-surface underline"
									>
										{{ dept.head.name }}
									</nuxt-link>
									<p class="truncate text-xs text-on-surface-variant">
										{{ dept.head.email }}
									</p>
								</div>
							</div>
							<span v-else class="text-xs text-on-surface-variant italic"
								>Sin jefe asignado</span
							>
						</div>
					</div>

					<!-- Footer/Stats in Card -->
					<div
						class="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800"
					>
						<div class="flex gap-4">
							<div class="flex items-center gap-1 text-xs text-on-surface-variant">
								<Icon icon="ion:people-outline" />
								<span class="text-xs font-semibold text-on-surface">{{
									dept._count?.members || 0
								}}</span>
								Miembros
							</div>
							<div class="flex items-center gap-1 text-xs text-on-surface-variant">
								<Icon icon="ion:document-text-outline" />
								<span class="text-xs font-semibold text-on-surface">{{
									dept._count?.reports || 0
								}}</span>
								Reportes
							</div>
						</div>

						<button
							class="btn btn--square h-8 w-8 p-1.5 text-xs"
							@click.stop="navigateTo(`/manager/departments/${dept.id}`)"
							title="Ver área"
						>
							<Icon icon="ion:eye" />
						</button>
					</div>
				</div>
			</div>

			<div class="mt-6">
				<Pagination
					v-model="page"
					:has-next-page="meta?.hasNextPage"
					:has-previous-page="meta?.hasPreviousPage"
					:last-page="meta?.lastPage"
					:pending="pending"
				/>
			</div>
		</section>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.header-section {
		@apply flex flex-wrap items-start justify-between gap-4 px-2;
	}

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4 px-2;
	}
	.stats__grid {
		@apply grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4;
	}
</style>
