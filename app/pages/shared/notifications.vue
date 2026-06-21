<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import parachuteIcon from '~/assets/images/emojis/parachute_3d.webp';
</script>

<template>
	<div
		class="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-3xl bg-white dark:bg-zinc-950"
	>
		<div class="space-y-4">
			<section class="flex min-h-[65vh] w-full items-center justify-center text-center">
				<div class="flex flex-col items-center justify-center">
					<img :src="parachuteIcon" alt="Paracaídas" class="h-28 w-28 object-contain" />

					<h1 class="mt-3 text-center text-4xl font-black">Todo bajo control.</h1>

					<p class="mt-2 text-center text-sm leading-tight font-semibold">
						No tienes notificaciones pendientes por ahora.<br />
						Te avisaremos en cuanto ocurra algo importante.
					</p>
					<div class="mt-8 flex flex-wrap items-center justify-center gap-3">
						<NuxtLink to="/" class="btn bg-blue-500 px-5 py-2 text-white no-underline">
							<span>Ir al Inicio</span>
							<Icon icon="ion:home" :width="20" :height="20" />
						</NuxtLink>
						<NuxtLink
							class="btn bg-blue-500 px-5 py-2 text-white no-underline"
							to="/manager/reports/new-fault"
						>
							Nueva falla
							<Icon icon="ion:add" width="20" />
						</NuxtLink>

						<NuxtLink
							c
							class="btn bg-blue-500 px-5 py-2 text-white no-underline"
							to="/manager/reports/new-service"
						>
							Nueva solicitud
							<Icon icon="ion:add" width="20" />
						</NuxtLink>
					</div>
				</div>
			</section>
		</div>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";
</style>
