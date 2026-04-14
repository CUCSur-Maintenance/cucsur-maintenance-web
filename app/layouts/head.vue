<script setup lang="ts">
	const route = useRoute();

	const links = [
		{ label: 'Panel de Aprobación', href: '/head' },
		{ label: 'Historial', href: '/head/history' },
		{ label: 'Nueva falla', href: '/head/reports/new-fault' },
		{ label: 'Nueva solicitud', href: '/head/reports/new-service' },
	];
</script>

<template>
	<DotBackground class="min-h-dvh w-full">
		<AppNavbar home-href="/head" notifications-href="/shared/notifications">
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
