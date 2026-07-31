<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { toTypedSchema } from '@vee-validate/zod';
	import { useForm } from 'vee-validate';
	import { computed, ref, watch } from 'vue';
	import * as z from 'zod';
	import ReportCard from '~/components/reports/ReportCard.vue';
	import UserCard from '~/components/user/UserCard.vue';
	import { formatDateShort } from '~/lib/utils';
	import { useAuthStore } from '~/stores/auth';
	import type { ApiResponse } from '~/types/api';
	import {
		Campus,
		FaultType,
		ImpactLevel,
		Priority,
		ReportStatus,
		ReportType,
		Role,
		ServiceType,
	} from '~/types/domain.types';
	import {
		CAMPUS_LABELS,
		FAULT_TYPE_CONFIG,
		FAULT_TYPE_LABELS,
		IMPACT_LABELS,
		PRIORITY_LABELS,
		ROLE_CONFIG,
		SERVICE_TYPE_CONFIG,
		SERVICE_TYPE_LABELS,
		STATUS_CONFIG,
	} from '~/utils/labels';

	const props = defineProps({
		departmentId: {
			type: String,
			required: true,
		},
	});

	const authStore = useAuthStore();
	const role = computed(() => (authStore.user?.role as Role) || Role.MEMBER);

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
		avatar?: string | null;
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

	type ApiMembersResponse = ApiResponse<ApiUser>;

	const { $api } = useNuxtApp();
	const {
		data: department,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiDepartment>(`dept-detail-${props.departmentId}`, () =>
		$api(`/departments/view/${props.departmentId}`),
	);

	// Members list pagination, search and filter state
	const membersPage = ref(1);
	const membersSearchInput = ref('');
	const membersSearch = ref('');
	const membersRole = ref('all');
	const membersStatusFilter = ref('all');

	const membersRoleOptions = {
		[Role.DEPARTMENT_HEAD]: 'Jefe',
		[Role.MEMBER]: 'Miembro',
	};

	const membersStatusOptions = {
		active: 'Activo',
		inactive: 'Inactivo',
	};

	const hasActiveMembersFilters = computed(() => {
		return membersRole.value !== 'all' || membersStatusFilter.value !== 'all';
	});

	function clearAllMembersFilters() {
		membersRole.value = 'all';
		membersStatusFilter.value = 'all';
	}

	// Reports list state and fetch
	const activeTab = ref<ReportType>(ReportType.FAULT);

	const reportsPage = ref(1);
	const reportsSearchInput = ref('');
	const reportsSearch = ref('');
	const reportsStatusFilter = ref('all');
	const reportsFaultTypeFilter = ref('all');
	const reportsServiceTypeFilter = ref('all');
	const reportsSedeFilter = ref('all');
	const reportsPriorityFilter = ref('all');
	const reportsImpactFilter = ref('all');
	const reportsStartDateFilter = ref('');
	const reportsEndDateFilter = ref('');

	let reportsSearchTimeout: any;
	watch(reportsSearchInput, (newVal) => {
		clearTimeout(reportsSearchTimeout);
		reportsSearchTimeout = setTimeout(() => {
			reportsSearch.value = newVal;
			reportsPage.value = 1;
		}, 500);
	});

	watch(
		[
			activeTab,
			reportsStatusFilter,
			reportsFaultTypeFilter,
			reportsServiceTypeFilter,
			reportsSedeFilter,
			reportsPriorityFilter,
			reportsImpactFilter,
			reportsStartDateFilter,
			reportsEndDateFilter,
		],
		() => {
			reportsPage.value = 1;
		},
	);

	const {
		data: reportsResponse,
		pending: reportsPending,
		error: reportsError,
	} = await useAsyncData<any>(
		`dept-reports-${props.departmentId}`,
		() =>
			$api('/reports/list', {
				query: {
					departmentId: props.departmentId,
					page: reportsPage.value,
					search: reportsSearch.value || undefined,
					type: activeTab.value,
					status:
						reportsStatusFilter.value === 'all' ? undefined : reportsStatusFilter.value,
					faultType:
						activeTab.value === ReportType.FAULT &&
						reportsFaultTypeFilter.value !== 'all'
							? reportsFaultTypeFilter.value
							: undefined,
					serviceType:
						activeTab.value === ReportType.SERVICE_REQUEST &&
						reportsServiceTypeFilter.value !== 'all'
							? reportsServiceTypeFilter.value
							: undefined,
					sede: reportsSedeFilter.value === 'all' ? undefined : reportsSedeFilter.value,
					priority:
						reportsPriorityFilter.value === 'all'
							? undefined
							: reportsPriorityFilter.value,
					impact:
						reportsImpactFilter.value === 'all' ? undefined : reportsImpactFilter.value,
					startDate: reportsStartDateFilter.value || undefined,
					endDate: reportsEndDateFilter.value || undefined,
				},
			}),
		{
			watch: [
				reportsPage,
				reportsSearch,
				activeTab,
				reportsStatusFilter,
				reportsFaultTypeFilter,
				reportsServiceTypeFilter,
				reportsSedeFilter,
				reportsPriorityFilter,
				reportsImpactFilter,
				reportsStartDateFilter,
				reportsEndDateFilter,
			],
		},
	);

	const reports = computed(() => reportsResponse.value?.data ?? []);
	const reportsMeta = computed(() => reportsResponse.value?.meta);

	const faultTypeConfig = FAULT_TYPE_CONFIG;
	const serviceTypeConfig = SERVICE_TYPE_CONFIG;
	const statusConfig = STATUS_CONFIG;

	const hasActiveReportsFilters = computed(() => {
		return (
			reportsStatusFilter.value !== 'all' ||
			(activeTab.value === ReportType.FAULT && reportsFaultTypeFilter.value !== 'all') ||
			(activeTab.value === ReportType.SERVICE_REQUEST &&
				reportsServiceTypeFilter.value !== 'all') ||
			reportsSedeFilter.value !== 'all' ||
			reportsPriorityFilter.value !== 'all' ||
			reportsImpactFilter.value !== 'all' ||
			reportsStartDateFilter.value !== '' ||
			reportsEndDateFilter.value !== ''
		);
	});

	function clearAllReportsFilters() {
		reportsStatusFilter.value = 'all';
		reportsFaultTypeFilter.value = 'all';
		reportsServiceTypeFilter.value = 'all';
		reportsSedeFilter.value = 'all';
		reportsPriorityFilter.value = 'all';
		reportsImpactFilter.value = 'all';
		reportsStartDateFilter.value = '';
		reportsEndDateFilter.value = '';
	}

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
		`dept-members-${props.departmentId}`,
		() =>
			$api('/users/list', {
				query: {
					departmentId: props.departmentId,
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
			await $api(`/departments/edit/${props.departmentId}`, {
				method: 'PATCH',
				body: payload,
			});

			isEditing.value = false;
			await refresh();
			initialData.value = { ...department.value };
		} catch (err) {
			console.error('Error al actualizar el área:', err);
		}
	});

	const createdDate = computed(() => {
		if (!department.value?.createdAt) return 'Fecha desconocida';
		const date = new Date(department.value.createdAt);
		const formatter = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
		const formatted = formatter.format(date);
		return `Creado en ${formatted.charAt(0).toUpperCase() + formatted.slice(1)}`;
	});

	async function activateUser(userId: string) {
		try {
			await $api(`/users/activate/${userId}`, { method: 'PATCH' });
			await refreshMembers();
			await refresh();
		} catch (e) {
			console.error(e);
		}
	}

	async function confirmDeactivate(userId: string) {
		try {
			await $api(`/users/deactivate/${userId}`, { method: 'PATCH' });
			await refreshMembers();
			await refresh();

			showToast(async () => {
				await $api(`/users/activate/${userId}`, { method: 'PATCH' });
				await refreshMembers();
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
		clearInterval(countdownInterval);
	});

	const priorityLoading = ref(false);
	async function updateReportPriority(reportId: string, priority: string) {
		if (priorityLoading.value) return;
		priorityLoading.value = true;
		try {
			await $api(`/reports/${reportId}/priority`, {
				method: 'PATCH',
				body: { priority },
			});
		} catch (e) {
			console.error('Error al actualizar la prioridad:', e);
		} finally {
			priorityLoading.value = false;
		}
	}

	const getReportRoute = (reportId: string) => {
		return role.value === Role.MANAGER
			? `/manager/reports/${reportId}`
			: `/head/reports/${reportId}`;
	};
</script>

<template>
	<div class="space-y-8 pb-12">
		<header class="section shadow-low gap-4">
			<div class="flex items-end justify-between px-1 pb-4">
				<span class="text-sm font-medium text-on-surface-variant">
					<template v-if="role === Role.MANAGER">
						<NuxtLink to="/manager/departments" class="underline">Áreas</NuxtLink>
						/ {{ department?.name || 'Área' }}
					</template>
					<template v-else>
						<NuxtLink to="/head" class="underline">Panel</NuxtLink>
						/ Mi Área
					</template>
				</span>
			</div>
			<div class="header__banner"></div>
			<div class="flex flex-col gap-2 p-4">
				<h1 class="text-2xl">{{ department?.name || 'Área' }}</h1>
				<div class="mb-4">
					<span
						:class="`tag mr-2 ${department?.isPublic ? 'bg-brutalist-green text-black' : 'bg-brutalist-purple text-white'}`"
					>
						<Icon
							:icon="department?.isPublic ? 'ion:earth' : 'ion:lock-closed'"
							:class="[
								'shrink-0 text-sm',
								department?.isPublic ? 'text-black' : 'text-white',
							]"
						/>
						{{ department?.isPublic ? 'Público' : 'Privado' }}
					</span>
				</div>
				<div class="mt-4 space-y-3 text-on-surface-variant">
					<div class="flex items-center">
						<Icon icon="ion:person-outline" width="24" class="mr-3" />
						<span class="mr-1 font-bold">Jefe:</span>
						<NuxtLink
							v-if="role === Role.MANAGER && department?.head?.id"
							:to="`/manager/users/${department.head.id}`"
							class="underline"
							@click.stop
						>
							{{ department.head.name }}
						</NuxtLink>
						<span v-else>{{ department?.head?.name || 'Sin asignar' }}</span>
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

		<!-- Section 1: Department Info -->
		<section class="brutalist-section border-b-brutalist-cyan">
			<div v-if="department">
				<div class="mb-6 flex items-center justify-between">
					<div class="flex items-center gap-2">
						<Icon icon="ion:business-outline" class="text-2xl text-on-surface" />
						<h2 class="text-xl font-bold">Información del Área</h2>
					</div>
					<button
						v-if="!isEditing"
						class="btn btn--compact uppercase"
						@click="startEditing"
					>
						<Icon icon="ion:pencil" width="20" />
						Editar
					</button>
				</div>

				<div v-if="!isEditing" class="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
					<div class="flex flex-col gap-1">
						<span class="font-bold text-on-surface-variant">Nombre del Área</span>
						<span class="text-base font-medium">{{ department?.name }}</span>
					</div>
					<div class="flex flex-col gap-1">
						<span class="font-bold text-on-surface-variant">Visibilidad</span>
						<span class="text-base font-medium">{{
							department?.isPublic ? 'Público' : 'Privado'
						}}</span>
					</div>
					<div v-if="!department?.isPublic" class="flex flex-col gap-1">
						<span class="font-bold text-on-surface-variant">Código de Inscripción</span>
						<span class="text-base font-medium">{{
							department?.enrollmentCode || 'Sin código'
						}}</span>
					</div>
				</div>

				<form v-else class="space-y-4" @submit.prevent="saveChanges">
					<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
						<!-- Name -->
						<div class="input-group mb-0">
							<label class="input-label">Nombre del Área</label>
							<div class="input-box" :class="{ 'input-box--error': errors.name }">
								<span class="input-icon">
									<Icon icon="ion:business-outline" width="24" />
								</span>
								<input
									v-model="name"
									v-bind="nameProps"
									type="text"
									class="input-field"
									placeholder="Nombre del área"
								/>
							</div>
							<span v-if="errors.name" class="input-error">{{ errors.name }}</span>
						</div>

						<!-- isPublic -->
						<div class="input-group mb-0">
							<label class="input-label">Visibilidad</label>
							<select v-model="isPublic" v-bind="isPublicProps" class="select w-full">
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
									placeholder="Opcional. EJ. DEPTO-2026"
								/>
							</div>
							<span v-if="errors.enrollmentCode" class="input-error">{{
								errors.enrollmentCode
							}}</span>
							<p class="mt-1 text-xs text-on-surface-variant">
								Código necesario si la cuenta se registrará por sí misma
								(auto-registro).
							</p>
						</div>
					</div>

					<div class="mt-6 flex justify-end gap-2 pt-4">
						<button
							type="button"
							class="btn btn--secondary uppercase"
							@click="cancelEditing"
						>
							Cancelar
						</button>
						<button type="submit" class="btn btn--primary uppercase">
							<Icon icon="ion:save" width="24" />
							Guardar
						</button>
					</div>
				</form>
			</div>
		</section>

		<!-- Section 2: Reports -->
		<section v-if="role === Role.MANAGER" class="section">
			<div class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
				<div class="flex items-center gap-4">
					<div class="flex items-center gap-2">
						<Icon icon="ion:document-text-outline" class="text-2xl text-on-surface" />
						<h2 class="text-xl font-bold">Reportes</h2>
					</div>
					<!-- switcher -->
					<div
						class="flex gap-2 rounded-4xl border border-outline/10 bg-zinc-50 p-2 dark:bg-zinc-900"
					>
						<button
							type="button"
							class="pill border-outline px-4 py-1.5 text-xs font-bold uppercase"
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
							class="pill border-outline px-4 py-1.5 text-xs font-bold uppercase"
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
				</div>

				<div class="input-group mb-0 w-full max-w-sm">
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:search-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="reportsSearchInput"
							type="text"
							class="input-field"
							placeholder="Buscar por asunto..."
						/>
					</div>
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveReportsFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Category Filter -->
				<template v-if="activeTab === ReportType.FAULT && reportsFaultTypeFilter !== 'all'">
					<span>fallas de la categoría</span>
					<span
						v-if="faultTypeConfig[reportsFaultTypeFilter as FaultType]"
						class="tag"
						:style="{
							backgroundColor:
								faultTypeConfig[reportsFaultTypeFilter as FaultType].color,
							color: faultTypeConfig[reportsFaultTypeFilter as FaultType].textColor,
						}"
					>
						<Icon
							:icon="faultTypeConfig[reportsFaultTypeFilter as FaultType].icon"
							class="shrink-0 text-sm"
						/>
						{{ FAULT_TYPE_LABELS[reportsFaultTypeFilter as FaultType] }}
						<button
							@click="reportsFaultTypeFilter = 'all'"
							class="ml-1 flex items-center"
						>
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<template
					v-if="
						activeTab === ReportType.SERVICE_REQUEST &&
						reportsServiceTypeFilter !== 'all'
					"
				>
					<span>solicitudes de la categoría</span>
					<span
						v-if="serviceTypeConfig[reportsServiceTypeFilter as ServiceType]"
						class="tag"
						:style="{
							backgroundColor:
								serviceTypeConfig[reportsServiceTypeFilter as ServiceType].color,
							color: serviceTypeConfig[reportsServiceTypeFilter as ServiceType]
								.textColor,
						}"
					>
						<Icon
							:icon="serviceTypeConfig[reportsServiceTypeFilter as ServiceType].icon"
							class="shrink-0 text-sm"
						/>
						{{ SERVICE_TYPE_LABELS[reportsServiceTypeFilter as ServiceType] }}
						<button
							@click="reportsServiceTypeFilter = 'all'"
							class="ml-1 flex items-center"
						>
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Sede description -->
				<template v-if="reportsSedeFilter !== 'all'">
					<span>en la sede</span>
					<span class="tag">
						{{ CAMPUS_LABELS[reportsSedeFilter as Campus] || reportsSedeFilter }}
						<button @click="reportsSedeFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Status description -->
				<template v-if="reportsStatusFilter !== 'all'">
					<span>con estado</span>
					<span
						class="report-status-badge text-sm font-semibold"
						:class="statusConfig[reportsStatusFilter as ReportStatus]?.class"
					>
						{{
							statusConfig[reportsStatusFilter as ReportStatus]?.label ||
							reportsStatusFilter
						}}
						<button @click="reportsStatusFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Priority description -->
				<template v-if="activeTab === ReportType.FAULT && reportsPriorityFilter !== 'all'">
					<span>y prioridad</span>
					<span class="tag">
						{{
							PRIORITY_LABELS[reportsPriorityFilter as Priority] ||
							reportsPriorityFilter
						}}
						<button
							@click="reportsPriorityFilter = 'all'"
							class="ml-1 flex items-center"
						>
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Impact description -->
				<template v-if="activeTab === ReportType.FAULT && reportsImpactFilter !== 'all'">
					<span>con impacto</span>
					<span
						class="tag"
						:class="{
							'bg-brutalist-green text-zinc-900':
								reportsImpactFilter === ImpactLevel.LOW,
							'bg-brutalist-yellow text-zinc-900':
								reportsImpactFilter === ImpactLevel.MEDIUM,
							'bg-danger text-white': reportsImpactFilter === ImpactLevel.HIGH,
						}"
					>
						{{
							IMPACT_LABELS[reportsImpactFilter as ImpactLevel] || reportsImpactFilter
						}}
						<button @click="reportsImpactFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Date Filter -->
				<template v-if="reportsStartDateFilter">
					<span>desde el</span>
					<span class="tag">
						{{ formatDateShort(reportsStartDateFilter) }}
						<button @click="reportsStartDateFilter = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>
				<template v-if="reportsEndDateFilter">
					<span>hasta el</span>
					<span class="tag">
						{{ formatDateShort(reportsEndDateFilter) }}
						<button @click="reportsEndDateFilter = ''" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>
			</div>

			<!-- Clear Filters Button -->
			<button
				v-if="hasActiveReportsFilters"
				@click="clearAllReportsFilters"
				class="btn mb-4 px-3 py-1 text-sm"
			>
				<Icon icon="ion:trash-outline" />
				Limpiar
			</button>

			<!-- Mobile Reports Cards View -->
			<div
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': reportsPending }"
			>
				<div
					v-if="reportsPending && reports.length === 0"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					Cargando reportes...
				</div>
				<div
					v-else-if="reportsError"
					class="box bg-surface-container-high p-8 text-center font-bold text-on-surface-variant"
				>
					¡Algo salió mal!
				</div>
				<div
					v-else-if="reports.length === 0 && !reportsPending"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					No hay reportes en esta área.
				</div>
				<ReportCard v-for="reporte in reports" :key="reporte.id" :reporte="reporte" />
			</div>

			<div class="table-wrapper hidden sm:block">
				<!-- FALLAS TABLE -->
				<table v-if="activeTab === ReportType.FAULT" class="table">
					<thead>
						<tr>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="reportsFaultTypeFilter"
									:options="FAULT_TYPE_LABELS"
								>
									<template #option="{ option, optionKey }">
										<span
											v-if="faultTypeConfig[optionKey as FaultType]"
											class="tag text-xs"
											:style="{
												backgroundColor:
													faultTypeConfig[optionKey as FaultType].color,
												color: faultTypeConfig[optionKey as FaultType]
													.textColor,
											}"
										>
											<Icon
												:icon="faultTypeConfig[optionKey as FaultType].icon"
												class="shrink-0 text-sm"
											/>
											{{ option }}
										</span>
										<span v-else>{{ option }}</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>¿Qué salió mal?</th>
							<th>
								<TableColumnFilter
									label="Sede"
									v-model="reportsSedeFilter"
									:options="CAMPUS_LABELS"
								/>
							</th>
							<th>¿Dónde?</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="reportsStatusFilter"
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
									label="Prioridad"
									v-model="reportsPriorityFilter"
									:options="PRIORITY_LABELS"
								/>
							</th>
							<th>
								<TableColumnFilter
									label="Impacto"
									v-model="reportsImpactFilter"
									:options="IMPACT_LABELS"
								>
									<template #option="{ option, optionKey }">
										<span
											class="tag text-xs font-bold"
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
							<th>Reportado por</th>
							<th>Asignado a</th>
							<th>
								<TableColumnDateFilter
									label="Fecha"
									v-model:startDate="reportsStartDateFilter"
									v-model:endDate="reportsEndDateFilter"
								/>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': reportsPending }">
						<tr v-if="reportsPending && reports.length === 0">
							<td colspan="11" class="py-8 text-center text-on-surface-variant">
								Cargando fallas...
							</td>
						</tr>
						<tr v-else-if="reportsError">
							<td colspan="11" class="py-8 text-center text-danger">
								No se pudo cargar la lista de fallas.
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !reportsPending">
							<td colspan="11" class="py-8 text-center text-on-surface-variant">
								No hay fallas reportadas en este área.
							</td>
						</tr>
						<tr
							v-for="reporte in reports"
							:key="reporte.id"
							class="cursor-pointer"
							@click="navigateTo(getReportRoute(reporte.id))"
						>
							<td>
								<span
									v-if="
										reporte.faultType &&
										faultTypeConfig[reporte.faultType as FaultType]
									"
									class="tag text-xs"
									:style="{
										backgroundColor:
											faultTypeConfig[reporte.faultType as FaultType].color,
										color: faultTypeConfig[reporte.faultType as FaultType]
											.textColor,
									}"
								>
									<Icon
										:icon="faultTypeConfig[reporte.faultType as FaultType].icon"
										class="shrink-0 text-sm"
									/>
									{{ FAULT_TYPE_LABELS[reporte.faultType as FaultType] }}
								</span>
								<span v-else>—</span>
							</td>
							<td class="font-bold">{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede as Campus] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span
									class="report-status-badge"
									:class="statusConfig[reporte.status as ReportStatus]?.class"
								>
									{{
										statusConfig[reporte.status as ReportStatus]?.label ||
										reporte.status
									}}
								</span>
							</td>
							<td @click.stop>
								<select
									v-model="reporte.priority"
									@change="updateReportPriority(reporte.id, reporte.priority)"
									:disabled="priorityLoading"
									name="priority"
									id="priority"
									class="select py-2 text-sm font-bold"
								>
									<option
										v-for="(label, key) in PRIORITY_LABELS"
										:key="key"
										:value="key"
										:selected="reporte.priority === key"
									>
										{{ label }}
									</option>
								</select>
							</td>
							<td>
								<span
									class="inline-block rounded-lg border-2 border-outline px-2.5 py-0.5 text-xs font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
									:class="{
										'bg-brutalist-green text-zinc-900':
											reporte.impact === ImpactLevel.LOW,
										'bg-brutalist-yellow text-zinc-900':
											reporte.impact === ImpactLevel.MEDIUM,
										'bg-danger text-white': reporte.impact === ImpactLevel.HIGH,
									}"
								>
									{{
										IMPACT_LABELS[reporte.impact as ImpactLevel] ||
										reporte.impact
									}}
								</span>
							</td>
							<td>
								<NuxtLink
									v-if="role === Role.MANAGER && reporte.createdBy?.id"
									:to="`/manager/users/${reporte.createdBy.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.createdBy.name }}
								</NuxtLink>
								<span v-else>{{ reporte.createdBy?.name || '—' }}</span>
							</td>
							<td>
								<NuxtLink
									v-if="role === Role.MANAGER && reporte.assignedTo?.id"
									:to="`/manager/users/${reporte.assignedTo.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.assignedTo.name }}
								</NuxtLink>
								<span v-else-if="reporte.assignedTo?.name">{{
									reporte.assignedTo.name
								}}</span>
								<span v-else class="text-on-surface-variant italic"
									>Sin asignar</span
								>
							</td>
							<td>{{ formatDateShort(reporte.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square mr-2"
									@click="navigateTo(getReportRoute(reporte.id))"
									title="Ver detalles de la falla"
								>
									<Icon icon="ion:eye" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="10">Total</td>
							<td>{{ reportsResponse?.meta.total ?? 0 }}</td>
						</tr>
					</tfoot>
				</table>

				<!-- SERVICIOS TABLE -->
				<table v-else class="table">
					<thead>
						<tr>
							<th>
								<TableColumnFilter
									label="Categoría"
									v-model="reportsServiceTypeFilter"
									:options="SERVICE_TYPE_LABELS"
								>
									<template #option="{ option, optionKey }">
										<span
											v-if="serviceTypeConfig[optionKey as ServiceType]"
											class="tag text-xs"
											:style="{
												backgroundColor:
													serviceTypeConfig[optionKey as ServiceType]
														.color,
												color: serviceTypeConfig[optionKey as ServiceType]
													.textColor,
											}"
										>
											<Icon
												:icon="
													serviceTypeConfig[optionKey as ServiceType].icon
												"
												class="shrink-0 text-sm"
											/>
											{{ option }}
										</span>
										<span v-else>{{ option }}</span>
									</template>
								</TableColumnFilter>
							</th>
							<th>Se solicita</th>
							<th>
								<TableColumnFilter
									label="Sede"
									v-model="reportsSedeFilter"
									:options="CAMPUS_LABELS"
								/>
							</th>
							<th>¿Dónde?</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="reportsStatusFilter"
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
							<th>Asignado a</th>
							<th>
								<TableColumnDateFilter
									label="Fecha"
									v-model:startDate="reportsStartDateFilter"
									v-model:endDate="reportsEndDateFilter"
								/>
							</th>
							<th>Acciones</th>
						</tr>
					</thead>
					<tbody :class="{ 'pointer-events-none opacity-50': reportsPending }">
						<tr v-if="reportsPending && reports.length === 0">
							<td colspan="9" class="py-8 text-center text-on-surface-variant">
								Cargando servicios...
							</td>
						</tr>
						<tr v-else-if="reportsError">
							<td colspan="9" class="py-8 text-center text-danger">
								No se pudo cargar la lista de servicios.
							</td>
						</tr>
						<tr v-else-if="reports.length === 0 && !reportsPending">
							<td colspan="9" class="py-8 text-center text-on-surface-variant">
								No hay servicios reportados en esta área.
							</td>
						</tr>
						<tr
							v-for="reporte in reports"
							:key="reporte.id"
							class="cursor-pointer"
							@click="navigateTo(getReportRoute(reporte.id))"
						>
							<td>
								<span
									v-if="
										reporte.serviceType &&
										serviceTypeConfig[reporte.serviceType as ServiceType]
									"
									class="tag text-xs"
									:style="{
										backgroundColor:
											serviceTypeConfig[reporte.serviceType as ServiceType]
												.color,
										color: serviceTypeConfig[reporte.serviceType as ServiceType]
											.textColor,
									}"
								>
									<Icon
										:icon="
											serviceTypeConfig[reporte.serviceType as ServiceType]
												.icon
										"
										class="shrink-0 text-sm"
									/>
									{{ SERVICE_TYPE_LABELS[reporte.serviceType as ServiceType] }}
								</span>
								<span v-else>—</span>
							</td>
							<td class="font-bold">{{ reporte.subcategory }}</td>
							<td>{{ CAMPUS_LABELS[reporte.sede as Campus] || reporte.sede }}</td>
							<td>{{ reporte.location }}</td>
							<td>
								<span
									class="report-status-badge text-xs font-semibold"
									:class="statusConfig[reporte.status as ReportStatus]?.class"
								>
									{{
										statusConfig[reporte.status as ReportStatus]?.label ||
										reporte.status
									}}
								</span>
							</td>
							<td>
								<NuxtLink
									v-if="role === Role.MANAGER && reporte.createdBy?.id"
									:to="`/manager/users/${reporte.createdBy.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.createdBy.name }}
								</NuxtLink>
								<span v-else>{{ reporte.createdBy?.name || '—' }}</span>
							</td>
							<td>
								<NuxtLink
									v-if="role === Role.MANAGER && reporte.assignedTo?.id"
									:to="`/manager/users/${reporte.assignedTo.id}`"
									class="underline"
									@click.stop
								>
									{{ reporte.assignedTo.name }}
								</NuxtLink>
								<span v-else-if="reporte.assignedTo?.name">{{
									reporte.assignedTo.name
								}}</span>
								<span v-else class="text-on-surface-variant italic"
									>Sin asignar</span
								>
							</td>
							<td>{{ formatDateShort(reporte.createdAt) }}</td>
							<td @click.stop>
								<button
									class="btn btn--square mr-2"
									@click="navigateTo(getReportRoute(reporte.id))"
									title="Ver detalles de la solicitud de servicio"
								>
									<Icon icon="ion:eye" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="8">Total</td>
							<td>{{ reportsResponse?.meta.total ?? 0 }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<Pagination
				v-model="reportsPage"
				:has-next-page="reportsMeta?.hasNextPage"
				:has-previous-page="reportsMeta?.hasPreviousPage"
				:last-page="reportsMeta?.lastPage"
				:pending="reportsPending"
			/>
		</section>

		<!-- Section 3: Members -->
		<section v-if="role === Role.MANAGER" class="section">
			<div class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
				<div class="flex items-center gap-2">
					<Icon icon="ion:people-outline" class="text-2xl text-on-surface" />
					<h2 class="text-xl font-bold">Miembros</h2>
				</div>
				<div class="flex w-full flex-col gap-4 sm:flex-row sm:items-center lg:justify-end">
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
				</div>
			</div>

			<!-- Active filters query builder/summary -->
			<div
				v-if="hasActiveMembersFilters"
				class="mb-4 flex w-fit flex-wrap items-center gap-1 rounded-2xl bg-zinc-50 font-display text-sm dark:bg-zinc-900"
			>
				<span class="font-bold text-on-surface-variant">Filtros:</span>
				<span>Mostrando</span>

				<!-- Role Filter -->
				<template v-if="membersRole !== 'all'">
					<span>miembros con rol</span>
					<span
						v-if="ROLE_CONFIG[membersRole as Role]"
						class="tag"
						:style="{
							backgroundColor: ROLE_CONFIG[membersRole as Role].color,
							color: ROLE_CONFIG[membersRole as Role].textColor,
						}"
					>
						<Icon
							:icon="ROLE_CONFIG[membersRole as Role].icon"
							class="shrink-0 text-sm"
						/>
						{{ ROLE_CONFIG[membersRole as Role].label }}
						<button @click="membersRole = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>

				<!-- Status Filter -->
				<template v-if="membersStatusFilter !== 'all'">
					<span>con estado</span>
					<span
						class="tag user-status-badge inline-flex items-center gap-1.5"
						:class="
							membersStatusFilter === 'active'
								? 'user-status-badge--active'
								: 'user-status-badge--inactive'
						"
					>
						{{ membersStatusFilter === 'active' ? 'Activo' : 'Inactivo' }}
						<button @click="membersStatusFilter = 'all'" class="ml-1 flex items-center">
							<Icon icon="ion:close-circle" />
						</button>
					</span>
				</template>
			</div>

			<!-- Clear Filters Button -->
			<button
				v-if="hasActiveMembersFilters"
				@click="clearAllMembersFilters"
				class="btn mb-4 px-3 py-1 text-sm"
			>
				<Icon icon="ion:trash-outline" />
				Limpiar
			</button>

			<!-- Mobile Members Cards View -->
			<div
				class="grid grid-cols-1 gap-4 sm:hidden"
				:class="{ 'pointer-events-none opacity-50': membersPending }"
			>
				<div
					v-if="membersPending && members.length === 0"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					Cargando usuarios...
				</div>
				<div
					v-else-if="membersError"
					class="box bg-surface-container-high p-8 text-center font-bold text-on-surface-variant"
				>
					¡Algo salió mal!
				</div>
				<div
					v-else-if="members.length === 0 && !membersPending"
					class="box bg-surface-container-high p-8 text-center text-on-surface-variant"
				>
					No hay usuarios registrados en esta área.
				</div>
				<UserCard
					v-for="member in members"
					:key="member.id"
					:user="member"
					@deactivate="confirmDeactivate"
					@activate="activateUser"
				/>
			</div>

			<div class="table-wrapper hidden sm:block">
				<table class="table">
					<thead>
						<tr>
							<th></th>
							<th>Nombre</th>
							<th>
								<TableColumnFilter
									label="Rol"
									v-model="membersRole"
									:options="membersRoleOptions"
								>
									<template #option="{ option, optionKey }">
										<span
											v-if="ROLE_CONFIG[optionKey as Role]"
											class="tag text-xs"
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
							<th>Correo</th>
							<th>
								<TableColumnFilter
									label="Estado"
									v-model="membersStatusFilter"
									:options="membersStatusOptions"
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
					<tbody :class="{ 'pointer-events-none opacity-50': membersPending }">
						<tr v-if="membersPending && members.length === 0">
							<td colspan="6" class="py-8 text-center text-on-surface-variant">
								Cargando usuarios...
							</td>
						</tr>
						<tr v-else-if="membersError">
							<td colspan="6" class="py-8 text-center text-danger">
								No se pudo cargar la lista de usuarios.
							</td>
						</tr>
						<tr v-else-if="members.length === 0 && !membersPending">
							<td colspan="6" class="py-8 text-center text-on-surface-variant">
								No hay usuarios registrados en esta área.
							</td>
						</tr>

						<tr
							v-for="member in members"
							:key="member.id"
							:class="{ 'cursor-pointer': role === Role.MANAGER }"
							@click="
								role === Role.MANAGER
									? navigateTo(`/manager/users/${member.id}`)
									: null
							"
						>
							<td>
								<UserAvatar :avatar="member.avatar" class="shadow-none" />
							</td>
							<td class="font-bold">{{ member.name }}</td>
							<td>
								<span
									v-if="ROLE_CONFIG[member.role as Role]"
									class="tag"
									:style="{
										backgroundColor: ROLE_CONFIG[member.role as Role].color,
										color: ROLE_CONFIG[member.role as Role].textColor,
									}"
								>
									<Icon
										:icon="ROLE_CONFIG[member.role as Role].icon"
										class="shrink-0 text-sm"
									/>
									{{ ROLE_CONFIG[member.role as Role].label }}
								</span>
								<span v-else>—</span>
							</td>
							<td>{{ member.email }}</td>
							<td>
								<span
									class="user-status-badge"
									:class="
										member.isActive
											? 'user-status-badge--active'
											: 'user-status-badge--inactive'
									"
								>
									{{ member.isActive ? 'Activo' : 'Inactivo' }}
								</span>
							</td>
							<td @click.stop class="space-y-2 space-x-2">
								<button
									v-if="role === Role.MANAGER"
									class="btn btn--square mr-2"
									@click="navigateTo(`/manager/users/${member.id}`)"
									title="Ver información del usuario"
								>
									<Icon icon="ion:eye" />
								</button>
								<button
									v-if="member.isActive"
									class="btn btn--square bg-danger"
									@click="confirmDeactivate(member.id)"
									title="Desactivar usuario"
								>
									<Icon icon="ion:close-circle" />
								</button>
								<button
									v-else
									class="btn btn--square bg-brutalist-green"
									@click="activateUser(member.id)"
									title="Activar usuario"
								>
									<Icon icon="ion:checkmark-circle" />
								</button>
							</td>
						</tr>
					</tbody>
					<tfoot>
						<tr>
							<td colspan="5">Total</td>
							<td>{{ membersMeta?.total ?? 0 }}</td>
						</tr>
					</tfoot>
				</table>
			</div>

			<Pagination
				v-model="membersPage"
				:has-next-page="membersMeta?.hasNextPage"
				:has-previous-page="membersMeta?.hasPreviousPage"
				:last-page="membersMeta?.lastPage"
				:pending="membersPending"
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

	.section {
		@apply rounded-3xl bg-surface-container p-4 shadow-sm;
	}
	.header__banner {
		@apply mb-2 h-40 w-full rounded-lg bg-zinc-100 bg-cover bg-center bg-no-repeat p-4;
		background-image: url('/assets/images/banners/banner-2.webp');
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
