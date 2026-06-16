<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { useAuthStore } from '~/stores/auth';
	import {
		Role,
		ReportStatus,
		Priority,
		ImpactLevel,
		Campus,
		FaultType,
		ServiceType,
		ReportType,
	} from '~/types/prisma-enums';
	import {
		STATUS_LABELS,
		CAMPUS_LABELS,
		IMPACT_LABELS,
		FAULT_TYPE_LABELS,
		SERVICE_TYPE_LABELS,
	} from '~/utils/labels';
	import type { ApiResponse } from '~/types/api';

	definePageMeta({ layout: 'member', middleware: 'auth' });
	useHead({ title: 'Inicio' });

	const authStore = useAuthStore();
	const { $api } = useNuxtApp();

	type ApiUserSummary = {
		id: string;
		name: string;
		email: string;
		role: Role;
	};

	type ApiDepartmentSummary = {
		id: string;
		name: string;
	};

	type ApiReport = {
		id: string;
		type: ReportType;
		subcategory: string;
		sede: Campus;
		location: string;
		description: string;
		evidenceUrls: string[];
		status: ReportStatus;
		priority: Priority;
		impact: ImpactLevel;
		faultType: FaultType | null;
		serviceType: ServiceType | null;
		createdAt: string;
		updatedAt: string;
		slaDeadline: string | null;
		createdById: string;
		departmentId: string | null;
		assignedToId: string | null;
		createdBy: ApiUserSummary;
		department: ApiDepartmentSummary | null;
		assignedTo: ApiUserSummary | null;
	};

	type ApiReportsResponse = ApiResponse<ApiReport>;

	const activeTab = ref<ReportType>(ReportType.FAULT);
	const page = ref(1);
	const searchInput = ref('');
	const search = ref('');
	const statusFilter = ref('all');

	let searchTimeout: any;
	watch(searchInput, (newVal) => {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			search.value = newVal;
			page.value = 1;
		}, 500);
	});

	watch([activeTab, statusFilter], () => {
		page.value = 1;
	});

	const {
		data: reportsResponse,
		pending,
		error,
	} = await useAsyncData<ApiReportsResponse>(
		'member-reports',
		() =>
			$api('/reports/list', {
				query: {
					page: page.value,
					search: search.value || undefined,
					type: activeTab.value,
					status: statusFilter.value === 'all' ? undefined : statusFilter.value,
				},
			}),
		{ watch: [page, search, activeTab, statusFilter] },
	);

	const reports = computed(() => reportsResponse.value?.data ?? []);
	const meta = computed(() => reportsResponse.value?.meta);

	const statusConfig: Record<ReportStatus, { label: string; class: string }> = {
		[ReportStatus.PENDING_APPROVAL]: {
			label: STATUS_LABELS[ReportStatus.PENDING_APPROVAL],
			class: 'badge--pending-approval',
		},
		[ReportStatus.APPROVED]: {
			label: STATUS_LABELS[ReportStatus.APPROVED],
			class: 'badge--approved',
		},
		[ReportStatus.REJECTED]: {
			label: STATUS_LABELS[ReportStatus.REJECTED],
			class: 'badge--rejected',
		},
		[ReportStatus.ASSIGNED]: {
			label: STATUS_LABELS[ReportStatus.ASSIGNED],
			class: 'badge--assigned',
		},
		[ReportStatus.IN_PROGRESS]: {
			label: STATUS_LABELS[ReportStatus.IN_PROGRESS],
			class: 'badge--in-progress',
		},
		[ReportStatus.RESOLVED]: {
			label: STATUS_LABELS[ReportStatus.RESOLVED],
			class: 'badge--resolved',
		},
		[ReportStatus.CLOSED]: {
			label: STATUS_LABELS[ReportStatus.CLOSED],
			class: 'badge--closed',
		},
		[ReportStatus.CANCELLED]: {
			label: STATUS_LABELS[ReportStatus.CANCELLED],
			class: 'badge--cancelled',
		},
	};

	const faultTypeConfig: Record<
		FaultType,
		{ label: string; icon: string; color: string; textColor: string }
	> = {
		[FaultType.ELECTRICAL]: {
			label: 'Eléctrica',
			icon: 'ion:flash-outline',
			color: 'var(--color-brutalist-yellow)',
			textColor: '#18181b',
		},
		[FaultType.PLUMBING]: {
			label: 'Plomería',
			icon: 'ion:water-outline',
			color: 'var(--color-brutalist-cyan)',
			textColor: '#18181b',
		},
		[FaultType.AC]: {
			label: 'Climatización',
			icon: 'ion:snow-outline',
			color: 'var(--color-brutalist-purple)',
			textColor: '#ffffff',
		},
		[FaultType.COMPUTER]: {
			label: 'Cómputo',
			icon: 'ion:desktop-outline',
			color: 'var(--color-brutalist-green)',
			textColor: '#18181b',
		},
		[FaultType.FURNITURE]: {
			label: 'Mobiliario',
			icon: 'ion:cube-outline',
			color: 'var(--color-brutalist-orange)',
			textColor: '#18181b',
		},
	};

	const serviceTypeConfig: Record<
		ServiceType,
		{ label: string; icon: string; color: string; textColor: string }
	> = {
		[ServiceType.WATER]: {
			label: 'Agua',
			icon: 'ion:water-outline',
			color: 'var(--color-brutalist-cyan)',
			textColor: '#18181b',
		},
		[ServiceType.CLEANING]: {
			label: 'Limpieza',
			icon: 'ion:trash-outline',
			color: 'var(--color-brutalist-green)',
			textColor: '#18181b',
		},
		[ServiceType.SUPPLIES]: {
			label: 'Materiales',
			icon: 'ion:cube-outline',
			color: 'var(--color-brutalist-orange)',
			textColor: '#18181b',
		},
		[ServiceType.FURNITURE_LOAN]: {
			label: 'Mobiliario',
			icon: 'ion:bed-outline',
			color: 'var(--color-brutalist-purple)',
			textColor: '#ffffff',
		},
	};
