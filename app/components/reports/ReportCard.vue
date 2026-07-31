<script setup lang="ts">
	import { useAuthStore } from '#imports';
	import { Icon } from '@iconify/vue';
	import { formatDateShort } from '~/lib/utils';
	import {
		Campus,
		FaultType,
		ImpactLevel,
		ReportStatus,
		Role,
		ServiceType,
	} from '~/types/domain.types';
	import {
		CAMPUS_LABELS,
		FAULT_TYPE_CONFIG,
		FAULT_TYPE_LABELS,
		IMPACT_LABELS,
		SERVICE_TYPE_CONFIG,
		SERVICE_TYPE_LABELS,
		STATUS_CONFIG,
	} from '~/utils/labels';

	const { userRole } = useAuthStore();

	const props = defineProps<{
		reporte: any;
	}>();

	const reportUrl = computed(() => {
		let basePath = 'member';
		if (userRole === Role.TECHNICIAN) basePath = 'technician';
		if (userRole === Role.MANAGER) basePath = 'manager';
		if (userRole === Role.DEPARTMENT_HEAD) basePath = 'head';
		return `/${basePath}/reports/${props.reporte.id}`;
	});
</script>

<template>
	<div
		class="box flex cursor-pointer flex-col justify-between rounded-xl bg-surface-container-high p-4 transition-colors hover:bg-sch-hover"
		@click="navigateTo(reportUrl)"
	>
		<div class="space-y-3">
			<div class="flex items-start justify-between gap-2">
				<div class="min-w-0">
					<h3 class="truncate text-base font-bold text-on-surface">
						{{ reporte.subcategory }}
					</h3>
					<p class="truncate text-xs text-on-surface-variant">
						{{ CAMPUS_LABELS[reporte.sede as Campus] || reporte.sede }} •
						{{ reporte.location }}
					</p>
				</div>
				<span
					class="report-status-badge shrink-0 text-xs font-medium text-on-surface-variant"
					:class="STATUS_CONFIG[reporte.status as ReportStatus]?.class"
				>
					{{ STATUS_CONFIG[reporte.status as ReportStatus]?.label || reporte.status }}
				</span>
			</div>

			<div
				class="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800"
			>
				<template
					v-if="reporte.faultType && FAULT_TYPE_CONFIG[reporte.faultType as FaultType]"
				>
					<span
						class="tag text-xs"
						:style="{
							backgroundColor:
								FAULT_TYPE_CONFIG[reporte.faultType as FaultType].color,
							color: FAULT_TYPE_CONFIG[reporte.faultType as FaultType].textColor,
						}"
					>
						<Icon
							:icon="FAULT_TYPE_CONFIG[reporte.faultType as FaultType].icon"
							class="shrink-0 text-xs"
						/>
						{{ FAULT_TYPE_LABELS[reporte.faultType as FaultType] }}
					</span>
				</template>

				<template
					v-else-if="
						reporte.serviceType &&
						SERVICE_TYPE_CONFIG[reporte.serviceType as ServiceType]
					"
				>
					<span
						class="tag text-xs"
						:style="{
							backgroundColor:
								SERVICE_TYPE_CONFIG[reporte.serviceType as ServiceType].color,
							color: SERVICE_TYPE_CONFIG[reporte.serviceType as ServiceType]
								.textColor,
						}"
					>
						<Icon
							:icon="SERVICE_TYPE_CONFIG[reporte.serviceType as ServiceType].icon"
							class="shrink-0 text-xs"
						/>
						{{ SERVICE_TYPE_LABELS[reporte.serviceType as ServiceType] }}
					</span>
				</template>

				<span v-else class="text-xs text-on-surface-variant">—</span>

				<span
					v-if="reporte.impact"
					class="inline-block rounded-lg border-2 border-outline px-2.5 py-0.5 text-xs font-bold shadow-[1px_1px_0px_0px_var(--color-shadow)]"
					:class="{
						'bg-brutalist-green text-zinc-900': reporte.impact === ImpactLevel.LOW,
						'bg-brutalist-yellow text-zinc-900': reporte.impact === ImpactLevel.MEDIUM,
						'bg-danger text-white': reporte.impact === ImpactLevel.HIGH,
					}"
				>
					{{ IMPACT_LABELS[reporte.impact as ImpactLevel] || reporte.impact }}
				</span>
			</div>

			<div
				class="border-t border-zinc-200 pt-2 text-xs text-on-surface-variant dark:border-zinc-800"
			>
				<span class="text-[10px] font-bold tracking-wider uppercase">Fecha: </span>
				<span class="font-medium text-on-surface">{{
					formatDateShort(reporte.createdAt)
				}}</span>
			</div>
		</div>

		<div
			class="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800"
		>
			<span class="text-xs font-semibold text-on-surface-variant">Acciones</span>
			<button
				class="btn btn--square h-8 w-8 p-1.5 text-xs"
				title="Ver información del reporte"
				@click.stop="navigateTo(reportUrl)"
			>
				<Icon icon="ion:eye" />
			</button>
		</div>
	</div>
</template>
