import { useAuthStore } from '~/stores/auth';
import { Role } from '~/types/domain.types';

export default defineNuxtRouteMiddleware((to, from) => {
	if (
		to.path === '/auth/login' ||
		to.path === '/auth/register' ||
		to.path === '/auth/register-with-code'
	)
		return;

	const authStore = useAuthStore();

	if (!authStore.isAuthenticated) {
		return navigateTo('/auth/login');
	}

	const expectedRolePrefix = ROLE_ROUTE_MAP[authStore.userRole as Role] || 'member';

	if (to.path === '/') {
		return navigateTo(`/${expectedRolePrefix}`);
	}

	const protectedRoles = ['member', 'head', 'technician', 'manager'];
	const requestedRole = protectedRoles.find((role) => to.path.startsWith(`/${role}`));

	if (requestedRole && requestedRole !== expectedRolePrefix) {
		return navigateTo(`/${expectedRolePrefix}`);
	}
});
