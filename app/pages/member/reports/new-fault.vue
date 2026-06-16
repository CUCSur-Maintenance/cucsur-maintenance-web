<script setup lang="ts">
	useHead({ title: 'Nueva falla' });
	definePageMeta({
		middleware: 'auth',
		layout: 'member',
	});
</script>

<template>
	<FaultForm />
</template>
