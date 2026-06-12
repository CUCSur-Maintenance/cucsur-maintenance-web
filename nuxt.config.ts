/// <reference types="node" />
// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
				compatibilityDate: '2025-07-15',
				devtools: { enabled: true },
				css: ['~/assets/css/main.css'],

				components: [
								{
												path: '~/components',
												pathPrefix: false,
								},
				],

				vite: {
								plugins: [tailwindcss()],
				},

				modules: ['@nuxt/image', '@nuxtjs/color-mode', '@pinia/nuxt'],
				image: {
								provider: 'ipx',
				},
				colorMode: {
								classSuffix: '',
								preference: 'system',
								fallback: 'light',
								storageKey: 'color-mode',
				},

				runtimeConfig: {
								public: {
												apiBase: process.env.API_BASE_URL || 'http://localhost:3000/api',
								},
				},
});