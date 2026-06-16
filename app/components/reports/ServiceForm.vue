<script setup lang="ts">
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import { ServiceType, ReportType } from '~/types/prisma-enums';
	import { SERVICE_SUBCATEGORIES } from '~/constants/subcategories';
	import { CreateServiceSchema } from '#imports';
	import { Icon } from '@iconify/vue';

	const { $api } = useNuxtApp();

	const { values, errors, meta, defineField, handleSubmit, isSubmitting, resetField } = useForm({
		validationSchema: toTypedSchema(CreateServiceSchema),
		initialValues: {
			type: ReportType.SERVICE_REQUEST,
			serviceType: undefined,
			subcategory: '',
		},
	});

	const [serviceType] = defineField('serviceType');
	const [subcategory] = defineField('subcategory');
	const [sede] = defineField('sede');
	const [location] = defineField('location');
	const [description] = defineField('description');

	const serviceTypeOptions = [
		{
			value: ServiceType.WATER,
			label: 'Agua',
			icon: 'ion:water-outline',
			color: 'var(--color-brutalist-cyan)',
			textColor: '#18181b',
		},
		{
			value: ServiceType.CLEANING,
			label: 'Limpieza',
			icon: 'ion:trash-outline',
			color: 'var(--color-brutalist-green)',
			textColor: '#18181b',
		},
		{
			value: ServiceType.SUPPLIES,
			label: 'Materiales',
			icon: 'ion:cube-outline',
			color: 'var(--color-brutalist-orange)',
			textColor: '#18181b',
		},
		{
			value: ServiceType.FURNITURE_LOAN,
			label: 'Mobiliario',
			icon: 'ion:bed-outline',
			color: 'var(--color-brutalist-purple)',
			textColor: '#ffffff',
		},
	];

	const subcategoryRadio = ref('');

	const availableSubcategories = computed(() => {
		if (!values.serviceType) return [];
		return SERVICE_SUBCATEGORIES[values.serviceType as ServiceType];
	});

	watch(subcategoryRadio, (val) => {
		subcategory.value = val;
	});

	function selectServiceType(type: ServiceType) {
		serviceType.value = type;
		resetField('subcategory');
		subcategoryRadio.value = '';
	}

	const onSubmit = handleSubmit(async (values) => {
		try {
			await $api('/reports/create', {
				method: 'POST',
				body: values,
			});
			await navigateTo('/member');
		} catch (e) {
			console.error('Error al enviar', e);
			alert('Ocurrió un error al enviar la solicitud. Por favor, verifica los datos e intenta de nuevo.');
		}
	});
</script>

<template>
	<header class="page-header">
		<img
			class="page-header__bg"
			src="~/assets/images/header-new-services.webp"
			alt=""
			aria-hidden="true"
		/>
		<div class="page-header__overlay"></div>
		<div class="page-header__content">
			<img
				class="page-header__emoji"
				src="~/assets/images/emojis/bucket_3d.webp"
				alt="Solicitud de servicio"
				width="48"
				height="48"
			/>
			<h1 class="page-header__title">Nueva Solicitud de Servicio</h1>
		</div>
	</header>
	<form @submit="onSubmit">
		<fieldset :disabled="isSubmitting">
			<legend class="text-body-bold">
				Tipo de servicio<span class="text-danger">*</span>
			</legend>
			<span v-if="errors.serviceType" class="input-error mb-2 block">{{
				errors.serviceType
			}}</span>
			<div class="service-type-grid">
				<button
					v-for="option in serviceTypeOptions"
					:key="option.value"
					type="button"
					:class="[
						'service-type-card',
						{ 'service-type-card--active': serviceType === option.value },
					]"
					:style="
						serviceType === option.value
							? { backgroundColor: option.color, color: option.textColor }
							: {}
					"
					@click="selectServiceType(option.value)"
				>
					<Icon :icon="option.icon" width="28px" height="28px" />
					<span>{{ option.label }}</span>
				</button>
			</div>

			<Transition name="slide-down">
				<div v-if="serviceType" class="subcategory-section">
					<p class="input-label">Detalle específico<span>*</span></p>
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
					</div>
					<span v-if="errors.subcategory" class="input-error">{{
						errors.subcategory
					}}</span>
				</div>
			</Transition>
		</fieldset>
		<fieldset :disabled="isSubmitting">
			<legend class="text-body-bold">Descripción<span class="text-danger">*</span></legend>
			<textarea
				v-model="description"
				name="description"
				id="description"
				class="textarea min-h-35"
				placeholder="Describe lo que necesitas con mayor detalle."
			></textarea>
		</fieldset>
		<fieldset :disabled="isSubmitting">
			<legend class="text-body-bold">Ubicación</legend>
			<label for="sede" class="input-label block">Sede<span>*</span></label>
			<select
				v-model="sede"
				name="sede"
				id="sede"
				:class="['select mb-6', { 'select--error': errors.sede }]"
			>
				<option :value="undefined" disabled>Selecciona una sede...</option>
				<option value="CUCSUR_AUTLAN">CUCSur - Autlán de Navarro</option>
				<option value="CUCSUR_ANONAS">Anonas</option>
				<option value="CUCSUR_EL_GRULLO">El Grullo</option>
				<option value="CUCSUR_POSGRADOS">CUCSur - Posgrados</option>
			</select>
			<span v-if="errors.sede" class="input-error mb-4 block">{{ errors.sede }}</span>
			<div class="input-group">
				<label for="location" class="input-label">Zona específica<span>*</span></label>
				<div :class="['input-box', { 'input-box--error': errors.location }]">
					<span class="input-icon">
						<Icon
							icon="ion:location-outline"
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
						placeholder="(Ej. Pasillo norte, planta baja)"
					/>
				</div>
				<span v-if="errors.location" class="input-error">{{ errors.location }}</span>
			</div>
		</fieldset>
		<button
			type="submit"
			:disabled="!meta.valid || isSubmitting"
			:class="['btn', { 'btn--disabled': !meta.valid || isSubmitting }]"
		>
			<template v-if="isSubmitting">
				Enviando...
				<Icon icon="ion:sync-outline" class="animate-spin ml-2" width="24px" height="24px" />
			</template>
			<template v-else>
				Finalizar y Solicitar
				<Icon icon="ion:send" width="24px" height="24px" />
			</template>
		</button>
	</form>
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

	.service-type-grid {
		@apply mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4;
	}
	.service-type-card {
		@apply flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-foreground bg-background px-2 py-3 text-foreground transition-all duration-100 ease-out select-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none;
		box-shadow: 2px 2px 0px 0px var(--color-shadow);

		span {
			@apply font-sans text-xs font-semibold;
		}
	}
	.service-type-card--active {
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

	.select--error {
		@apply border-danger;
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
