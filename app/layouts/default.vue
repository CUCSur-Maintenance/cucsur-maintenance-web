<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	import { onClickOutside } from '@vueuse/core';

	const colorMode = useColorMode();
	const menuOpen = ref(false);
	const menuRef = ref<HTMLElement | null>(null);
	onClickOutside(menuRef, () => (menuOpen.value = false));
</script>

<template>
	<DotBackground class="bg">
		<div class="navbar">
			<div class="navbar__icon-container shadow-low">
				<Logo size-class="h-11 w-11" :with-shadow="false" />
				<Icon icon="ion:menu" class="navbar__logo" />
				<span class="sr-only">Inicio</span>
			</div>
			<div class="navbar__buttons-group shadow-low">
				<div ref="menuRef" class="relative">
					<button class="btn btn--square" @click="menuOpen = !menuOpen">
						<Icon icon="ion:settings" />
						<span class="sr-only">Configuración</span>
					</button>
					<Transition
						enter-active-class="transition-all duration-150 ease-out"
						enter-from-class="opacity-0 translate-y-1"
						leave-active-class="transition-all duration-100 ease-in"
						leave-to-class="opacity-0 translate-y-1"
					>
						<div v-if="menuOpen" class="settings-menu shadow-low">
							<div class="settings-menu__item settings-menu__item--no-hover">
								<Icon icon="ion:contrast-outline" :width="18" :height="18" />
								<select v-model="colorMode.preference" class="select flex-1">
									<option value="light">Claro</option>
									<option value="dark">Oscuro</option>
									<option value="system">Sistema</option>
								</select>
							</div>
						</div>
					</Transition>
				</div>
			</div>
		</div>
		<div class="p-6">
			<slot />
		</div>
	</DotBackground>
	<Footer />
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.bg {
		@apply min-h-dvh w-full;
	}
	.navbar {
		@apply sticky top-0 z-200 flex w-full justify-between px-2 pt-2;
	}
	.navbar__logo {
		@apply block size-8 text-muted-foreground md:hidden;
	}
	.navbar__icon-container {
		@apply flex w-fit cursor-pointer items-center gap-2 rounded-[20px] bg-white p-2 dark:bg-zinc-950;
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
</style>
