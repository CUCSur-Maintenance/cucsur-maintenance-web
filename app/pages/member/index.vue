<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'member' });
	useHead({ title: 'Inicio' });

	// Placeholder — reemplazar con datos reales del backend
	const reportes = [
		{
			id: 'REP-042',
			asunto: 'Proyector sin señal',
			tipo: 'Falla',
			sede: 'Campus Central',
			ubicacion: 'Aula 102',
			descripcion: 'El proyector enciende pero no reconoce el cable HDMI del escritorio.',
			estado: 'PENDING_APPROVAL',
			fecha: '11 Abr 2026',
		},
		{
			id: 'SRV-089',
			asunto: 'Limpieza de cristales',
			tipo: 'Servicio',
			sede: 'Sede Norte',
			ubicacion: 'Laboratorio B',
			descripcion:
				'Solicitud para lavar las ventanas exteriores antes del evento de facultad.',
			estado: 'IN_PROGRESS',
			fecha: '10 Abr 2026',
		},
		{
			id: 'REP-038',
			asunto: 'Fuga de agua',
			tipo: 'Falla',
			sede: 'Campus Central',
			ubicacion: 'Baños PB',
			descripcion: 'Hay una pequeña fuga continua debajo del lavamanos izquierdo.',
			estado: 'RESOLVED',
			fecha: '08 Abr 2026',
		},
		{
			id: 'SRV-085',
			asunto: 'Mover mobiliario',
			tipo: 'Servicio',
			sede: 'Campus Central',
			ubicacion: 'Biblioteca',
			descripcion: 'Necesitamos trasladar 5 restiradores grandes hacia el segundo piso.',
			estado: 'CANCELLED',
			fecha: '05 Abr 2026',
		},
	];

	const statusConfig: Record<string, { label: string; class: string }> = {
		PENDING_APPROVAL: { label: 'En revisión', class: 'badge--pending-approval' },
		APPROVED: { label: 'Aprobado', class: 'badge--approved' },
		REJECTED: { label: 'Rechazado', class: 'badge--rejected' },
		ASSIGNED: { label: 'Asignado', class: 'badge--assigned' },
		IN_PROGRESS: { label: 'En atención', class: 'badge--in-progress' },
		RESOLVED: { label: 'Resuelto', class: 'badge--resolved' },
		CLOSED: { label: 'Cerrado', class: 'badge--closed' },
		CANCELLED: { label: 'Cancelado', class: 'badge--cancelled' },
	};
</script>

<template>
	<div class="page">
		<!-- Encabezado -->
		<header class="page__header">
			<h1 class="page__title">Hola, Usuario</h1>
			<p class="page__subtitle text-label text-muted-foreground">Aquí está tu resumen</p>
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

		<!-- Tabla de reportes -->
		<section class="reports">
			<div class="reports__header">
				<h2 class="reports__title">Mis reportes</h2>
				<NuxtLink to="/member/reports/new" class="reports__action btn btn--primary">
					<Icon icon="ion:add" />
					Nuevo reporte
				</NuxtLink>
			</div>

			<div class="reports__table-wrapper table-wrapper">
				<table class="reports__table table">
					<thead>
						<tr>
							<th>Folio</th>
							<th>Asunto</th>
							<th>Tipo</th>
							<th>Sede</th>
							<th>Ubicación</th>
							<th>Descripción</th>
							<th>Estado</th>
							<th>Fecha</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						<tr v-if="reportes.length === 0">
							<td colspan="9">
								<div class="reports__empty-state">
									<p class="text-body-semibold">Sin reportes por ahora.</p>
									<p class="text-label text-muted-foreground">
										Crea tu primer reporte usando el botón de arriba.
									</p>
								</div>
							</td>
						</tr>
						<tr v-for="reporte in reportes" :key="reporte.id">
							<td>{{ reporte.id }}</td>
							<td>{{ reporte.asunto }}</td>
							<td>{{ reporte.tipo }}</td>
							<td>{{ reporte.sede }}</td>
							<td>{{ reporte.ubicacion }}</td>
							<td class="max-w-xs truncate" :title="reporte.descripcion">
								{{ reporte.descripcion }}
							</td>
							<td>
								<span class="badge" :class="statusConfig[reporte.estado]?.class">
									{{ statusConfig[reporte.estado]?.label || reporte.estado }}
								</span>
							</td>
							<td>{{ reporte.fecha }}</td>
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

	/* --- Stats Block --- */
	.stats {
		@apply flex flex-col gap-4;
	}
	.stats__grid {
		@apply grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4;
	}
	.stats__card {
		@apply flex flex-col justify-between rounded-xl border-2 border-foreground bg-background p-4 text-left shadow-[4px_4px_0px_0px_var(--color-shadow)] transition-all duration-100 ease-in-out active:translate-x-1 active:translate-y-1 active:shadow-none;
	}
	.stats__header {
		@apply flex items-start justify-between gap-4;
	}
	.stats__label {
		@apply text-sm font-medium uppercase tracking-wider text-muted-foreground;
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
		@apply flex flex-col gap-4;
	}
	.reports__header {
		@apply flex flex-wrap items-center justify-between gap-4;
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