</script>

<template>
	<div class="page">
		<!-- Encabezado -->
		<header class="page__header">
			<h1 class="page__title">Hola, {{ authStore.user?.name.split(' ')[0] || 'Usuario' }}</h1>
			<p class="page__subtitle text-label text-center text-muted-foreground">
				Aquí está tu resumen
			</p>
		</header>

		<!-- Estadísticas -->
		<section class="stats">
			<h2 class="stats__title">Estadísticas</h2>
			<div class="stats__grid">
				<button class="stats__card">
					<div class="stats__header">
						<span class="stats__label">Total</span>
						<div class="stats__icon stats__icon--primary">
							<Icon icon="ion:bar-chart" />
						</div>
					</div>
					<span class="stats__value">0</span>
				</button>
				<button class="stats__card">
					<div class="stats__header">
						<span class="stats__label">En atención</span>
						<div class="stats__icon stats__icon--purple">
							<Icon icon="ion:time-outline" />
						</div>
					</div>
					<span class="stats__value">0</span>
				</button>
				<button class="stats__card">
					<div class="stats__header">
						<span class="stats__label">Pendientes</span>
						<div class="stats__icon stats__icon--secondary">
							<Icon icon="ion:hourglass-outline" />
						</div>
					</div>
					<span class="stats__value">0</span>
				</button>
				<button class="stats__card">
					<div class="stats__header">
						<span class="stats__label">Resueltos</span>
						<div class="stats__icon stats__icon--green">
							<Icon icon="ion:checkmark-done" />
						</div>
					</div>
					<span class="stats__value">0</span>
				</button>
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

		<!-- Tabla de reportes -->
		<section class="reports">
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
							placeholder="Buscar por subcategoría o descripción..."
						/>
					</div>
				</div>
				<div class="flex w-full flex-wrap gap-2 sm:w-auto">
					<select v-model="statusFilter" class="select h-fit w-full flex-1 sm:w-auto">
						<option value="all">Estado</option>
						<option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">
							{{ label }}
						</option>
					</select>
				</div>
			</div>

			<div class="reports__table-wrapper table-wrapper">
				<!-- Faults Table -->
				<table v-if="activeTab === ReportType.FAULT" class="reports__table table">
					<thead>
						<tr>
							<th>¿Qué salió mal?</th>
							<th>Sede</th>
							<th>¿Dónde?</th>
							<th>Estado</th>
							<th>Considero que...</th>
							<th>Categoría</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && reports.length === 0">
							<td colspan="7" class="py-8 text-center text-muted-foreground">
								Cargando fallas...
							</td>
						</tr>
						<tr v-else-if="error">
							<td
								colspan="7"
								class="py-8 text-center font-bold text-muted-foreground"
							>
								¡Algo salió mal!
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="7">
								<div class="reports__empty-state">
									<p class="text-body-semibold">
										Sin fallas reportadas por ahora.
									</p>
									<p class="text-label text-muted-foreground">
										Crea tu primer reporte de falla usando el botón de arriba.
									</p>
								</div>
							</td>
						</tr>
						<tr v-for="reporte in reports" :key="reporte.id">
							<td>{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span class="badge" :class="statusConfig[reporte.status]?.class">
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
							<td>
								<span
									v-if="reporte.faultType && faultTypeConfig[reporte.faultType]"
									class="inline-flex items-center gap-1.5 rounded-lg border-2 border-foreground px-2.5 py-0.5 text-xs font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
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
							<td @click.stop class="flex items-center gap-2">
								<button class="btn btn--square" title="Ver información del reporte">
									<Icon icon="ion:eye" />
								</button>
							</td>
						</tr>
					</tbody>
				</table>

				<!-- Services Table -->
				<table v-else class="reports__table table">
					<thead>
						<tr>
							<th>Yo necesito</th>
							<th>Sede</th>
							<th>¿Dónde?</th>
							<th>Estado</th>
							<th>Categoría</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': pending }">
						<tr v-if="pending && reports.length === 0">
							<td colspan="6" class="py-8 text-center text-muted-foreground">
								Cargando servicios...
							</td>
						</tr>
						<tr v-else-if="error">
							<td colspan="6" class="py-8 text-center text-danger">
								No se pudo cargar la lista de servicios.
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !pending">
							<td colspan="6">
								<div class="reports__empty-state">
									<p class="text-body-semibold">
										Sin solicitudes de servicio por ahora.
									</p>
									<p class="text-label text-muted-foreground">
										Crea tu primer reporte de servicio usando el botón de
										arriba.
									</p>
								</div>
							</td>
						</tr>
						<tr v-for="reporte in reports" :key="reporte.id">
							<td>{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span class="badge" :class="statusConfig[reporte.status]?.class">
									{{ statusConfig[reporte.status]?.label || reporte.status }}
								</span>
							</td>
							<td>
								<span
									v-if="
										reporte.serviceType &&
										serviceTypeConfig[reporte.serviceType]
									"
									class="inline-flex items-center gap-1.5 rounded-lg border-2 border-foreground px-2.5 py-0.5 text-xs font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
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
							<td>
								<NuxtLink
									class="cursor-pointer font-display font-medium underline"
									:to="`/shared/reports/${reporte.id}`"
								>
									Detalles
								</NuxtLink>
							</td>
						</tr>
					</tbody>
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

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4 px-2;
	}
	.stats__grid {
		@apply grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4;
	}
	.stats__card {
		@apply flex flex-col justify-between rounded-xl border-2 border-foreground bg-background p-4 text-left shadow-[4px_4px_0px_0px_var(--color-shadow)] transition-all duration-100 ease-in-out active:translate-x-1 active:translate-y-1 active:shadow-none;
	}
	.stats__header {
		@apply flex flex-col items-start justify-between gap-2 sm:flex-row;
	}
	.stats__label {
		@apply text-sm font-medium tracking-wider text-muted-foreground uppercase;
	}
	.stats__value {
		@apply mt-2 text-4xl font-black text-foreground;
	}
	.stats__icon {
		@apply flex items-center justify-center rounded-lg border-2 border-foreground p-1.5 text-xl text-white shadow-[2px_2px_0px_0px_var(--color-shadow)];
	}
	/* Stats Icon Modifiers */
	.stats__icon--primary {
		@apply bg-primary;
	}
	.stats__icon--purple {
		@apply bg-brutalist-purple;
	}
	.stats__icon--secondary {
		@apply bg-secondary;
	}
	.stats__icon--green {
		@apply bg-brutalist-green;
	}

	/* --- Reports Block --- */
	.reports {
		@apply flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950;
	}
	.reports__empty-state {
		@apply flex flex-col items-center gap-2 py-14 text-center;
	}

	/* --- Badge Block --- */
	.badge {
		@apply inline-flex items-center gap-1.5 leading-none text-foreground;
	}
	.badge::before {
		content: '';
		@apply h-2 w-2 rounded-full border border-foreground/30 bg-zinc-400;
	}
	/* Badge Modifiers */
	.badge--pending-approval::before {
		@apply bg-brutalist-yellow;
	}
	.badge--approved::before,
	.badge--resolved::before {
		@apply bg-brutalist-green;
	}
	.badge--rejected::before,
	.badge--cancelled::before {
		@apply bg-danger;
	}
	.badge--assigned::before {
		@apply bg-brutalist-purple;
	}
	.badge--in-progress::before {
		@apply bg-primary;
	}
	.badge--closed::before {
		@apply bg-zinc-500;
	}
</style>
