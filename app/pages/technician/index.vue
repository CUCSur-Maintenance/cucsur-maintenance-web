<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { useAuthStore } from '~/stores/auth';
	import { formatDateShort } from '~/lib/utils';
	import {
		ReportStatus,
		ImpactLevel,
		FaultType,
		ServiceType,
		ReportType,
		Campus,
	} from '~/types/prisma-enums';
	import {
		CAMPUS_LABELS,
		IMPACT_LABELS,
		FAULT_TYPE_LABELS,
		SERVICE_TYPE_LABELS,
		STATUS_CONFIG,
		FAULT_TYPE_CONFIG,
		SERVICE_TYPE_CONFIG,
	} from '~/utils/labels';
	import type { ApiReportsResponse } from '~/types/api';

	definePageMeta({ layout: 'technician' });
	useHead({ title: 'Inicio' });

	const authStore = useAuthStore();
	const { $api } = useNuxtApp();

	const activeTab = ref<ReportType>(ReportType.FAULT);
	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const statusFilter = ref('all');
	const faultTypeFilter = ref('all');
	const serviceTypeFilter = ref('all');
	const sedeFilter = ref('all');
	const impactFilter = ref('all');
	const startDateFilter = ref('');
	const endDateFilter = ref('');

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch(activeTab, () => {
		clearAllFilters();
		page.value = 1;
	});

	watch(
		[
			statusFilter,
			faultTypeFilter,
			serviceTypeFilter,
			sedeFilter,
			impactFilter,
			startDateFilter,
			endDateFilter,
		],
		() => {
			page.value = 1;
		},
	);

	const {
		data: reportsResponse,
		pending,
		error,
	} = await useAsyncData<ApiReportsResponse>(
		'technician-reports',
		() =>
			$api('/reports/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					type: activeTab.value,

					status:
						statusFilter.value === 'all'
							? 'ASSIGNED,IN_PROGRESS,RESOLVED'
							: statusFilter.value,

					faultType: faultTypeFilter.value === 'all' ? undefined : faultTypeFilter.value,
					serviceType:
						serviceTypeFilter.value === 'all' ? undefined : serviceTypeFilter.value,
					sede: sedeFilter.value === 'all' ? undefined : sedeFilter.value,
					impact: impactFilter.value === 'all' ? undefined : impactFilter.value,
					startDate: startDateFilter.value || undefined,
					endDate: endDateFilter.value || undefined,
				},
			}),
		{
			watch: [
				page,
				search,
				activeTab,
				statusFilter,
				faultTypeFilter,
				serviceTypeFilter,
				sedeFilter,
				impactFilter,
				startDateFilter,
				endDateFilter,
			],
		},
	);

	const reports = computed(() => reportsResponse.value?.data ?? []);
	const meta = computed(() => reportsResponse.value?.meta);

	const statusConfig = STATUS_CONFIG;
	const faultTypeConfig = FAULT_TYPE_CONFIG;
	const serviceTypeConfig = SERVICE_TYPE_CONFIG;

	const hasActiveFilters = computed(() => {
		return (
			statusFilter.value !== 'all' ||
			faultTypeFilter.value !== 'all' ||
			serviceTypeFilter.value !== 'all' ||
			sedeFilter.value !== 'all' ||
			impactFilter.value !== 'all' ||
			startDateFilter.value !== '' ||
			endDateFilter.value !== ''
		);
	});

	function clearAllFilters() {
		statusFilter.value = 'all';
		faultTypeFilter.value = 'all';
		serviceTypeFilter.value = 'all';
		sedeFilter.value = 'all';
		impactFilter.value = 'all';
		startDateFilter.value = '';
		endDateFilter.value = '';
	}
</script>

