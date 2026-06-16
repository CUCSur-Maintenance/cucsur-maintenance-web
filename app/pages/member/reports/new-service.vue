<script setup lang="ts">
	useHead({ title: 'Nueva solicitud' });
	definePageMeta({
		middleware: 'auth',
		layout: 'member',
	});
</script>

<template>
	<ServiceForm />
</template>
