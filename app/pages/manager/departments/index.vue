<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Departamentos - Gestión' });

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

	onUnmounted(() => {
		clearNuxtData('manager-departments');
	});
</script>

<template>
	<div class="space-y-4">
		<header class="header-section">
			<div>
				<h1>Departamentos</h1>
				<p class="text-label text-muted-foreground">
					Aquí puedes gestionar los departamentos / áreas del CUCSur
				</p>
			</div>
			<div class="flex gap-2">
				<nuxt-link class="btn" to="/manager/departments/create">
					<Icon icon="ion:add" width="24" />
					Nuevo
				</nuxt-link>
			</div>
		</header>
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
							placeholder="Buscar por nombre..."
						/>
					</div>
				</div>
				<div class="flex w-full flex-wrap gap-2 sm:w-auto">
					<select v-model="accessFilter" class="select h-fit w-full flex-1 sm:w-auto">
						<option value="all">Todos los accesos</option>
						<option value="public">Públicos</option>
						<option value="private">Privados</option>
					</select>
				</div>
			</div>
			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>Nombre</th>
							<th>Tipo de acceso</th>
							<th>Jefe asignado</th>
							<th>Miembros</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && departments.length === 0">
							<td colspan="5" class="py-8 text-center text-muted-foreground">
								Cargando departamentos...
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="5" class="py-8 text-center text-danger">
								No se pudo cargar la lista de departamentos.
							</td>
						</tr>
						<tr v-else-if="departments.length === 0 && !pending">
							<td colspan="5" class="py-8 text-center text-muted-foreground">
								No hay departamentos registrados.
							</td>
						</tr>
						<tr
							v-for="department in departments"
							:key="department.id"
							class="cursor-pointer"
							@click="navigateTo(`/manager/departments/${department.id}/view`)"
						>
							<td class="font-bold">{{ department.name }}</td>
							<td>
								<span class="inline-flex items-center gap-1.5 font-medium">
									<Icon
										:icon="department.isPublic ? 'ion:earth' : 'ion:lock-closed'"
										class="text-muted-foreground"
									/>
									{{ department.isPublic ? 'Público' : 'Privado' }}
								</span>
							</td>
							<td>
								<div v-if="department.head" class="flex flex-col">
									<span>{{ department.head.name }}</span>
									<span class="text-xs text-muted-foreground">{{
										department.head.email
									}}</span>
								</div>
								<span v-else class="text-muted-foreground">—</span>
							</td>
							<td>{{ department._count?.members || 0 }}</td>
							<td @click.stop class="flex items-center">
								<button
									class="btn btn--square mr-2"
									@click="navigateTo(`/manager/departments/${department.id}/view`)"
									title="Editar departamento"
								>
									<Icon icon="ion:pencil-outline" />
								</button>
								<button class="btn btn--square bg-danger" title="Eliminar departamento">
									<Icon icon="ion:trash-outline" />
								</button>
							</td>
						</tr>
					</tbody>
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
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.header-section {
		@apply flex flex-wrap items-center justify-between gap-4 px-2;
	}
</style>
