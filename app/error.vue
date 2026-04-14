<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	const props = defineProps<{
		error: {
			statusCode: number;
			message: string;
		};
	}>();

	const goBack = () => {
		clearError();
		window.history.back();
	};

	const goHome = () => clearError({ redirect: '/member' });
</script>

<template>
	<DotBackground class="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-6">
		<div class="error-overview">
			<img src="/emojis/alien_3d.webp" alt="Alien 3D" class="h-24 w-24" />
			<span class="status-code">{{ props.error.statusCode }}</span>
			<h1 class="text-h2" v-if="props.error.statusCode === 404">
				Esta página no existe o ya no está disponible
			</h1>
			<h1 class="text-h2" v-else>Algo salió mal</h1>
			<p class="error-description">
				{{
					props.error.statusCode === 404
						? 'Es posible que el enlace haya caducado, o que la dirección esté mal escrita. Puedes regresar a donde estabas o ir a tu panel principal.'
						: props.error.message
				}}
			</p>
			<div class="flex gap-3">
				<button class="btn btn--secondary" @click="goBack">Regresar</button>
				<button class="btn" @click="goHome">
					Ir a mi panel
					<Icon icon="ion:home" />
				</button>
			</div>
		</div>
		<div class="shortcuts">
			<button class="pill uppercase">Mis reportes</button>
			<button class="pill uppercase">Nueva falla</button>
			<button class="pill uppercase">Nueva solicitud</button>
			<button class="pill uppercase">Notificaciones</button>
			<button class="pill uppercase">Mi perfil</button>
		</div>
	</DotBackground>
	<Footer />
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.error-overview {
		@apply my-auto flex flex-col items-center gap-4 text-center;
	}
	.status-code {
		@apply text-7xl font-black text-muted-foreground;
	}
	.error-description {
		@apply max-w-xs text-muted-foreground;
	}
	.shortcuts {
		@apply flex flex-wrap justify-center gap-3;
	}
</style>
