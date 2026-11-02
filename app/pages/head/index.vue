<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { formatDateShort } from '~/lib/utils';
	import { useAuthStore } from '~/stores/auth';
	import type { ApiReportsResponse } from '~/types/api';
	import {
		Campus,
		FaultType,
		ImpactLevel,
		Priority,
		ReportStatus,
		ReportType,
		ServiceType,
	} from '~/types/domain.types';
	import type { ApiHeadReportStats } from '~/types/reports.types';
	import {
		CAMPUS_LABELS,
		FAULT_TYPE_CONFIG,
		FAULT_TYPE_LABELS,
		IMPACT_CONFIG,
		IMPACT_LABELS,
		PRIORITY_LABELS,
		SERVICE_TYPE_CONFIG,
		SERVICE_TYPE_LABELS,
		STATUS_CONFIG,
	} from '~/utils/labels';

	definePageMeta({ layout: 'head' });
	useHead({ title: 'Panel de Aprobación' });

	const authStore = useAuthStore();
	const { $api } = useNuxtApp();
	const route = useRoute();
	const router = useRouter();

	// ponytail: fetch head stats directly from the api
	const { data: stats, pending: statsPending } = await useAsyncData<ApiHeadReportStats>(
		'head-faults-stats',
		() => $api('/reports/faults/stats'),
	);

	const activeTab = ref<ReportType>(
		route.query.type === ReportType.SERVICE_REQUEST
			? ReportType.SERVICE_REQUEST
			: ReportType.FAULT,
	);
	const page = ref(Number(route.query.page) || 1);
	const searchInput = ref((route.query.search as string) || '');
	const search = ref(searchInput.value);
	const statusFilter = ref((route.query.status as string) || 'all');
	const faultTypeFilter = ref((route.query.faultType as string) || 'all');
	const serviceTypeFilter = ref((route.query.serviceType as string) || 'all');
	const sedeFilter = ref((route.query.sede as string) || 'all');
	const priorityFilter = ref((route.query.priority as string) || 'all');
	const impactFilter = ref((route.query.impact as string) || 'all');
	const startDateFilter = ref((route.query.startDate as string) || '');
	const endDateFilter = ref((route.query.endDate as string) || '');

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch(
		[
			activeTab,
			statusFilter,
			faultTypeFilter,
			serviceTypeFilter,
			sedeFilter,
			priorityFilter,
			impactFilter,
			startDateFilter,
			endDateFilter,
		],
		() => {
			page.value = 1;
		},
	);

	watch(
		[
			activeTab,
			page,
			search,
			statusFilter,
			faultTypeFilter,
			serviceTypeFilter,
			sedeFilter,
			priorityFilter,
			impactFilter,
			startDateFilter,
			endDateFilter,
		],
		() => {
			const query: Record<string, string | number | undefined> = {};
			if (activeTab.value !== ReportType.FAULT) query.type = activeTab.value;
			if (page.value > 1) query.page = page.value;
			if (search.value) query.search = search.value;
			if (statusFilter.value !== 'all') query.status = statusFilter.value;
			if (faultTypeFilter.value !== 'all') query.faultType = faultTypeFilter.value;
			if (serviceTypeFilter.value !== 'all') query.serviceType = serviceTypeFilter.value;
			if (sedeFilter.value !== 'all') query.sede = sedeFilter.value;
			if (priorityFilter.value !== 'all') query.priority = priorityFilter.value;
			if (impactFilter.value !== 'all') query.impact = impactFilter.value;
			if (startDateFilter.value) query.startDate = startDateFilter.value;
			if (endDateFilter.value) query.endDate = endDateFilter.value;

			const current = route.query;
			const isSame =
				(query.type ?? ReportType.FAULT) === (current.type ?? ReportType.FAULT) &&
				(query.page?.toString() ?? '1') === (current.page?.toString() ?? '1') &&
				(query.search ?? '') === (current.search ?? '') &&
				(query.status ?? 'all') === (current.status ?? 'all') &&
				(query.faultType ?? 'all') === (current.faultType ?? 'all') &&
				(query.serviceType ?? 'all') === (current.serviceType ?? 'all') &&
				(query.sede ?? 'all') === (current.sede ?? 'all') &&
				(query.priority ?? 'all') === (current.priority ?? 'all') &&
				(query.impact ?? 'all') === (current.impact ?? 'all') &&
				(query.startDate ?? '') === (current.startDate ?? '') &&
				(query.endDate ?? '') === (current.endDate ?? '');

			if (!isSame) {
				router.replace({ query });
			}
		},
	);

	watch(
		() => route.query,
		(newQuery) => {
			const qType =
				newQuery.type === ReportType.SERVICE_REQUEST
					? ReportType.SERVICE_REQUEST
					: ReportType.FAULT;
			if (activeTab.value !== qType) activeTab.value = qType;

			const qPage = Number(newQuery.page) || 1;
			if (page.value !== qPage) page.value = qPage;

			const qSearch = (newQuery.search as string) || '';
			if (search.value !== qSearch) {
				search.value = qSearch;
				searchInput.value = qSearch;
			}

			const qStatus = (newQuery.status as string) || 'all';
			if (statusFilter.value !== qStatus) statusFilter.value = qStatus;

			const qFaultType = (newQuery.faultType as string) || 'all';
			if (faultTypeFilter.value !== qFaultType) faultTypeFilter.value = qFaultType;

			const qServiceType = (newQuery.serviceType as string) || 'all';
			if (serviceTypeFilter.value !== qServiceType) serviceTypeFilter.value = qServiceType;

			const qSede = (newQuery.sede as string) || 'all';
			if (sedeFilter.value !== qSede) sedeFilter.value = qSede;

			const qPriority = (newQuery.priority as string) || 'all';
			if (priorityFilter.value !== qPriority) priorityFilter.value = qPriority;

			const qImpact = (newQuery.impact as string) || 'all';
			if (impactFilter.value !== qImpact) impactFilter.value = qImpact;

			const qStart = (newQuery.startDate as string) || '';
			if (startDateFilter.value !== qStart) startDateFilter.value = qStart;

			const qEnd = (newQuery.endDate as string) || '';
			if (endDateFilter.value !== qEnd) endDateFilter.value = qEnd;
		},
	);

	const hasActiveFilters = computed(() => {
		return (
			searchInput.value.trim() !== '' ||
			statusFilter.value !== 'all' ||
			(activeTab.value === ReportType.FAULT && faultTypeFilter.value !== 'all') ||
			(activeTab.value === ReportType.SERVICE_REQUEST && serviceTypeFilter.value !== 'all') ||
			sedeFilter.value !== 'all' ||
			priorityFilter.value !== 'all' ||
			impactFilter.value !== 'all' ||
			startDateFilter.value !== '' ||
			endDateFilter.value !== ''
		);
	});

	function clearAllFilters() {
		page.value = 1;
		searchInput.value = '';
		search.value = '';
		statusFilter.value = 'all';
		faultTypeFilter.value = 'all';
		serviceTypeFilter.value = 'all';
		sedeFilter.value = 'all';
		priorityFilter.value = 'all';
		impactFilter.value = 'all';
		startDateFilter.value = '';
		endDateFilter.value = '';
	}

	const {
		data: reportsResponse,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiReportsResponse>(
		'head-reports',
		() =>
			$api('/reports/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					type: activeTab.value,
					status: statusFilter.value === 'all' ? undefined : statusFilter.value,
					faultType:
						activeTab.value === ReportType.FAULT && faultTypeFilter.value !== 'all'
							? faultTypeFilter.value
							: undefined,
					serviceType:
						activeTab.value === ReportType.SERVICE_REQUEST &&
						serviceTypeFilter.value !== 'all'
							? serviceTypeFilter.value
							: undefined,
					sede: sedeFilter.value === 'all' ? undefined : sedeFilter.value,
					priority: priorityFilter.value === 'all' ? undefined : priorityFilter.value,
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
				priorityFilter,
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

	// Dynamic stats (from api)
</script>

<template>
	<div class="page">
		<header class="page__header">
			<UserAvatar :avatar="authStore.user?.avatar" size="lg" class="mx-auto" />
			<h1 class="page__title">Hola, {{ authStore.user?.name.split(' ')[0] || 'Usuario' }}</h1>
			<p class="page__subtitle text-label-bold">Aquí está tu resumen.</p>
		</header>

		<!-- stats -->
		<section class="stats__grid">
			<StatCard
				label="Totales"
				:value="stats?.total ?? 0"
				:pending="statsPending"
				icon="ion:bar-chart"
				icon-class="bg-primary"
			/>
			<StatCard
				label="En atención"
				:value="stats?.inProgress ?? 0"
				:pending="statsPending"
				icon="ion:play-circle"
				icon-class="bg-brutalist-purple"
			/>
			<StatCard
				label="Pendientes"
				:value="stats?.pending ?? 0"
				:pending="statsPending"
				icon="ion:hourglass"
				icon-class="bg-brutalist-orange"
			/>
			<StatCard
				label="Resueltos"
				:value="stats?.resolved ?? 0"
				:pending="statsPending"
				icon="ion:checkmark-done"
				icon-class="bg-brutalist-green"
			/>
		</section>

		<!-- switcher -->
		<div class="mx-auto flex w-fit gap-2 rounded-4xl bg-surface-container p-4 shadow-md">
			<button
				type="button"
				class="pill border-outline px-4 py-1.5 font-bold uppercase"
				:class="
					activeTab === ReportType.FAULT
						? 'bg-primary text-white'
						: 'text-on-surface-variant hover:text-on-surface'
				"
				@click="activeTab = ReportType.FAULT"
			>
				Fallas
			</button>
			<button
				type="button"
				class="pill border-outline px-4 py-1.5 font-bold uppercase"
				:class="
					activeTab === ReportType.SERVICE_REQUEST
						? 'bg-primary text-white'
						: 'text-on-surface-variant hover:text-on-surface'
				"
				@click="activeTab = ReportType.SERVICE_REQUEST"
			>
				Servicios
			</button>
		</div>

		<!-- reports -->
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
							placeholder="Buscar por asunto..."
						/>
					</div>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Category Filter -->
				<template v-if="activeTab === ReportType.FAULT && faultTypeFilter !== 'all'">
					<span>fallas de la categoría</span>
					<span
						v-if="faultTypeConfig[faultTypeFilter as FaultType]"
						class="tag"
						:style="{
							backgroundColor: faultTypeConfig[faultTypeFilter as FaultType].color,
							color: faultTypeConfig[faultTypeFilter as FaultType].textColor,
						}"
					>
						<Icon
							:icon="faultTypeConfig[faultTypeFilter as FaultType].icon"
							class="shrink-0 text-sm"
						/>
						{{ FAULT_TYPE_LABELS[faultTypeFilter as FaultType] }}
						<button @click="faultTypeFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<template
					v-if="activeTab === ReportType.SERVICE_REQUEST && serviceTypeFilter !== 'all'"
				>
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
						:class="statusConfig[statusFilter as ReportStatus]?.class"
					>
						{{ statusConfig[statusFilter as ReportStatus]?.label || statusFilter }}
						<button @click="statusFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Priority description -->
				<template v-if="activeTab === ReportType.FAULT && priorityFilter !== 'all'">
					<span>y prioridad</span>
					<span class="tag">
						{{ PRIORITY_LABELS[priorityFilter as Priority] || priorityFilter }}
						<button @click="priorityFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Impact description -->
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
						<button @click="impactFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Date Filter -->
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

			<!-- Mobile Fault Reports Cards View -->
			<div
				v-if="activeTab === ReportType.FAULT"
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': pending }"
			>
				<div
					v-if="pending && reports.length === 0"
					class="flex items-center justify-center gap-2 py-12 text-center text-on-surface-variant"
				>
					<Icon icon="line-md:loading-loop" class="text-2xl" />
					<span class="font-display font-medium">Cargando fallas...</span>
				</div>
				<ErrorState
					v-else-if="error"
					message="Ocurrió un problema de conexión con el servidor."
					@retry="refresh"
				/>
				<EmptyState
					v-else-if="reports.length === 0 && !pending"
					:title="
						hasActiveFilters
							? 'Sin resultados para estos filtros'
							: 'Sin fallas reportadas por ahora'
					"
					:description="
						hasActiveFilters
							? 'Prueba modificando o eliminando los filtros seleccionados.'
							: 'No hay reportes de fallas pendientes en tu departamento.'
					"
					:action-label="hasActiveFilters ? 'Limpiar filtros' : undefined"
					@action="clearAllFilters"
				/>
				<ReportCard v-for="reporte in reports" :key="reporte.id" :reporte="reporte" />
			</div>

			<!-- Mobile Service Requests Cards View -->
			<div
				v-else
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': pending }"
			>
				<div
					v-if="pending && reports.length === 0"
					class="flex items-center justify-center gap-2 py-12 text-center text-on-surface-variant"
				>
					<Icon icon="line-md:loading-loop" class="text-2xl" />
					<span class="font-display font-medium">Cargando solicitudes...</span>
				</div>
				<ErrorState
					v-else-if="error"
					message="Ocurrió un problema de conexión con el servidor."
					@retry="refresh"
				/>
				<EmptyState
					v-else-if="reports.length === 0 && !pending"
					:title="
						hasActiveFilters
							? 'Sin resultados para estos filtros'
							: 'Sin solicitudes de servicio por ahora'
					"
					:description="
						hasActiveFilters
							? 'Prueba modificando o eliminando los filtros seleccionados.'
							: 'No hay solicitudes de servicio pendientes en tu departamento.'
					"
					:action-label="hasActiveFilters ? 'Limpiar filtros' : undefined"
					@action="clearAllFilters"
				/>
				<ReportCard v-for="reporte in reports" :key="reporte.id" :reporte="reporte" />
			</div>

			<div class="reports__table-wrapper table-wrapper hidden sm:block">
				<!-- faults table -->
				<table v-if="activeTab === ReportType.FAULT" class="reports__table table">
					<thead>
						<tr>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="faultTypeFilter"
									:options="FAULT_TYPE_LABELS"
								>
									<template #option="{ option, optionKey }">
										<Chip
											v-if="faultTypeConfig[optionKey as FaultType]"
											:icon="faultTypeConfig[optionKey as FaultType].icon"
											:label="option"
											:bg-color="
												faultTypeConfig[optionKey as FaultType].color
											"
											:text-color="
												faultTypeConfig[optionKey as FaultType].textColor
											"
										/>
										<span v-else>{{ option }}</span>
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
							<th>Reportado por</th>
							<th>
								<TableColumnFilter
									label="Impacto"
									v-model="impactFilter"
									:options="IMPACT_LABELS"
								>
									<template #option="{ option, optionKey }">
										<Chip
											:label="option"
											:bg-color="
												optionKey === ImpactLevel.LOW
													? 'bg-brutalist-green'
													: optionKey === ImpactLevel.MEDIUM
														? 'bg-brutalist-yellow'
														: 'bg-danger'
											"
											:text-color="
												optionKey === ImpactLevel.HIGH
													? 'text-white'
													: 'text-zinc-900'
											"
										/>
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
							<td colspan="9" class="py-12 text-center text-on-surface-variant">
								<div class="flex items-center justify-center gap-2">
									<Icon icon="line-md:loading-loop" class="text-2xl" />
									<span class="font-display font-medium">Cargando fallas...</span>
								</div>
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="9">
								<ErrorState
									message="Ocurrió un problema de conexión con el servidor."
									@retry="refresh"
								/>
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="9">
								<EmptyState
									:title="
										hasActiveFilters
											? 'Sin resultados para estos filtros'
											: 'Sin fallas reportadas por ahora'
									"
									:description="
										hasActiveFilters
											? 'Prueba modificando o eliminando los filtros seleccionados.'
											: 'No hay reportes de fallas pendientes en tu departamento.'
									"
									:action-label="hasActiveFilters ? 'Limpiar filtros' : undefined"
									@action="clearAllFilters"
								/>
							</td>
						</tr>
						<tr
							v-for="report in reports"
							:key="report.id"
							class="cursor-pointer"
							@click="navigateTo(`/head/reports/${report.id}`)"
						>
							<td>
								<Chip
									v-if="
										report.faultType &&
										faultTypeConfig[report.faultType as FaultType]
									"
									:icon="faultTypeConfig[report.faultType as FaultType].icon"
									:label="FAULT_TYPE_LABELS[report.faultType as FaultType]"
									:bg-color="faultTypeConfig[report.faultType as FaultType].color"
									:text-color="
										faultTypeConfig[report.faultType as FaultType].textColor
									"
								/>
								<span v-else>—</span>
							</td>
							<td class="font-bold">{{ report.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[report.sede as Campus] || report.sede }}</td>
							<td>{{ report.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="statusConfig[report.status as ReportStatus]?.class"
								>
									{{
										statusConfig[report.status as ReportStatus]?.label ||
										report.status
									}}
								</span>
							</td>
							<td>
								<NuxtLink
									:to="`/head/users/${report.createdBy.id}`"
									class="underline"
									@click.stop
								>
									{{ report.createdBy.name }}
								</NuxtLink>
							</td>
							<td>
								<Chip
									v-if="IMPACT_CONFIG[report.impact as ImpactLevel]"
									:label="
										IMPACT_LABELS[report.impact as ImpactLevel] || report.impact
									"
									:bg-color="IMPACT_CONFIG[report.impact as ImpactLevel].bgColor"
									:text-color="
										IMPACT_CONFIG[report.impact as ImpactLevel].textColor
									"
								/>
							</td>
							<td>{{ formatDateShort(report.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square"
									title="Ver información del reporte"
									@click="navigateTo(`/head/reports/${report.id}`)"
								>
									<Icon icon="ion:eye" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="8">Total</td>
							<td>{{ meta?.total }}</td>
						</tr>
					</tfoot>
				</table>

				<!-- services table -->
				<table v-else class="reports__table table">
					<thead>
						<tr>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="serviceTypeFilter"
									:options="SERVICE_TYPE_LABELS"
								>
									<template #option="{ option, optionKey }">
										<Chip
											v-if="serviceTypeConfig[optionKey as ServiceType]"
											:icon="serviceTypeConfig[optionKey as ServiceType].icon"
											:label="option"
											:bg-color="
												serviceTypeConfig[optionKey as ServiceType].color
											"
											:text-color="
												serviceTypeConfig[optionKey as ServiceType]
													.textColor
											"
										/>
										<span v-else>{{ option }}</span>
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
							<td colspan="8" class="py-12 text-center text-on-surface-variant">
								<div class="flex items-center justify-center gap-2">
									<Icon icon="line-md:loading-loop" class="text-2xl" />
									<span class="font-display font-medium"
										>Cargando servicios...</span
									>
								</div>
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="8">
								<ErrorState
									message="Ocurrió un problema de conexión con el servidor."
									@retry="refresh"
								/>
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="8">
								<EmptyState
									:title="
										hasActiveFilters
											? 'Sin resultados para estos filtros'
											: 'Sin solicitudes de servicio por ahora'
									"
									:description="
										hasActiveFilters
											? 'Prueba modificando o eliminando los filtros seleccionados.'
											: 'No hay solicitudes de servicio pendientes en tu departamento.'
									"
									:action-label="hasActiveFilters ? 'Limpiar filtros' : undefined"
									@action="clearAllFilters"
								/>
							</td>
						</tr>
						<tr
							v-for="report in reports"
							:key="report.id"
							class="cursor-pointer"
							@click="navigateTo(`/head/reports/${report.id}`)"
						>
							<td>
								<Chip
									v-if="
										report.serviceType &&
										serviceTypeConfig[report.serviceType as ServiceType]
									"
									:icon="
										serviceTypeConfig[report.serviceType as ServiceType].icon
									"
									:label="SERVICE_TYPE_LABELS[report.serviceType as ServiceType]"
									:bg-color="
										serviceTypeConfig[report.serviceType as ServiceType].color
									"
									:text-color="
										serviceTypeConfig[report.serviceType as ServiceType]
											.textColor
									"
								/>
								<span v-else>—</span>
							</td>
							<td class="font-bold">{{ report.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[report.sede as Campus] || report.sede }}</td>
							<td>{{ report.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="statusConfig[report.status as ReportStatus]?.class"
								>
									{{
										statusConfig[report.status as ReportStatus]?.label ||
										report.status
									}}
								</span>
							</td>
							<td>
								<NuxtLink
									:to="`/head/users/${report.createdBy.id}`"
									class="underline"
									@click.stop
								>
									{{ report.createdBy.name }}
								</NuxtLink>
							</td>
							<td>{{ formatDateShort(report.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square"
									title="Ver información del reporte"
									@click="navigateTo(`/head/reports/${report.id}`)"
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
		@apply text-center text-4xl sm:text-7xl sm:font-black;
	}
	.page__subtitle {
		@apply text-center text-on-surface-variant;
	}

	/* --- Stats Block --- */
	.stats__grid {
		@apply grid grid-cols-2 gap-4 px-2 md:grid-cols-3 lg:grid-cols-4;
	}
</style>