<template>
	<div class="page">
		<header class="page__header">
			<UserAvatar :avatar="authStore.user?.avatar" size="lg" class="mx-auto" />
			<h1 class="page__title">Hola, {{ authStore.user?.name.split(' ')[0] || 'Usuario' }}</h1>
			<p class="page__subtitle text-label-bold">Aquí están tus tareas asignadas.</p>
		</header>

		<!-- stats -->
		<section class="stats">
			<h2 class="stats__title">Estadísticas</h2>
			<div class="stats__grid">
				<BaseStatCard
					label="Totales"
					value="0"
					icon="ion:bar-chart"
					icon-class="bg-primary"
				/>
				<BaseStatCard
					label="Asignados"
					value="0"
					orange
					icon="ion:person-add"
					icon-class="bg-brutalist-pink"
				/>
				<BaseStatCard
					label="En progreso"
					value="0"
					icon="ion:time"
					icon-class="bg-brutalist-purple"
				/>
				<BaseStatCard
					label="Resueltos"
					value="0"
					icon="ion:checkmark-done"
					icon-class="bg-brutalist-green"
				/>
			</div>
		</section>

		<!-- switcher -->
		<div class="mx-auto flex w-fit gap-2 rounded-4xl bg-white p-4 shadow-md dark:bg-zinc-950">
			<button
				type="button"
				class="pill border-foreground px-4 py-1.5 font-bold uppercase"
				:class="
					activeTab === ReportType.FAULT
						? 'bg-primary text-white'
						: 'text-muted-foreground hover:text-foreground'
				"
				@click="activeTab = ReportType.FAULT"
			>
				Fallas
			</button>
			<button
				type="button"
				class="pill border-foreground px-4 py-1.5 font-bold uppercase"
				:class="
					activeTab === ReportType.SERVICE_REQUEST
						? 'bg-primary text-white'
						: 'text-muted-foreground hover:text-foreground'
				"
				@click="activeTab = ReportType.SERVICE_REQUEST"
			>
				Servicios
			</button>
		</div>

		<!-- reports -->
		<section class="reports">
			<div class="mb-6">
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
							placeholder="Buscar..."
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

				<!-- Category description (Fault) -->
				<template v-if="activeTab === ReportType.FAULT">
					<span v-if="faultTypeFilter === 'all'">todas las fallas</span>
					<template v-else>
						<span>fallas de la categoría</span>
						<span
							v-if="faultTypeConfig[faultTypeFilter as FaultType]"
							class="tag"
							:style="{
								backgroundColor:
									faultTypeConfig[faultTypeFilter as FaultType].color,
								color: faultTypeConfig[faultTypeFilter as FaultType].textColor,
							}"
						>
							<Icon
								:icon="faultTypeConfig[faultTypeFilter as FaultType].icon"
								class="shrink-0 text-sm"
							/>
							{{ FAULT_TYPE_LABELS[faultTypeFilter as FaultType] }}
							<button @click="faultTypeFilter = 'all'" class="flex items-center">
								<Icon icon="ion:close-circle" />
							</button>
						</span>
					</template>
				</template>

				<!-- Category description (Service) -->
				<template v-else>
					<span v-if="serviceTypeFilter === 'all'"
						>todas las solicitudes de servicio</span
					>
					<template v-else>
						<span>solicitudes de la categoría</span>
						<span
							v-if="serviceTypeConfig[serviceTypeFilter as ServiceType]"
							class="tag"
							:style="{
								backgroundColor:
									serviceTypeConfig[serviceTypeFilter as ServiceType].color,
								color: serviceTypeConfig[serviceTypeFilter as ServiceType]
									.textColor,
							}"
						>
							<Icon
								:icon="serviceTypeConfig[serviceTypeFilter as ServiceType].icon"
								class="shrink-0 text-sm"
							/>
							{{ SERVICE_TYPE_LABELS[serviceTypeFilter as ServiceType] }}
							<button @click="serviceTypeFilter = 'all'" class="flex items-center">
								<Icon icon="ion:close-circle" />
							</button>
						</span>
					</template>
				</template>

				<!-- Sede description -->
				<template v-if="sedeFilter !== 'all'">
					<span>en la sede</span>
					<span class="tag">
						{{ CAMPUS_LABELS[sedeFilter as Campus] || sedeFilter }}
						<button @click="sedeFilter = 'all'" class="flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Status description -->
				<template v-if="statusFilter !== 'all'">
					<span>con estado</span>
					<span
						class="report-status-badge text-sm font-semibold"
						:class="statusConfig[statusFilter as ReportStatus]?.class"
					>
						{{ statusConfig[statusFilter as ReportStatus]?.label || statusFilter }}
						<button @click="statusFilter = 'all'" class="flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Impact description (only in faults) -->
				<template v-if="activeTab === ReportType.FAULT && impactFilter !== 'all'">
					<span>con impacto</span>
					<span
						class="tag"
						:class="{
							'bg-brutalist-green text-zinc-900': impactFilter === ImpactLevel.LOW,
							'bg-brutalist-yellow text-zinc-900':
								impactFilter === ImpactLevel.MEDIUM,
							'bg-danger text-white': impactFilter === ImpactLevel.HIGH,
						}"
					>
						{{ IMPACT_LABELS[impactFilter as ImpactLevel] || impactFilter }}
						<button @click="impactFilter = 'all'" class="flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Date filters description -->
				<template v-if="startDateFilter">
					<span>desde el</span>
					<span class="tag">
						{{ formatDateShort(startDateFilter) }}
						<button @click="startDateFilter = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<template v-if="endDateFilter">
					<span>hasta el</span>
					<span class="tag">
						{{ formatDateShort(endDateFilter) }}
						<button @click="endDateFilter = ''" class="ml-1 flex items-center">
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

			<div class="reports__table-wrapper table-wrapper">
				<!-- faults table -->
				<table v-if="activeTab === ReportType.FAULT" class="reports__table table">
					<thead>
						<tr>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="faultTypeFilter"
									:options="faultTypeConfig"
								>
									<template #option="{ option }">
										<span
											class="tag"
											:style="{
												backgroundColor: option.color,
												color: option.textColor,
											}"
										>
											<Icon :icon="option.icon" class="shrink-0 text-xs" />
											{{ option.label }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>¿Qué salió mal?</th>
							<th>
								<TableColumnFilter
									label="Sede"
									v-model="sedeFilter"
									:options="CAMPUS_LABELS"
								/>
							</th>
							<th>¿Dónde?</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="statusFilter"
									:options="statusConfig"
								>
									<template #option="{ option }">
										<span
											class="report-status-badge font-normal"
											:class="option.class"
										>
											{{ option.label }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>
								<TableColumnFilter
									label="Impacto"
									v-model="impactFilter"
									:options="IMPACT_LABELS"
								>
									<template #option="{ option, optionKey }">
										<span
											class="tag"
											:class="{
												'bg-brutalist-green text-zinc-900':
													optionKey === ImpactLevel.LOW,
												'bg-brutalist-yellow text-zinc-900':
													optionKey === ImpactLevel.MEDIUM,
												'bg-danger text-white':
													optionKey === ImpactLevel.HIGH,
											}"
										>
											{{ option }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>
								<TableColumnDateFilter
									label="Fecha"
									v-model:startDate="startDateFilter"
									v-model:endDate="endDateFilter"
								/>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && reports.length === 0">
							<td colspan="8" class="py-8 text-center text-muted-foreground">
								Cargando fallas...
							</td>
						</tr>
						<tr v-else-if="error">
							<td
								colspan="8"
								class="py-8 text-center font-bold text-muted-foreground"
							>
								¡Algo salió mal!
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="8">
								<div class="reports__empty-state">
									<p class="text-body-semibold">
										No tienes fallas asignadas por el momento.
									</p>
									<p class="text-label text-muted-foreground">
										¡Buen trabajo! Estás al día con tus tareas.
									</p>
								</div>
							</td>
						</tr>
						<tr
							v-for="reporte in reports"
							:key="reporte.id"
							class="cursor-pointer"
							@click="navigateTo(`/technician/reports/${reporte.id}`)"
						>
							<td>
								<span
									v-if="reporte.faultType && faultTypeConfig[reporte.faultType]"
									class="tag"
									:style="{
										backgroundColor: faultTypeConfig[reporte.faultType].color,
										color: faultTypeConfig[reporte.faultType].textColor,
									}"
								>
									<Icon
										:icon="faultTypeConfig[reporte.faultType].icon"
										class="shrink-0 text-sm"
									/>
									{{ FAULT_TYPE_LABELS[reporte.faultType] }}
								</span>
								<span v-else>—</span>
							</td>
							<td class="font-bold">{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="statusConfig[reporte.status]?.class"
								>
									{{ statusConfig[reporte.status]?.label || reporte.status }}
								</span>
							</td>
							<td>
								<span
									class="inline-block rounded-lg border-2 border-foreground px-2.5 py-0.5 text-xs font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
									:class="{
										'bg-brutalist-green text-zinc-900':
											reporte.impact === ImpactLevel.LOW,
										'bg-brutalist-yellow text-zinc-900':
											reporte.impact === ImpactLevel.MEDIUM,
										'bg-danger text-white': reporte.impact === ImpactLevel.HIGH,
									}"
								>
									{{ IMPACT_LABELS[reporte.impact] || reporte.impact }}
								</span>
							</td>
							<td>{{ formatDateShort(reporte.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square"
									title="Ver información del reporte"
									@click="navigateTo(`/technician/reports/${reporte.id}`)"
								>
									<Icon icon="ion:eye" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="7">Total</td>
							<td>{{ meta?.total }}</td>
						</tr>
					</tfoot>
				</table>

				<!-- services table -->
				<table v-else class="reports__table table">
					<thead>
						<tr>
							<th>Yo necesito</th>
							<th>
								<TableColumnFilter
									label="Sede"
									v-model="sedeFilter"
									:options="CAMPUS_LABELS"
								/>
							</th>
							<th>¿Dónde?</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="statusFilter"
									:options="statusConfig"
								>
									<template #option="{ option }">
										<span
											class="report-status-badge font-normal"
											:class="option.class"
										>
											{{ option.label }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="serviceTypeFilter"
									:options="serviceTypeConfig"
								>
									<template #option="{ option }">
										<span
											class="tag text-[10px]"
											:style="{
												backgroundColor: option.color,
												color: option.textColor,
											}"
										>
											<Icon :icon="option.icon" class="shrink-0 text-xs" />
											{{ option.label }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>
								<TableColumnDateFilter
									label="Fecha"
									v-model:startDate="startDateFilter"
									v-model:endDate="endDateFilter"
								/>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && reports.length === 0">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								Cargando servicios...
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="7" class="py-8 text-center text-danger">
								No se pudo cargar la lista de servicios.
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="7">
								<div class="reports__empty-state">
									<p class="text-body-semibold">
										No tienes solicitudes de servicio asignadas por el momento.
									</p>
									<p class="text-label text-muted-foreground">
										¡Buen trabajo! Estás al día con tus tareas.
									</p>
								</div>
							</td>
						</tr>
						<tr
							v-for="reporte in reports"
							:key="reporte.id"
							class="cursor-pointer"
							@click="navigateTo(`/technician/reports/${reporte.id}`)"
						>
							<td>{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="statusConfig[reporte.status]?.class"
								>
									{{ statusConfig[reporte.status]?.label || reporte.status }}
								</span>
							</td>
							<td>
								<span
									v-if="
										reporte.serviceType &&
										serviceTypeConfig[reporte.serviceType]
									"
									class="tag"
									:style="{
										backgroundColor:
											serviceTypeConfig[reporte.serviceType].color,
										color: serviceTypeConfig[reporte.serviceType].textColor,
									}"
								>
									<Icon
										:icon="serviceTypeConfig[reporte.serviceType].icon"
										class="shrink-0 text-sm"
									/>
									{{ SERVICE_TYPE_LABELS[reporte.serviceType] }}
								</span>
								<span v-else>—</span>
							</td>
							<td>{{ formatDateShort(reporte.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square"
									title="Ver información del reporte"
									@click="navigateTo(`/technician/reports/${reporte.id}`)"
								>
									<Icon icon="ion:eye" />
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
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	/* --- Page Block --- */
	.page {
		@apply flex flex-col gap-8;
	}
	.page__header {
		@apply flex flex-col gap-1;
	}
	.page__title {
		@apply text-center text-4xl sm:text-6xl;
	}
	.page__subtitle {
		@apply text-center text-muted-foreground;
	}

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4 px-2;
	}
	.stats__grid {
		@apply grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4;
	}

	/* --- Reports Block --- */
	.reports {
		@apply flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950;
	}
	.reports__empty-state {
		@apply flex flex-col items-center gap-2 py-14 text-center;
	}
</style>
