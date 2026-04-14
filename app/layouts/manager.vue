<script setup lang="ts">
	const route = useRoute();

	const links = [
		{ label: 'Gestión Global', href: '/manager' },
		{ label: 'Usuarios y Deptos', href: '/manager/settings' },
		{ label: 'Estadísticas', href: '/manager/stats' },
		{ label: 'Nueva falla', href: '/manager/reports/new-fault' },
		{ label: 'Nueva solicitud', href: '/manager/reports/new-service' },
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
					{{ link.label }}
				</NuxtLink>
			</li>
		</AppNavbar>
		<div class="mx-auto max-w-7xl p-6">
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
	.navbar__link--active {
		@apply font-bold;
	}
	.navbar__link--inactive {
		@apply font-medium text-muted-foreground;
	}
</style>
