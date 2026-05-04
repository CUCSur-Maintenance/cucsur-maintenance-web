<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'auth' });
	useHead({ title: 'Inicia sesión' });

	const password = ref('');
	const showPassword = ref(false);
</script>

<template>
	<main class="login shadow-low">
		<div class="login__image">
			<img src="~assets/images/cucsur.webp" alt="Centro Universitario de la Costa Sur" />
		</div>
		<div class="login__content">
			<nuxt-link to="/auth/register" class="text-caption self-end underline">
				¿No tienes una cuenta? <span class="font-bold uppercase">¡Regístrate!</span>
			</nuxt-link>
			<img
				src="~/assets/images/logo.png"
				alt="CUCSur"
				width="56px"
				height="56px"
				class="login__logo"
			/>
			<div class="flex flex-col">
				<h1 class="text-3xl">CUCSur</h1>
				<h2 class="text-xl text-muted-foreground">Reportes de Mantenimiento</h2>
			</div>
			<form action="" class="login__form">
				<div class="flex flex-1 flex-col justify-center">
					<div class="input-group">
						<label class="input-label"
							>Correo Electrónico<span class="text-danger">*</span></label
						>
						<div class="input-box">
							<span class="input-icon">
								<Icon icon="ion:mail-outline" :width="24" :height="24" />
							</span>
							<input
								class="input-field"
								type="text"
								placeholder="Ingrese su correo electrónico"
							/>
						</div>
					</div>
					<div class="input-group">
						<label class="input-label"
							>Contraseña<span class="text-danger">*</span></label
						>
						<div class="input-box">
							<span class="input-icon">
								<Icon icon="ion:lock-closed-outline" :width="24" :height="24" />
							</span>
							<input
								v-model="password"
								class="input-field"
								:type="showPassword ? 'text' : 'password'"
								placeholder="••••••••"
							/>
							<button
								type="button"
								class="input-toggle"
								@click="showPassword = !showPassword"
							>
								<Icon
									:icon="showPassword ? 'ion:eye-off-outline' : 'ion:eye-outline'"
									:width="24"
									:height="24"
								/>
							</button>
						</div>
					</div>
				</div>
				<button class="btn self-end">¡ACCEDER!</button>
			</form>
		</div>
	</main>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.login {
		@apply w-full max-w-4xl grid-cols-2 gap-6 rounded-2xl bg-white p-6 sm:grid sm:min-h-140 dark:bg-zinc-950;
		animation: login-enter 1s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes login-enter {
		from {
			opacity: 0.5;
			transform: translateY(32px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.login__image {
		@apply hidden overflow-hidden rounded-xl sm:block;

		img {
			@apply h-full w-full object-cover;
		}
	}
	.login__content {
		@apply flex flex-col gap-4;
	}
	.login__logo {
		@apply aspect-square rounded-xl;
	}
	.login__form {
		@apply flex h-full flex-col gap-4;
	}
</style>
