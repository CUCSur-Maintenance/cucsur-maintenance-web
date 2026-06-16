<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { onClickOutside } from '@vueuse/core';

	const { homeHref, notificationsHref } = defineProps<{
		homeHref: string;
		notificationsHref: string;
	}>();

	const colorMode = useColorMode();

	const mobileMenuOpen = ref(false);

	const settingsOpen = ref(false);
	const settingsRef = ref<HTMLElement | null>(null);
	onClickOutside(settingsRef, () => (settingsOpen.value = false));

	const authStore = useAuthStore();

	function handleLogout() {
		authStore.clearSession();
		navigateTo('/auth/login');
	}
</script>

<template>
	<div class="navbar">
		<div class="navbar__logo-container shadow-low">
			<NuxtLink :to="homeHref">
				<img
					src="~/assets/images/logo.png"
					class="navbar__logo"
					alt="CUCSur"
					width="44px"
					height="44px"
				/>
				<span class="sr-only">CUCSur Sistema de Reportes de Mantenimiento</span>
			</NuxtLink>
			<button @click="mobileMenuOpen = !mobileMenuOpen" class="navbar__mobile-menu-button">
				<Icon
					:icon="mobileMenuOpen ? 'ion:close' : 'ion:menu'"
					class="navbar__mobile-menu-button-icon"
				/>
				<span class="sr-only">{{ mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú' }}</span>
			</button>
		</div>
		<nav class="navbar__links text-label shadow-low">
			<ul class="flex gap-2">
				<slot />
			</ul>
		</nav>
		<div class="navbar__buttons-group shadow-low">
			<a :href="notificationsHref" class="btn btn--secondary btn--square">
				<Icon icon="ion:notifications" />
				<span class="sr-only">Notificaciones</span>
			</a>
			<div ref="settingsRef" class="relative">
				<button class="btn btn--square" @click="settingsOpen = !settingsOpen">
					<Icon icon="ion:settings" />
					<span class="sr-only">Configuración</span>
				</button>
				<Transition
					enter-active-class="transition-all duration-150 ease-out"
					enter-from-class="opacity-0 translate-y-1"
					leave-active-class="transition-all duration-100 ease-in"
					leave-to-class="opacity-0 translate-y-1"
				>
					<div v-if="settingsOpen" class="settings-menu shadow-low">
						<a href="/member/profile" class="settings-menu__item">
							<Icon icon="ion:person-outline" :width="18" :height="18" />
							Mi perfil
						</a>
						<div class="settings-menu__divider" />
						<div class="settings-menu__item settings-menu__item--no-hover">
							<Icon icon="ion:contrast-outline" :width="18" :height="18" />
							<select v-model="colorMode.preference" class="select flex-1">
								<option value="light">Claro</option>
								<option value="dark">Oscuro</option>
								<option value="system">Sistema</option>
							</select>
						</div>
						<div class="mt-4 w-full py-2 pr-4 pl-3">
							<button class="btn btn--danger w-full text-sm" @click="handleLogout">
								Cerrar Sesión
							</button>
						</div>
					</div>
				</Transition>
			</div>
		</div>
	</div>

	<!-- Menú móvil -->
	<Transition
		enter-active-class="transition-transform duration-300 ease-out"
		enter-from-class="-translate-x-full"
		leave-active-class="transition-transform duration-200 ease-in"
		leave-to-class="-translate-x-full"
	>
		<div v-if="mobileMenuOpen" class="mobile-menu">
			<nav>
				<ul class="mobile-menu__links" @click="mobileMenuOpen = false">
					<slot />
				</ul>
			</nav>
		</div>
	</Transition>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.navbar {
		@apply sticky top-0 z-200 flex w-full justify-between px-2 pt-2;
	}
	.navbar__mobile-menu-button {
		@apply block cursor-pointer md:hidden;
	}
	.navbar__mobile-menu-button-icon {
		@apply size-8 text-muted-foreground;
	}
	.navbar__logo-container {
		@apply flex w-fit cursor-pointer items-center gap-2 rounded-[20px] bg-white p-2 dark:bg-zinc-950;
	}
	.navbar__logo {
		@apply aspect-square rounded-xl;
	}
	.navbar__links {
		@apply absolute top-2 left-1/2 hidden h-fit -translate-x-1/2 rounded-[20px] bg-white px-2 py-2 md:block dark:bg-black;
	}
	.navbar__buttons-group {
		@apply flex h-fit w-fit gap-2 rounded-xl bg-white pt-2 pr-3 pb-3 pl-2 dark:bg-zinc-950;
	}

	.settings-menu {
		@apply absolute top-[130%] -right-3 mt-2 flex w-48 flex-col overflow-hidden rounded-xl bg-white py-1 dark:bg-black;
	}
	.settings-menu__item {
		@apply flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-medium text-foreground transition-colors duration-100 hover:bg-background-focused;
	}
	.settings-menu__item--no-hover {
		@apply cursor-default hover:bg-transparent;
	}
	.settings-menu__divider {
		@apply my-1 border-t border-muted-border;
	}

	.mobile-menu {
		@apply fixed inset-0 z-190 flex flex-col items-center justify-center bg-background md:hidden;
	}
	.mobile-menu nav {
		@apply w-full max-w-xs px-10;
	}
	.mobile-menu__links {
		@apply flex flex-col gap-6 font-display text-2xl underline;
	}
</style>
