<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	const colorMode = useColorMode();
	const { locale, locales, setLocale } = useI18n();

	const availableLocales = computed(() =>
		locales.value.map((loc) =>
			typeof loc === 'string'
				? { code: loc, name: loc }
				: { code: loc.code, name: loc.name ?? loc.code },
		),
	);

	function handleLocaleChange(event: Event) {
		const target = event.target as HTMLSelectElement;
		setLocale(target.value as typeof locale.value);
	}
</script>

<template>
	<div class="settings-menu__item settings-menu__item--no-hover">
		<Icon icon="ion:contrast-outline" :width="18" :height="18" />
		<select v-model="colorMode.preference" aria-label="Tema" class="select flex-1">
			<option value="light">Claro</option>
			<option value="dark">Oscuro</option>
			<option value="system">Sistema</option>
		</select>
	</div>
	<div class="settings-menu__item settings-menu__item--no-hover">
		<Icon icon="ion:language-outline" :width="18" :height="18" />
		<select
			:value="locale"
			aria-label="Idioma"
			class="select flex-1"
			@change="handleLocaleChange"
		>
			<option v-for="loc in availableLocales" :key="loc.code" :value="loc.code">
				{{ loc.name }}
			</option>
		</select>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.settings-menu__item {
		@apply flex cursor-pointer items-center gap-2 px-3 py-2 text-sm font-medium text-on-surface transition-colors duration-100 hover:bg-sc-hover;
	}
	.settings-menu__item--no-hover {
		@apply cursor-default hover:bg-transparent;
	}
</style>
