// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const bannerDir = resolve(
	fileURLToPath(new URL('.', import.meta.url)),
	'app/assets/images/banners',
);

const localeFiles = [
	'access-codes.json',
	'auth.json',
	'common.json',
	'departments.json',
	'enums.json',
	'head.json',
	'layout.json',
	'manager.json',
	'member.json',
	'notifications.json',
	'reports.json',
	'technician.json',
	'users.json',
];

export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',
	app: {
		head: {
			link: [
				{
					rel: 'icon',
					type: 'image/png',
					href: '/favicon/favicon-96x96.png',
					sizes: '96x96',
				},
				{ rel: 'icon', type: 'image/svg+xml', href: '/favicon/favicon.svg' },
				{ rel: 'shortcut icon', href: '/favicon/favicon.ico' },
				{
					rel: 'apple-touch-icon',
					sizes: '180x180',
					href: '/favicon/apple-touch-icon.png',
				},
			],
			meta: [{ name: 'apple-mobile-web-app-title', content: 'SRMUNI' }],
		},
	},
	devtools: { enabled: true },
	css: ['~/assets/css/main.css'],

	components: [
		{
			path: '~/components',
			pathPrefix: false,
			ignore: ['**/avatar/parts/**'],
		},
	],

	vite: {
		plugins: [tailwindcss()],
	},

	modules: ['@nuxt/content', '@nuxt/image', '@nuxtjs/color-mode', '@pinia/nuxt', '@vite-pwa/nuxt', '@nuxtjs/i18n'],

	image: {
		provider: 'ipx',
		dirs: [bannerDir],
	},

	colorMode: {
		classSuffix: '',
		preference: 'system',
		fallback: 'light',
		storageKey: 'color-mode',
	},

	pwa: {
		registerType: 'autoUpdate',
		injectRegister: 'auto',
		strategies: 'injectManifest',
		srcDir: 'service-worker',
		filename: 'sw.ts',
		manifest: {
			name: 'CUCSur - Reportes de Mantenimiento',
			short_name: 'CUCSur Reportes',
			description:
				'Sistema de Reportes de Mantenimiento y Solicitudes de Servicio Universitario',
			theme_color: '#3b82f6', // primary
			background_color: '#ffffff',
			display: 'standalone',
			orientation: 'portrait',
			scope: '/',
			start_url: '/',
			icons: [
				{
					src: '/favicon/favicon-96x96.png',
					sizes: '96x96',
					type: 'image/png',
					purpose: 'any',
				},
				{
					src: '/favicon/web-app-manifest-192x192.png',
					sizes: '192x192',
					type: 'image/png',
					purpose: 'any',
				},
				{
					src: '/favicon/web-app-manifest-512x512.png',
					sizes: '512x512',
					type: 'image/png',
					purpose: 'any',
				},
				{
					src: '/favicon/web-app-manifest-512x512.png',
					sizes: '512x512',
					type: 'image/png',
					purpose: 'maskable',
				},
			],
		},
		injectManifest: {
			globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
		},
		devOptions: {
			enabled: false,
			type: 'module',
		},
	},

	i18n: {
		defaultLocale: 'es',
		strategy: 'no_prefix',
		langDir: 'locales/',
		locales: [
			{ code: 'es', files: localeFiles.map((f) => `es/${f}`), name: 'Español' },
			{ code: 'en', files: localeFiles.map((f) => `en/${f}`), name: 'English' },
		],
	},

	runtimeConfig: {
		public: {
			apiBase: process.env.API_BASE_URL || 'http://localhost:3000/api',
			vapidPublicKey: process.env.NUXT_PUBLIC_VAPID_PUBLIC_KEY || '',
		},
	},
});
