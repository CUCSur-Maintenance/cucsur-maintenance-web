<script setup lang="ts">
	import { ref, computed, watch } from 'vue';
	import { Icon } from '@iconify/vue';
	import {
		type AvatarConfig,
		AVATAR_CATALOG,
		AVATAR_LABELS,
		DEFAULT_AVATAR,
	} from '~/constants/avatarConfig';
	import HumationAvatar from './HumationAvatar.vue';
	import BaseModal from '../BaseModal.vue';

	const isOpen = defineModel<boolean>({ default: false });

	const props = defineProps<{
		initialConfig?: Partial<AvatarConfig> | null;
	}>();

	const emit = defineEmits<{
		save: [config: AvatarConfig];
	}>();

	// Copia local para editar sin guardar
	const localConfig = ref<AvatarConfig>({ ...DEFAULT_AVATAR });

	watch(
		() => props.initialConfig,
		(newVal) => {
			localConfig.value = {
				...DEFAULT_AVATAR,
				...newVal,
			};
		},
		{ immediate: true, deep: true },
	);

	// Sub-pestaña para partes: 'head' | 'body' | 'glasses' | 'cat' | 'item'
	const activeSlot = ref<keyof typeof AVATAR_CATALOG.slots>('head');

	// Colores activos que cambian dependiendo de la parte seleccionada
	const activeColors = computed(() => {
		const list = [];
		if (activeSlot.value === 'head') {
			list.push(colorsMetadata.find((c) => c.id === 'skin'));
			list.push(colorsMetadata.find((c) => c.id === 'hair'));
		} else if (activeSlot.value === 'body') {
			list.push(colorsMetadata.find((c) => c.id === 'clothes'));
		}
		// Siempre permitir cambiar el fondo
		list.push(colorsMetadata.find((c) => c.id === 'background'));
		return list.filter(Boolean) as (typeof colorsMetadata)[number][];
	});

	// Obtiene la configuración de previsualización para una opción de parte específica sin tocar el estado reactivo principal
	function getPreviewConfig(optId: string) {
		return {
			...localConfig.value,
			[activeSlot.value]: optId,
			background: 'transparent',
		};
	}

	const slotsMetadata = [
		{ id: 'head', name: 'Peinado', icon: 'ion:person' },
		{ id: 'body', name: 'Ropa', icon: 'ion:shirt' },
		{ id: 'glasses', name: 'Lentes', icon: 'ion:glasses' },
		{ id: 'cat', name: 'Mascota', icon: 'ion:paw' },
		{ id: 'item', name: 'Accesorio', icon: 'ion:gift' },
	] as const;

	const colorsMetadata = [
		{ id: 'skin', name: 'Piel', icon: 'ion:color-palette-outline' },
		{ id: 'hair', name: 'Cabello', icon: 'ion:sparkles-outline' },
		{ id: 'clothes', name: 'Ropa', icon: 'ion:color-fill-outline' },
		{ id: 'background', name: 'Fondo', icon: 'ion:image-outline' },
	] as const;

	// Obtener etiqueta legible de las opciones de partes
	function getOptionLabel(slot: string, id: string) {
		const key = `${slot}-${id}`;
		if (AVATAR_LABELS[key]) return AVATAR_LABELS[key];
		if (id === '000') return 'Ninguno';
		return `Opción ${parseInt(id, 10)}`;
	}

	// Randomizar avatar
	function randomize() {
		const randomSlotId = (slotKey: keyof typeof AVATAR_CATALOG.slots) => {
			const list = AVATAR_CATALOG.slots[slotKey];
			return list[Math.floor(Math.random() * list.length)]!;
		};

		const randomColorValue = (colorKey: keyof typeof AVATAR_CATALOG.colors) => {
			const list = AVATAR_CATALOG.colors[colorKey];
			return list[Math.floor(Math.random() * list.length)]!;
		};

		const showCat = Math.random() > 0.5;

		localConfig.value = {
			head: randomSlotId('head'),
			body: randomSlotId('body'),
			glasses: randomSlotId('glasses'),
			item: !showCat ? randomSlotId('item') : '000',
			cat: showCat ? randomSlotId('cat') : '000',
			skin: localConfig.value.skin,
			hair: localConfig.value.hair,
			clothes: randomColorValue('clothes'),
			background: randomColorValue('background'),
		};
	}

	function handleSave() {
		emit('save', { ...localConfig.value });
		isOpen.value = false;
	}

	function handleClose() {
		isOpen.value = false;
	}
