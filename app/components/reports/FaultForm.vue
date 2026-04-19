<script setup lang="ts">
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import { FaultType, ImpactLevel, ReportType } from '~/types/prisma-enums';
	import { FAULT_SUBCATEGORIES } from '~/constants/subcategories';
	import { CreateFaultSchema } from '#imports';
	import { Icon } from '@iconify/vue';

	const isUploading = ref(false);

	const { values, errors, meta, defineField, handleSubmit, isSubmitting, resetField } = useForm({
		validationSchema: toTypedSchema(CreateFaultSchema),
		initialValues: {
			type: ReportType.FAULT,
			impact: ImpactLevel.LOW,
			faultType: undefined,
			subcategory: '',
		},
	});

	const [faultType] = defineField('faultType');
	const [subcategory] = defineField('subcategory');
	const [sede] = defineField('sede');
	const [location] = defineField('location');
	const [description] = defineField('description');
	const [impact] = defineField('impact');
	const [evidenceUrls] = defineField('evidenceUrls');

	const faultTypeOptions = [
		{
			value: FaultType.ELECTRICAL,
			label: 'Eléctrica',
			icon: 'ion:flash-outline',
			color: 'var(--color-brutalist-yellow)',
			textColor: '#18181b',
		},
		{
			value: FaultType.PLUMBING,
			label: 'Plomería',
			icon: 'ion:water-outline',
			color: 'var(--color-brutalist-cyan)',
			textColor: '#18181b',
		},
		{
			value: FaultType.AC,
			label: 'Climatización',
			icon: 'ion:snow-outline',
			color: 'var(--color-brutalist-purple)',
			textColor: '#ffffff',
		},
		{
			value: FaultType.COMPUTER,
			label: 'Cómputo',
			icon: 'ion:desktop-outline',
			color: 'var(--color-brutalist-green)',
			textColor: '#18181b',
		},
		{
			value: FaultType.FURNITURE,
			label: 'Mobiliario',
			icon: 'ion:cube-outline',
			color: 'var(--color-brutalist-orange)',
			textColor: '#18181b',
		},
	];

	const impactOptions = [
		{
			value: ImpactLevel.LOW,
			title: 'No afecta',
			desc: 'Problema estético o ruido leve, las actividades continúan normal.',
			color: '#10b981',
		},
		{
			value: ImpactLevel.MEDIUM,
			title: 'Afecta parcialmente',
			desc: 'Hay alternativas disponibles, pero el trabajo se ve limitado.',
			color: '#fbbf24',
		},
		{
			value: ImpactLevel.HIGH,
			title: 'Detiene la operación',
			desc: 'Las actividades no pueden continuar hasta que se resuelva.',
			color: '#ff6b6b',
		},
	];

	const OTHER_SENTINEL = '__other__';
	const MAX_IMAGES = 2;
	const MAX_FILE_SIZE_MB = 7;

	const previewUrl = ref<string | null>(null);

	const subcategoryRadio = ref('');
	const customSubcategoryText = ref('');

	const availableSubcategories = computed(() => {
		if (!values.faultType) return [];
		return FAULT_SUBCATEGORIES[values.faultType as FaultType];
	});

	watch(subcategoryRadio, (val) => {
		if (val === OTHER_SENTINEL) {
			resetField('subcategory');
		} else {
			subcategory.value = val;
			customSubcategoryText.value = '';
		}
	});

	watch(customSubcategoryText, (val) => {
		if (subcategoryRadio.value === OTHER_SENTINEL) {
			subcategory.value = val;
		}
	});

	function selectFaultType(type: FaultType) {
		faultType.value = type;
		resetField('subcategory');
		subcategoryRadio.value = '';
		customSubcategoryText.value = '';
	}

	const onSubmit = handleSubmit(async (values) => {
		try {
			console.log('Datos validados listos para enviar', values);
			// await $fetch('/api/reports', {
			// 	method: 'POST',
			// 	body: values,
			// });
		} catch (e) {
			console.log('Error al enviar', e);
		}
	});

	function compressImage(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const img = new Image();
			const objectUrl = URL.createObjectURL(file);
			img.onload = () => {
				const MAX_W = 1280;
				const MAX_H = 720;
				let { width, height } = img;
				if (width > MAX_W || height > MAX_H) {
					const ratio = Math.min(MAX_W / width, MAX_H / height);
					width = Math.round(width * ratio);
					height = Math.round(height * ratio);
				}
				const canvas = document.createElement('canvas');
				canvas.width = width;
				canvas.height = height;
				canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
				URL.revokeObjectURL(objectUrl);
				resolve(canvas.toDataURL('image/jpeg', 0.72));
			};
			img.onerror = () => {
				URL.revokeObjectURL(objectUrl);
				reject(new Error('No se pudo leer la imagen'));
			};
			img.src = objectUrl;
		});
	}

	async function handleFileChange(event: Event) {
		const target = event.target as HTMLInputElement;
		if (!target.files?.length) return;

		isUploading.value = true;

		const files = Array.from(target.files);

		const currentCount = evidenceUrls.value?.length || 0;
		if (currentCount + files.length > MAX_IMAGES) {
			alert(`Máximo ${MAX_IMAGES} fotos permitidas`);
			isUploading.value = false;
			return;
		}

		const oversized = files.find((f) => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
		if (oversized) {
			alert(`El archivo "${oversized.name}" supera el límite de ${MAX_FILE_SIZE_MB} MB`);
			isUploading.value = false;
			target.value = '';
			return;
		}

		try {
			const compressed = await Promise.all(files.map(compressImage));
			evidenceUrls.value = [...(evidenceUrls.value || []), ...compressed];
		} catch {
			alert('Error al procesar una imagen. Intenta con otra.');
		}

		isUploading.value = false;
		target.value = '';
	}

	function removeImage(index: number) {
		const updated = [...(evidenceUrls.value || [])];
		updated.splice(index, 1);
		evidenceUrls.value = updated;
	}

	function openPreview(url: string) {
		previewUrl.value = url;
	}

	function closePreview() {
		previewUrl.value = null;
	}
</script>

<template>
	<header class="page-header">
		<img
			class="page-header__bg"
			src="~/assets/images/header-new-fault.webp"
			alt=""
			aria-hidden="true"
		/>
		<div class="page-header__overlay"></div>
		<div class="page-header__content">
			<img
				class="page-header__emoji"
				src="~/assets/images/emojis/construction_3d.webp"
				alt="Falla"
				width="48"
				height="48"
			/>
			<h1 class="page-header__title">Reportar una falla</h1>
		</div>
	</header>
	<form @submit="onSubmit">
		<fieldset>
			<legend class="text-body-bold">Tipo de falla<span class="text-danger">*</span></legend>
			<span v-if="errors.faultType" class="input-error mb-2 block">{{
				errors.faultType
			}}</span>
			<div class="fault-type-grid">
				<button
					v-for="option in faultTypeOptions"
					:key="option.value"
					type="button"
					:class="[
						'fault-type-card',
						{ 'fault-type-card--active': faultType === option.value },
					]"
					:style="
						faultType === option.value
							? { backgroundColor: option.color, color: option.textColor }
							: {}
					"
					@click="selectFaultType(option.value)"
				>
					<Icon :icon="option.icon" width="28px" height="28px" />
					<span>{{ option.label }}</span>
				</button>
			</div>

			<Transition name="slide-down">
				<div v-if="faultType" class="subcategory-section">
					<p class="input-label">Subcategoría<span>*</span></p>
					<div class="radio-group">
						<label
							v-for="sub in availableSubcategories"
							:key="sub"
							:class="[
								'radio-option',
								{ 'radio-option--active': subcategoryRadio === sub },
							]"
						>
							<input
								v-model="subcategoryRadio"
								type="radio"
								name="subcategory"
								:value="sub"
								class="sr-only"
							/>
							<span class="radio-dot"></span>
							{{ sub }}
						</label>
						<label
							:class="[
								'radio-option',
								{ 'radio-option--active': subcategoryRadio === OTHER_SENTINEL },
							]"
						>
							<input
								v-model="subcategoryRadio"
								type="radio"
								name="subcategory"
								:value="OTHER_SENTINEL"
								class="sr-only"
							/>
							<span class="radio-dot"></span>
							Otro
						</label>
					</div>
					<Transition name="slide-down">
						<div
							v-if="subcategoryRadio === OTHER_SENTINEL"
							class="input-group mt-3 mb-0"
						>
							<div :class="['input-box', { 'input-box--error': errors.subcategory }]">
								<span class="input-icon">
									<Icon
										icon="ion:create-outline"
										class="text-muted-foreground"
										width="24px"
										height="24px"
									/>
								</span>
								<input
									v-model="customSubcategoryText"
									type="text"
									class="input-field"
									placeholder="Describe brevemente el tipo de falla..."
									autofocus
								/>
							</div>
						</div>
					</Transition>
					<span v-if="errors.subcategory" class="input-error">{{
						errors.subcategory
					}}</span>
				</div>
			</Transition>
		</fieldset>
		<fieldset>
			<legend class="text-body-bold">Detalles<span class="text-danger">*</span></legend>
			<textarea
				v-model="description"
				name="description"
				id="description"
				:class="['textarea', 'min-h-35', { 'textarea--error': errors.description }]"
				placeholder="Describe el problema"
			></textarea>
			<span v-if="errors.description" class="input-error mt-1 block">{{
				errors.description
			}}</span>
		</fieldset>
		<fieldset>
			<legend class="text-body-bold">Ubicación</legend>
			<label for="sede" class="input-label block">Sede<span>*</span></label>
			<select
				v-model="sede"
				name="sede"
				id="sede"
				:class="['select mb-6', { 'select--error': errors.sede }]"
			>
				<option :value="undefined" disabled>Selecciona una sede...</option>
				<option value="CUCSUR_AUTLAN">CUCSur - Autlán Centro</option>
				<option value="CUCSUR_ANONAS">Nueva Sede CUCSur (Anonas)</option>
				<option value="CUCSUR_EL_GRULLO">CUCSur - Sede El Grullo</option>
				<option value="CUCSUR_POSGRADOS">CUCSur - Posgrados</option>
			</select>
			<span v-if="errors.sede" class="input-error mb-4 block">{{ errors.sede }}</span>
			<div class="input-group">
				<label for="location" class="input-label">Edificio / Aula<span>*</span></label>
				<div :class="['input-box', { 'input-box--error': errors.location }]">
					<span class="input-icon">
						<Icon
							icon="ion:business-outline"
							class="text-muted-foreground"
							width="24px"
							height="24px"
						/>
					</span>
					<input
						v-model="location"
						type="text"
						name="location"
						id="location"
						class="input-field"
						placeholder="(Ej. C4), (Ej. Edificio C, aula 4)"
					/>
				</div>
				<span v-if="errors.location" class="input-error">{{ errors.location }}</span>
			</div>
		</fieldset>
		<fieldset>
			<legend class="text-body-bold">Evidencia (Opcional)</legend>
			<p class="mt-1 mb-3 text-sm text-muted-foreground">
				Adjunta hasta {{ MAX_IMAGES }} fotos del problema.
			</p>
			<div v-if="evidenceUrls?.length" class="evidence-grid">
				<div v-for="(url, i) in evidenceUrls" :key="url" class="evidence-item">
					<img
						:src="url"
						alt="Evidencia"
						class="evidence-img"
						@click="openPreview(url)"
					/>
					<button
						type="button"
						class="evidence-remove"
						@click="removeImage(i)"
						aria-label="Eliminar imagen"
					>
						<Icon icon="ion:close" width="14px" height="14px" />
					</button>
				</div>
				<label
					v-if="(evidenceUrls?.length || 0) < MAX_IMAGES"
					class="evidence-add"
					:aria-disabled="isUploading"
				>
					<input
						type="file"
						accept="image/*"
						class="sr-only"
						multiple
						@change="handleFileChange"
					/>
					<Icon icon="ion:add" width="24px" height="24px" />
				</label>
			</div>
			<label v-else class="evidence-empty">
				<input
					type="file"
					accept="image/*"
					class="sr-only"
					multiple
					@change="handleFileChange"
				/>
				<Icon
					icon="ion:camera-outline"
					width="32px"
					height="32px"
					class="text-muted-foreground"
				/>
				<span class="text-sm font-medium">Agregar fotos</span>
				<span class="text-xs text-muted-foreground"> máx. {{ MAX_IMAGES }}</span>
			</label>
		</fieldset>
		<fieldset>
			<legend class="text-body-bold">Impacto<span class="text-danger">*</span></legend>
			<p class="mt-1 mb-3 text-sm text-muted-foreground">
				¿Esta falla impide las actividades normales?
			</p>
			<div class="impact-group">
				<label
					v-for="option in impactOptions"
					:key="option.value"
					:class="['impact-option', { 'impact-option--active': impact === option.value }]"
					:style="impact === option.value ? { borderColor: option.color } : {}"
				>
					<input
						v-model="impact"
						type="radio"
						name="impact"
						:value="option.value"
						class="sr-only"
					/>
					<span
						class="impact-indicator"
						:style="{ backgroundColor: option.color }"
					></span>
					<span class="impact-content">
						<span class="impact-title">{{ option.title }}</span>
						<span class="impact-desc">{{ option.desc }}</span>
					</span>
					<Icon
						v-if="impact === option.value"
						icon="ion:checkmark-circle"
						class="impact-check ml-auto shrink-0"
						:style="{ color: option.color }"
						width="22px"
						height="22px"
					/>
				</label>
			</div>
		</fieldset>
		<button
			type="submit"
			:disabled="!meta.valid || isSubmitting"
			:class="['btn', { 'btn--disabled': !meta.valid }]"
		>
			Finalizar y Reportar
			<Icon icon="ion:send" width="24px" height="24px" />
		</button>
	</form>

	<Teleport to="body">
		<Transition name="fade">
			<div v-if="previewUrl" class="preview-overlay" @click.self="closePreview">
				<button
					class="preview-close"
					type="button"
					aria-label="Cerrar"
					@click="closePreview"
				>
					<Icon icon="ion:close" width="20px" height="20px" />
				</button>
				<img :src="previewUrl" alt="Vista previa" class="preview-img" />
			</div>
		</Transition>
	</Teleport>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.page-header {
		@apply relative mx-auto mb-6 max-w-2xl overflow-hidden rounded-2xl;
	}
	.page-header__bg {
		@apply block h-48 w-full object-cover;
	}
	.page-header__overlay {
		@apply absolute inset-0;
		background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, transparent 65%);
	}
	.page-header__content {
		@apply absolute bottom-0 left-0 flex items-center gap-3 p-5;
	}
	.page-header__emoji {
		@apply drop-shadow-md;
	}
	.page-header__title {
		@apply text-2xl font-bold text-white drop-shadow-md;
	}

	form {
		@apply mx-auto flex max-w-2xl flex-col justify-end gap-4;
	}
	form button[type='submit'] {
		@apply ml-auto;
	}
	fieldset {
		@apply w-full rounded-xl bg-white p-4 dark:bg-zinc-950;
	}

	.fault-type-grid {
		@apply mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5;
	}
	.fault-type-card {
		@apply flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-foreground bg-background px-2 py-3 text-foreground transition-all duration-100 ease-out select-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);

		span {
			@apply font-sans text-xs font-semibold;
		}
	}
	.fault-type-card--active {
		@apply active:translate-x-0.5 active:translate-y-0.5;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);
	}

	.subcategory-section {
		@apply mt-4;
	}

	.radio-group {
		@apply mt-2 flex flex-col gap-2;
	}
	.radio-option {
		@apply flex cursor-pointer items-center gap-2.5 font-sans text-sm font-medium text-foreground select-none;
	}
	.radio-dot {
		@apply size-4 shrink-0 rounded-full border-2 border-foreground transition-all duration-100;
	}
	.radio-option--active .radio-dot {
		@apply border-[5px] border-primary;
	}
	.radio-option--active {
		@apply font-bold;
	}

	.impact-group {
		@apply flex flex-col gap-2;
	}
	.impact-option {
		@apply flex cursor-pointer items-center gap-3 rounded-xl border-2 border-foreground bg-background p-3 transition-all duration-100 select-none;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);
	}
	.impact-option--active {
		@apply border-foreground bg-background-focused;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);
	}
	.impact-option--active .impact-title {
		@apply font-bold;
	}
	.impact-indicator {
		@apply size-3 shrink-0 rounded-full;
	}
	.impact-content {
		@apply flex flex-col gap-0.5;
	}
	.impact-title {
		@apply font-sans text-sm font-medium text-foreground;
	}
	.impact-desc {
		@apply font-sans text-xs text-muted-foreground;
	}

	.select--error {
		@apply border-danger;
	}
	.textarea--error {
		@apply border-danger;
	}

	.evidence-grid {
		@apply flex flex-wrap gap-2;
	}
	.evidence-item {
		@apply relative size-24 overflow-hidden rounded-xl border-2 border-foreground;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);
	}
	.evidence-img {
		@apply size-full cursor-zoom-in object-cover;
	}
	.evidence-remove {
		@apply absolute top-1 right-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80;
	}
	.evidence-add {
		@apply flex size-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-foreground text-foreground transition-colors hover:bg-background-focused;
	}
	.evidence-empty {
		@apply flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-foreground py-8 text-foreground transition-colors hover:bg-background-focused;
	}

	.preview-overlay {
		@apply fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4;
	}
	.preview-img {
		@apply max-h-full max-w-full rounded-xl object-contain;
		max-height: 90dvh;
	}
	.preview-close {
		@apply absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30;
	}

	.fade-enter-active,
	.fade-leave-active {
		transition: opacity 0.15s ease;
	}
	.fade-enter-from,
	.fade-leave-to {
		opacity: 0;
	}

	.slide-down-enter-active,
	.slide-down-leave-active {
		transition: all 0.2s ease-out;
		overflow: hidden;
	}
	.slide-down-enter-from,
	.slide-down-leave-to {
		opacity: 0;
		transform: translateY(-6px);
	}
</style>
