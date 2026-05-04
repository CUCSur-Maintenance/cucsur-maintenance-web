<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	const route = useRoute();

	const links = [
		{ label: 'Inicio', href: '/manager' },
		{ label: 'Usuarios', href: '/manager/users' },
		{ label: 'Departamentos', href: '/manager/departments' },
		{ label: 'Nueva falla', href: '/manager/reports/new-fault', icon: "ion:add" },
		{ label: 'Nueva solicitud', href: '/manager/reports/new-service', icon: "ion:add" },
	];
</script>

<template>
	<DotBackground class="min-h-dvh w-full">
		<AppNavbar home-href="/manager" notifications-href="/shared/notifications">
			<li v-for="link in links" :key="link.href">
				<NuxtLink
					:to="link.href"
					class="navbar__link"
					:class="
						route.path === link.href ? 'navbar__link--active' : 'navbar__link--inactive'
					"
				>
					<div class="flex gap-1 items-center">
						<span>{{ link.label }}</span>
						<Icon v-if="link.icon" :icon="link.icon" width="12" />
					</div>
				</NuxtLink>
			</li>
		</AppNavbar>
		<div class="mx-auto max-w-350 p-2 sm:p-4 lg:p-6">
			<slot />
		</div>
		<Footer />
	</DotBackground>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.navbar__link {
		@apply cursor-pointer text-nowrap;
	}
	.navbar__link > div {
		@apply rounded-2xl bg-zinc-50 px-3 py-1 border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700;
	}
	.navbar__link--active {
		@apply font-bold;
	}
	.navbar__link--inactive {
		@apply font-medium text-muted-foreground;
	}
</style>