</script>

<template>
	<BaseModal v-model="isOpen" title="¡Personaliza tu Avatar!" size="5xl">
		<div class="grid grid-cols-1 gap-8 py-4 md:grid-cols-12">
			<!-- Columna Izquierda: Vista Previa y Botón Aleatorio -->
			<div class="flex flex-col items-center justify-start gap-4 md:col-span-4">
				<HumationAvatar :config="localConfig" size="220" />

				<button type="button" class="btn mt-2 uppercase" @click="randomize">
					<Icon icon="ion:shuffle-outline" class="text-xl" />
					Aleatorio
				</button>
			</div>

			<!-- Columna Derecha: Controles de personalización -->
			<div class="flex flex-col gap-4 md:col-span-8">
				<!-- Pestañas de Slots (Cabeza, Cuerpo, Lentes, Mascota, Accesorio) -->
				<div class="flex flex-wrap gap-2">
					<button
						v-for="slot in slotsMetadata"
						:key="slot.id"
						type="button"
						class="pill flex items-center gap-1.5"
						:class="activeSlot === slot.id ? 'bg-primary text-white' : ''"
						@click="activeSlot = slot.id"
					>
						<Icon :icon="slot.icon" />
						{{ slot.name }}
					</button>
				</div>

				<!-- Selector de opciones de Partes -->
				<div class="max-h-80 overflow-y-auto rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-800">
					<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
						<button
							v-for="optId in AVATAR_CATALOG.slots[activeSlot]"
							:key="optId"
							type="button"
							class="flex items-center overflow-hidden rounded-2xl border-3 text-left shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform duration-300 ease-in-out hover:-translate-y-0.5"
							:class="
								localConfig[activeSlot] === optId
									? 'border-black bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-black'
									: 'border-black bg-white text-black dark:bg-zinc-950 dark:text-white'
							"
							@click="localConfig[activeSlot] = optId"
						>
							<!-- Mini avatar render para previsualización real del elemento -->
							<div
								class="flex shrink-0 items-center justify-center overflow-hidden border-r-2 border-black bg-blue-100 dark:bg-zinc-800"
							>
								<HumationAvatar
									:config="getPreviewConfig(optId)"
									size="72"
									class="border-none! bg-transparent! shadow-none!"
								/>
							</div>

							<div class="flex min-w-0 flex-col p-3">
								<span class="text-xs leading-tight font-bold">{{
									getOptionLabel(activeSlot, optId)
								}}</span>
							</div>
						</button>
					</div>
				</div>

				<!-- Selector de opciones de Colores Relacionados (Debajo) -->
				<div v-if="activeColors.length > 0" class="flex flex-col gap-4">
					<div
						v-for="colorAttr in activeColors"
						:key="colorAttr.id"
						class="flex flex-col gap-2"
					>
						<span
							class="flex items-center gap-1.5 text-xs font-bold text-zinc-700 uppercase dark:text-zinc-300"
						>
							<Icon :icon="colorAttr.icon" />
							Color de {{ colorAttr.name }}
						</span>
						<div
							class="rounded-2xl border-3 border-black bg-zinc-50 p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:bg-zinc-900"
						>
							<div class="flex flex-wrap items-center justify-start gap-3">
								<button
									v-for="color in AVATAR_CATALOG.colors[colorAttr.id]"
									:key="color"
									type="button"
									class="relative flex h-10 w-10 items-center justify-center rounded-full border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all hover:scale-105 active:scale-95"
									:style="{ backgroundColor: color }"
									@click="localConfig[colorAttr.id] = color"
								>
									<span
										v-if="
											localConfig[colorAttr.id].toLowerCase() ===
											color.toLowerCase()
										"
										class="absolute inset-0 m-auto h-3 w-3 rounded-full border-2 border-white"
										:style="{ backgroundColor: '#000000' }"
									/>
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Acciones del Modal (Footer) -->
		<template #footer>
			<button type="button" class="btn btn--nothing uppercase" @click="handleClose">
				Cancelar
			</button>
			<button type="button" class="btn uppercase" @click="handleSave">Guardar</button>
		</template>
	</BaseModal>
</template>
