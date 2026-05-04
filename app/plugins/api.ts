import { defineNuxtPlugin, useRuntimeConfig, navigateTo } from '#app';
// TODO: Descomentar esto cuando el store de Pinia esté listo
// import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin<{ api: typeof $fetch }>((nuxtApp) => {
	const config = useRuntimeConfig();

	const api: typeof $fetch = $fetch.create({
		baseURL: config.public.apiBase,

		// Interceptor ANTES de enviar la petición
		onRequest({ options }) {
			// TODO: Fase 2 (Sprints de Auth). Descomentar para inyectar el JWT en cada petición.
			/*
        const authStore = useAuthStore()
        if (authStore.token) {
        options.headers = options.headers || {}
        // IMPORTANTE: Cast a HeadersInit para evitar errores de TS en Nuxt 3
        options.headers = {
            ...options.headers,
            Authorization: `Bearer ${authStore.token}`
        }
    }
    */
		},

		// Interceptor DESPUÉS de recibir un error
		async onResponseError({ response }) {
			// TODO: Fase 2 (Sprints de Auth). Descomentar para manejar sesiones expiradas.
			/*
      if (response.status === 401) {
        const authStore = useAuthStore()
        authStore.logout()
        // runWithContext es vital en Nuxt 3 para evitar errores de hidratación al redirigir desde un plugin
        await nuxtApp.runWithContext(() => navigateTo('/auth/login'))
      }
      */
			// Aquí puedes agregar un console.error global o una notificación toast (ej. Vue Sonner)
			// para mostrar los errores 400 (Bad Request) que mande NestJS si Zod/class-validator falla.
		},
	});

	// Exponemos la instancia globalmente
	return {
		provide: {
			api,
		},
	};
});
