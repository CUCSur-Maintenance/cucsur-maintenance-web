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
		<header>
			<h1>Hola, Juliann</h1>
			<p class="text-label text-muted-foreground">Aquí está tu resumen</p>
		</header>

		<!-- Estadísticas -->
		<section class="stats">
			<h2>Estadísticas</h2>
			<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
				<button class="stats__box shadow-low">
					<div class="box w-fit p-1">
						<Icon icon="ion:bar-chart" class="text-h3" />
					</div>
					<span class="text-h2 font-medium">0</span>
					<p class="text-label">Total</p>
				</button>
				<button class="stats__box shadow-low">
					<div class="box w-fit bg-brutalist-purple p-1">
						<Icon icon="ion:time-outline" class="text-h3" />
					</div>
					<span class="text-h2 font-medium">0</span>
					<p class="text-label">En atención</p>
				</button>
				<button class="stats__box shadow-low">
					<div class="box w-fit bg-secondary p-1">
						<Icon icon="ion:hourglass-outline" class="text-h3" />
					</div>
					<span class="text-h2 font-medium">0</span>
					<p class="text-label">Pendientes</p>
				</button>
				<button class="stats__box shadow-low">
					<div class="box w-fit bg-brutalist-green p-1">
						<Icon icon="ion:checkmark-done" class="text-h3" />
					</div>
					<span class="text-h2 font-medium">0</span>
					<p class="text-label">Resueltos</p>
				</button>
			</div>
		</section>

		<!-- Tabla de reportes -->
		<section class="reports">
			<div class="reports__header">
				<h2>Mis reportes</h2>
				<NuxtLink to="/member/reports/new" class="btn btn--primary">
					<Icon icon="ion:add" />
					Nuevo reporte
				</NuxtLink>
			</div>

			<div class="table-wrapper">
				<table class="table">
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
								<div class="empty-state">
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

	.page {
		@apply flex flex-col gap-8;
	}

	.stats {
		@apply space-y-3;
	}
	.stats__box {
		@apply flex flex-col gap-2 rounded-xl bg-white p-4 text-left dark:bg-zinc-950;
	}
	.stats__box p {
		@apply font-medium text-muted-foreground;
	}

	.reports {
		@apply space-y-3;
	}
	.reports__header {
		@apply flex items-center justify-between;
	}

	.empty-state {
		@apply flex flex-col items-center gap-2 py-14 text-center;
	}

	/* Badge */
	.badge {
		@apply inline-flex items-center gap-1.5 leading-none text-foreground;
	}

	.badge::before {
		content: '';
		@apply h-2 w-2 rounded-full border border-foreground/30 bg-zinc-400;
	}

	/* Status Badge Variants */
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
