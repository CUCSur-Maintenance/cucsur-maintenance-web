<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { formatDateShort } from '~/lib/utils';
	import type { ApiReport, ApiReportsResponse } from '~/types/api';
	import { Campus, ReportStatus, ReportType, ServiceType } from '~/types/domain.types';
	import {
		CAMPUS_LABELS,
		SERVICE_TYPE_CONFIG,
		SERVICE_TYPE_LABELS,
		STATUS_CONFIG,
	} from '~/utils/labels';

	definePageMeta({
		layout: 'manager',
	});
	useHead({ title: 'Historial de Servicios' });

	const { $api } = useNuxtApp();

	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const statusFilter = ref('all');
	const serviceTypeFilter = ref('all');
	const sedeFilter = ref('all');
	const startDateFilter = ref('');
	const endDateFilter = ref('');

	// Restricted status config for History page filter dropdown
	const statusConfig = {
		[ReportStatus.CLOSED]: STATUS_CONFIG[ReportStatus.CLOSED],
		[ReportStatus.CANCELLED]: STATUS_CONFIG[ReportStatus.CANCELLED],
		[ReportStatus.REJECTED]: STATUS_CONFIG[ReportStatus.REJECTED],
	};

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([statusFilter, serviceTypeFilter, sedeFilter, startDateFilter, endDateFilter], () => {
		page.value = 1;
	});

	const {
		data: reportsResponse,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiReportsResponse>(
		'manager-services-history',
		() =>
			$api('/reports/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					type: ReportType.SERVICE_REQUEST,
					// ponytail: queries all historical statuses by default, or specific selected historical status
					status:
						statusFilter.value === 'all'
							? 'CLOSED,CANCELLED,REJECTED'
							: statusFilter.value,
					serviceType:
						serviceTypeFilter.value === 'all' ? undefined : serviceTypeFilter.value,
					sede: sedeFilter.value === 'all' ? undefined : sedeFilter.value,
					startDate: startDateFilter.value || undefined,
					endDate: endDateFilter.value || undefined,
				},
			}),
		{
			watch: [
				page,
				search,
				statusFilter,
				serviceTypeFilter,
				sedeFilter,
				startDateFilter,
				endDateFilter,
			],
		},
	);

	const reports = computed(() => reportsResponse.value?.data ?? []);
	const meta = computed(() => reportsResponse.value?.meta);
	const serviceTypeConfig = SERVICE_TYPE_CONFIG;

	const hasActiveFilters = computed(() => {
		return (
			statusFilter.value !== 'all' ||
			serviceTypeFilter.value !== 'all' ||
			sedeFilter.value !== 'all' ||
			startDateFilter.value !== '' ||
			endDateFilter.value !== ''
		);
	});

	function clearAllFilters() {
		statusFilter.value = 'all';
		serviceTypeFilter.value = 'all';
		sedeFilter.value = 'all';
		startDateFilter.value = '';
		endDateFilter.value = '';
	}

	const confirmingId = ref<string | null>(null);
	const deletingReport = ref<ApiReport | null>(null);
	const toastVisible = ref(false);

	const isExportModalOpen = ref(false);

	const visibleReports = computed(() =>
		reports.value.filter((reporte) => reporte.id !== deletingReport.value?.id),
	);

	function handleDeleteClick(reporte: ApiReport) {
		if (deletingReport.value) return;
		if (confirmingId.value === reporte.id) {
			confirmingId.value = null;
			deletingReport.value = reporte;
			toastVisible.value = true;
		} else {
			confirmingId.value = reporte.id;
		}
	}

	function undoDelete() {
		deletingReport.value = null;
		confirmingId.value = null;
	}

	async function executeDelete() {
		const reporte = deletingReport.value;
		if (!reporte) return;
		try {
			await $api(`/reports/${reporte.id}/remove`, { method: 'DELETE' });
		} catch (e) {
			console.error(e);
		} finally {
			deletingReport.value = null;
			confirmingId.value = null;
			await refresh();
		}
	}
