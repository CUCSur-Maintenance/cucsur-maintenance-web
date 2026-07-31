<script setup lang="ts">
	import DepartmentDetail from '~/components/department/DepartmentDetail.vue';
	import { useAuthStore } from '~/stores/auth';

	definePageMeta({ layout: 'head' });
	useHead({ title: 'Mi Departamento' });

	const authStore = useAuthStore();
	const departmentId = authStore.user?.department?.id;

	if (!departmentId) {
		// ponytail: handle edge case where department head is not assigned to a department yet
		throw createError({
			statusCode: 400,
			statusMessage: 'No tienes un departamento asignado.',
		});
	}
</script>

<template>
	<DepartmentDetail :department-id="departmentId" />
</template>
