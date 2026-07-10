import { defineStore } from 'pinia';
import { Role } from '~/types/prisma-enums';

export interface User {
	id: string;
	email: string;
	name: string;
	role: Role;
	department?: {
		id: string;
		name: string;
	};
	avatar?: any;
}

export const useAuthStore = defineStore('auth', () => {
	const tokenCookie = useCookie<string | null>('authToken', { maxAge: 60 * 60 * 24 * 7 });
	const userCookie = useCookie<User | null>('authUser', { maxAge: 60 * 60 * 24 * 7 });

	const token = ref<string | null>(tokenCookie.value || null);
	const user = ref<User | null>(userCookie.value || null);

	const isAuthenticated = computed(() => !!token.value);
	const userRole = computed(() => user.value?.role || null);

	function setSession(newToken: string, newUser: User) {
		token.value = newToken;
		user.value = newUser;

		tokenCookie.value = newToken;
		userCookie.value = newUser;
	}

	function clearSession() {
		token.value = null;
		user.value = null;

		tokenCookie.value = null;
		userCookie.value = null;
	}

	return {
		token,
		user,
		isAuthenticated,
		userRole,
		setSession,
		clearSession,
	};
});
