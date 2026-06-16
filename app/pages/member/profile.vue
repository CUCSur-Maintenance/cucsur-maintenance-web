<script setup lang="ts">
	import { useAuthStore } from '~/stores/auth';

	definePageMeta({ layout: 'member', middleware: 'auth' });
	useHead({ title: 'Mi perfil' });

	const authStore = useAuthStore();
</script>

<template>
	<div class="page">
		<header class="page__header">
			<h1 class="page__title">Mi perfil</h1>
			<p class="text-label text-muted-foreground">
				{{ authStore.user?.name.split(' ')[0] || 'Usuario' }}
			</p>
		</header>
	</div>
</template>