</script>

<template>
	<div class="space-y-4">
		<header>
			<!-- Navigation -->
			<div class="flex items-center gap-2 px-1">
				<NuxtLink
					to="/manager/reports/services"
					class="text-sm font-medium text-on-surface-variant underline hover:text-on-surface"
				>
					Solicitudes de Servicio
				</NuxtLink>
				<span class="text-sm text-on-surface-variant">/</span>
				<span class="text-sm font-medium text-on-surface-variant">Historial</span>
			</div>
			<h1>Historial de Solicitudes de Servicio</h1>
			<p class="text-label font-bold text-on-surface-variant">
				Historial completo de fallas cerradas, rechazadas o canceladas.
			</p>
		</header>

		<!-- filters & table -->
		<section class="reports">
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
						placeholder="Buscar..."
					/>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveFilters"
				class="flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Category description -->
				<span v-if="serviceTypeFilter === 'all'">todas las solicitudes de servicio</span>
				<template v-else>
					<span>solicitudes de la categoría</span>
					<span
						v-if="serviceTypeConfig[serviceTypeFilter as ServiceType]"
						class="tag"
						:style="{
							backgroundColor:
								serviceTypeConfig[serviceTypeFilter as ServiceType].color,
							color: serviceTypeConfig[serviceTypeFilter as ServiceType].textColor,
						}"
					>
						<Icon
							:icon="serviceTypeConfig[serviceTypeFilter as ServiceType].icon"
							class="shrink-0 text-sm"
						/>
						{{ SERVICE_TYPE_LABELS[serviceTypeFilter as ServiceType] }}
						<button @click="serviceTypeFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Sede description -->
				<template v-if="sedeFilter !== 'all'">
					<span>en la sede</span>
					<span class="tag">
						{{ CAMPUS_LABELS[sedeFilter as Campus] || sedeFilter }}
						<button @click="sedeFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Status description -->
				<template v-if="statusFilter !== 'all'">
					<span>con estado</span>
					<span
						class="report-status-badge text-sm font-semibold"
						:class="STATUS_CONFIG[statusFilter as ReportStatus]?.class"
					>
						{{ STATUS_CONFIG[statusFilter as ReportStatus]?.label || statusFilter }}
						<button @click="statusFilter = 'all'" class="ml-1 flex items-center">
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
			<button v-if="hasActiveFilters" @click="clearAllFilters" class="btn px-3 py-1 text-sm">
				<Icon icon="ion:trash-outline" />
				Limpiar
			</button>

			<!-- Mobile Service Requests Cards View -->
			<div
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': pending }"
			>
				<div
					v-if="pending && reports.length === 0"
					class="box p-8 text-center text-on-surface-variant"
				>
					Cargando solicitudes...
				</div>
				<div
					v-else-if="error"
					class="box p-8 text-center font-bold text-on-surface-variant"
				>
					¡Algo salió mal!
				</div>
				<div v-else-if="reports.length === 0 && !pending" class="box p-8">
					<div class="reports__empty-state">
						<p class="text-body-semibold">Sin solicitudes de servicio por ahora.</p>
						<p class="text-label text-on-surface-variant">
							Crea tu primer reporte de servicio usando el botón de arriba.
						</p>
					</div>
				</div>
				<ReportCard
					v-for="reporte in visibleReports"
					:key="reporte.id"
					:reporte="reporte"
				/>
			</div>

			<div class="reports__table-wrapper table-wrapper hidden sm:block">
				<table class="reports__table table">
					<thead>
						<tr>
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
												borderColor: '#000000',
											}"
										>
											<Icon :icon="option.icon" class="shrink-0 text-xs" />
											{{ option.label }}
										</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>Se solicita</th>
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
							<th>Reportado por</th>
							<th>Desde</th>
							<th>Asignado a</th>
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
							<td colspan="10" class="py-8 text-center text-on-surface-variant">
								Cargando historial...
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="10" class="py-8 text-center font-bold text-danger">
								No se pudo cargar la lista de servicios en el historial.
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="10">
								<div class="reports__empty-state">
									<div class="empty-state-icon">
										<Icon icon="ion:archive-outline" />
									</div>
									<p class="text-h3 mt-4">Sin registros archivados</p>
									<p class="text-sm text-on-surface-variant">
										Las solicitudes resueltas, canceladas o rechazadas
										aparecerán en esta sección.
									</p>
								</div>
							</td>
						</tr>
						<tr
							v-for="reporte in visibleReports"
							:key="reporte.id"
							class="cursor-pointer"
							@click="navigateTo(`/manager/reports/${reporte.id}`)"
						>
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
							<td class="font-bold">{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="STATUS_CONFIG[reporte.status]?.class"
								>
									{{ STATUS_CONFIG[reporte.status]?.label || reporte.status }}
								</span>
							</td>
							<td>
								<NuxtLink
									v-if="reporte.createdBy?.id"
									:to="`/manager/users/${reporte.createdBy?.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.createdBy?.name }}
								</NuxtLink>
								<span v-else>—</span>
							</td>
							<td>
								<NuxtLink
									v-if="reporte.department?.id"
									:to="`/manager/departments/${reporte.department?.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.department?.name }}
								</NuxtLink>
								<span v-else class="text-on-surface-variant italic">Sin área</span>
							</td>
							<td>
								<NuxtLink
									v-if="reporte.assignedTo?.id"
									:to="`/manager/users/${reporte.assignedTo?.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.assignedTo?.name }}
								</NuxtLink>
								<span v-else class="text-on-surface-variant italic"
									>Sin asignar</span
								>
							</td>
							<td>{{ formatDateShort(reporte.createdAt) }}</td>
							<td @click.stop class="space-y-2 space-x-2">
								<button
									class="btn btn--square"
									title="Ver información del reporte"
									@click="navigateTo(`/manager/reports/${reporte.id}`)"
								>
									<Icon icon="ion:eye" />
								</button>
								<button
									class="btn btn--square"
									:class="
										confirmingId === reporte.id
											? 'bg-brutalist-green text-zinc-900'
											: 'btn--danger'
									"
									:title="
										confirmingId === reporte.id
											? 'Confirmar eliminación'
											: 'Eliminar Reporte'
									"
									@click="handleDeleteClick(reporte)"
								>
									<Icon
										:icon="
											confirmingId === reporte.id
												? 'ion:checkmark'
												: 'ion:trash'
										"
									/>
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="9">Total</td>
							<td>{{ meta?.total ?? 0 }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-3">
				<button
					class="btn btn--square bg-brutalist-green uppercase"
					type="button"
					@click="isExportModalOpen = true"
				>
					<Icon icon="ant-design:file-excel-filled" width="20" />
					<span class="sr-only">Exportar Excel</span>
				</button>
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

	<!-- Undo Toast -->
	<Toast
		v-model="toastVisible"
		message="Solicitud eliminada"
		action-label="Deshacer"
		@action="undoDelete"
		@close="executeDelete"
	/>

	<ReportExportModal
		v-model="isExportModalOpen"
		title="Exportar Historial de Solicitudes"
		:type="ReportType.SERVICE_REQUEST"
		:search="search"
		:status="statusFilter === 'all' ? 'CLOSED,CANCELLED,REJECTED' : statusFilter"
		:service-type="serviceTypeFilter === 'all' ? '' : serviceTypeFilter"
		:sede="sedeFilter === 'all' ? '' : sedeFilter"
		:start-date="startDateFilter"
		:end-date="endDateFilter"
	/>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	/* --- Reports Block --- */
	.reports {
		@apply flex flex-col gap-4 rounded-3xl bg-surface-container p-4 shadow-sm;
	}

	.reports__empty-state {
		@apply flex flex-col items-center justify-center py-16 text-center;
	}

	.empty-state-icon {
		@apply flex size-20 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-zinc-100 text-4xl text-zinc-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100 dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)];
	}
</style>
