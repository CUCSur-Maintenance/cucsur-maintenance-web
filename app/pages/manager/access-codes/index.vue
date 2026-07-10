<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import type {
		ApiAccessCode,
		ApiAccessCodeResponse,
		ApiAccessCodeStats,
	} from '~/types/access-codes';
	import { Role } from '~/types/prisma-enums';
	import { ROLE_CONFIG } from '~/utils/labels';
	import { formatDateShort } from '~/lib/utils';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Claves de Registro - Gestión' });

	const { $api } = useNuxtApp();

	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const role = ref('all');

	// Date filters
	const startDate = ref('');
	const endDate = ref('');
	const expiryStartDate = ref('');
	const expiryEndDate = ref('');

	const roleOptions = {
		[Role.DEPARTMENT_HEAD]: 'Jefe',
		[Role.TECHNICIAN]: 'Técnico',
	};

	const hasActiveFilters = computed(() => {
		return (
			role.value !== 'all' ||
			search.value !== '' ||
			startDate.value !== '' ||
			endDate.value !== '' ||
			expiryStartDate.value !== '' ||
			expiryEndDate.value !== ''
		);
	});

	function clearAllFilters() {
		role.value = 'all';
		search.value = '';
		searchInput.value = '';
		startDate.value = '';
		endDate.value = '';
		expiryStartDate.value = '';
		expiryEndDate.value = '';
	}

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([role, startDate, endDate, expiryStartDate, expiryEndDate], () => {
		page.value = 1;
	});

	const {
		data: codesResponse,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiAccessCodeResponse>(
		'manager-access-codes',
		() =>
			$api('/access-codes/list', {
				query: {
					page: page.value,
					limit: 10,
					search: search.value || undefined,
					role: role.value === 'all' ? undefined : role.value,
					startDate: startDate.value || undefined,
					endDate: endDate.value || undefined,
					expiryStartDate: expiryStartDate.value || undefined,
					expiryEndDate: expiryEndDate.value || undefined,
				},
			}),
		{ watch: [page, search, role, startDate, endDate, expiryStartDate, expiryEndDate] },
	);

	const codes = computed(() => codesResponse.value?.data ?? []);
	const meta = computed(() => codesResponse.value?.meta);

	// Copy to clipboard helper
	const copiedId = ref<string | null>(null);
	function copyCode(code: ApiAccessCode) {
		navigator.clipboard.writeText(code.code);
		copiedId.value = code.id;
		setTimeout(() => {
			if (copiedId.value === code.id) {
				copiedId.value = null;
			}
		}, 2000);
	}

	// Delete Modal State
	const isDeleteModalOpen = ref(false);
	const codeToDelete = ref<ApiAccessCode | null>(null);

	function openDeleteModal(code: ApiAccessCode) {
		codeToDelete.value = code;
		isDeleteModalOpen.value = true;
	}

	async function confirmDelete() {
		if (!codeToDelete.value) return;
		try {
			await $api(`/access-codes/delete/${codeToDelete.value.id}`, { method: 'DELETE' });
			isDeleteModalOpen.value = false;
			codeToDelete.value = null;
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}

	const { data: stats } = await useAsyncData<ApiAccessCodeStats>(
		'manager-access-codes-stats',
		() => $api('/access-codes/stats'),
	);

	onUnmounted(() => {
		clearNuxtData('manager-access-codes');
		clearNuxtData('manager-access-codes-stats');
	});
</script>

<template>
	<div class="space-y-4">
		<header class="flex flex-wrap items-center justify-between gap-4 px-2">
			<div>
				<h1>Claves de Registro</h1>
				<p class="text-label font-bold text-muted-foreground">
					Gestiona las claves de registro de nuevos
					<span class="italic">Jefes de Área</span> y
					<span class="italic">Personal de Mantenimiento</span>.
				</p>
			</div>
			<nuxt-link class="btn uppercase" to="/manager/access-codes/create">
				<Icon icon="ion:add" width="24" />
				Nuevo
			</nuxt-link>
		</header>

		<section class="stats">
			<h2 class="stats__title">Resumen</h2>
			<div class="stats__grid">
				<BaseStatCard
					label="Totales"
					:value="stats?.total ?? 0"
					icon="ion:key"
					icon-class="bg-primary"
				/>
				<BaseStatCard
					label="Para Jefes de Área"
					:value="stats?.forDepartmentHeads ?? 0"
					icon="ion:briefcase"
					icon-class="bg-brutalist-purple"
				/>
				<BaseStatCard
					label="Para Técnicos"
					:value="stats?.forTechnicians ?? 0"
					icon="ion:build"
					icon-class="bg-brutalist-orange"
				/>
				<BaseStatCard
					label="Expirados"
					:value="stats?.expired ?? 0"
					icon="ion:alert-circle"
					icon-class="bg-danger"
				/>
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
							placeholder="Buscar por clave o área..."
						/>
					</div>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-muted-foreground">Filtros:</span>
				<span>Mostrando</span>

				<!-- Search query -->
				<template v-if="search">
					<span>claves que contienen</span>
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

				<!-- Role Filter -->
				<template v-if="role !== 'all'">
					<span>con rol</span>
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
				</template>

				<!-- Created Date Filter -->
				<template v-if="startDate">
					<span>creado desde</span>
					<span class="tag">
						{{ formatDateShort(startDate) }}
						<button @click="startDate = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<template v-if="endDate">
					<span>creado hasta</span>
					<span class="tag">
						{{ formatDateShort(endDate) }}
						<button @click="endDate = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Expiry Date Filter -->
				<template v-if="expiryStartDate">
					<span>expira desde</span>
					<span class="tag">
						{{ formatDateShort(expiryStartDate) }}
						<button @click="expiryStartDate = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<template v-if="expiryEndDate">
					<span>expira hasta</span>
					<span class="tag">
						{{ formatDateShort(expiryEndDate) }}
						<button @click="expiryEndDate = ''" class="ml-1 flex items-center">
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

			<div class="table-wrapper">
				<table class="table">
					<thead>
						<tr>
							<th>Clave</th>
							<th>
								<TableColumnFilter
									label="Para"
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
							<th>Usos</th>
							<th>Área</th>
							<th>
								<TableColumnDateFilter
									label="Creado el"
									v-model:startDate="startDate"
									v-model:endDate="endDate"
								/>
							</th>
							<th>
								<TableColumnDateFilter
									label="Expira el"
									v-model:startDate="expiryStartDate"
									v-model:endDate="expiryEndDate"
								/>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && codes.length === 0">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								Cargando claves de acceso...
							</td>
						</tr>
						<tr v-else-if="error">
							<td
								colspan="7"
								class="py-8 text-center font-bold text-muted-foreground"
							>
								¡Algo salió mal al cargar los datos!
							</td>
						</tr>
						<tr v-else-if="codes.length === 0 && !pending">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								No hay claves de registro creadas con los filtros actuales.
							</td>
						</tr>
						<tr v-for="code in codes" :key="code.id" class="cursor-pointer">
							<td class="font-mono font-bold select-all">
								<span>{{ code.code }}</span>
							</td>
							<td>
								<span
									v-if="ROLE_CONFIG[code.role]"
									class="tag"
									:style="{
										backgroundColor: ROLE_CONFIG[code.role].color,
										color: ROLE_CONFIG[code.role].textColor,
									}"
								>
									<Icon
										:icon="ROLE_CONFIG[code.role].icon"
										class="shrink-0 text-sm"
									/>
									{{ ROLE_CONFIG[code.role].label }}
								</span>
							</td>
							<td>
								<span
									class="font-semibold"
									:class="{
										'text-danger': code.currentUses >= code.maxUses,
										'text-green-600 dark:text-brutalist-green':
											code.currentUses < code.maxUses,
									}"
								>
									{{ code.currentUses }} / {{ code.maxUses }}
								</span>
							</td>
							<td>
								<NuxtLink
									v-if="code.department?.id"
									:to="`/manager/departments/${code.department?.id}`"
									class="underline"
									@click.stop
								>
									{{ code.department?.name }}
								</NuxtLink>
								<span v-else class="text-muted-foreground italic">No aplica</span>
							</td>
							<td>{{ formatDateShort(code.createdAt) }}</td>
							<td>
								<span
									:class="{
										'font-semibold text-danger line-through':
											new Date(code.expiresAt) < new Date(),
									}"
								>
									{{ formatDateShort(code.expiresAt) }}
								</span>
							</td>
							<td class="space-y-2 space-x-2">
								<button
									class="btn btn--nothing btn--square"
									@click="copyCode(code)"
									title="Copiar clave"
								>
									<Icon
										:icon="
											copiedId === code.id
												? 'ion:checkmark-outline'
												: 'ion:copy-outline'
										"
									/>
								</button>
								<button
									class="btn btn--square bg-danger"
									@click="openDeleteModal(code)"
									title="Eliminar clave de acceso"
								>
									<Icon icon="ion:trash" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="6">Total</td>
							<td>{{ meta?.total }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<BasePagination
				v-model="page"
				:has-next-page="meta?.hasNextPage"
				:has-previous-page="meta?.hasPreviousPage"
				:last-page="meta?.lastPage"
				:pending="pending"
			/>
		</section>
	</div>

	<!-- Delete Modal -->
	<BaseModal v-model="isDeleteModalOpen" title="Eliminar clave de acceso">
		<p class="mb-6 font-sans text-muted-foreground">
			¿Estás seguro de que deseas eliminar la clave
			<strong class="rounded bg-zinc-100 px-1 font-mono dark:bg-zinc-800">{{
				codeToDelete?.code
			}}</strong
			>? Esta acción no se puede deshacer y los usuarios con este código ya no podrán
			registrarse.
		</p>
		<template #footer>
			<button
				class="btn bg-background! text-foreground! hover:bg-zinc-100 dark:hover:bg-zinc-800"
				@click="isDeleteModalOpen = false"
			>
				Cancelar
			</button>
			<button class="btn btn--danger" @click="confirmDelete">Eliminar</button>
		</template>
	</BaseModal>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4 px-2 sm:px-0;
	}
	.stats__grid {
		@apply grid grid-cols-2 gap-4 sm:grid-cols-4;
	}
</style>
