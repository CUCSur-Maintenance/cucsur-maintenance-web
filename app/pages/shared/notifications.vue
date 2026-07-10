<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import parachuteIcon from '~/assets/images/emojis/parachute_3d.webp';
</script>

<template>
	<div
		class="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center space-y-4 rounded-3xl bg-white dark:bg-zinc-950"
	>
		<section class="flex w-full items-center justify-center text-center">
			<div class="flex flex-col items-center justify-center">
				<img :src="parachuteIcon" alt="Paracaídas" class="h-28 w-28 object-contain" />

				<h1 class="mt-3 font-black">Todo bajo control.</h1>

				<p class="mt-2 text-sm leading-tight font-semibold">
					No tienes notificaciones pendientes por ahora.<br />
					Te avisaremos en cuanto ocurra algo importante.
				</p>
				<div class="mt-8 flex flex-wrap items-center justify-center gap-3">
					<NuxtLink to="/manager" class="btn">
						<span>Ir al Inicio</span>
						<Icon icon="ion:home" :width="20" :height="20" />
					</NuxtLink>
					<NuxtLink class="btn" to="/manager/reports/new-fault">
						Nueva falla
						<Icon icon="ion:add" width="20" />
					</NuxtLink>
					<NuxtLink c class="btn" to="/manager/reports/new-service">
						Nueva solicitud
						<Icon icon="ion:add" width="20" />
					</NuxtLink>
				</div>
			</div>
		</section>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";
</style>
