<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'auth' });
	useHead({ title: '¡Regístrate!' });

	const currentStep = ref(1);
	const hasSpecialCode = ref(false);
	const password = ref('');
	const confirmPassword = ref('');
	const showPassword = ref(false);
	const showConfirmPassword = ref(false);

	type PublicDepartment = {
		id: string;
		name: string;
	};

	const { $api } = useNuxtApp();

	const {
		data: departmentsResponse,
		pending,
		error,
		refresh,
	} = await useAsyncData<PublicDepartment[]>(
		'public-departments',
		async () => await $api('/departments/public/list'),
	);

	const departments = computed(() => departmentsResponse.value ?? []);

	const nextStep = () => {
		if (currentStep.value < 3) currentStep.value++;
	};

	const prevStep = () => {
		if (currentStep.value > 1) currentStep.value--;
	};

	const handleRegister = () => {
		// Aquí iría la lógica de registro final
		console.log('Registrando...');
	};
</script>

<template>
	<div class="register shadow-low">
		<div class="flex flex-col gap-2">
			<nuxt-link to="/auth/login" class="text-caption self-end underline">
				¿Ya tienes una cuenta? <span class="font-bold uppercase">¡Inicia sesión!</span>
			</nuxt-link>
			<img
				src="~/assets/images/logo.png"
				alt="CUCSur"
				width="56px"
				height="56px"
				class="mb-4 aspect-square rounded-xl"
			/>
			<div class="flex items-center justify-between">
				<h1 class="text-2xl font-bold">¡Regístrate!</h1>
				<span class="text-sm font-medium text-foreground">Paso {{ currentStep }} de 3</span>
			</div>
			<!-- Indicador de progreso -->
			<div class="mb-2 flex gap-2">
				<div
					v-for="i in 3"
					:key="i"
					:class="[
						'h-1.5 flex-1 rounded-full transition-all duration-300',
						i <= currentStep ? 'bg-brutalist-green' : 'bg-zinc-200 dark:bg-zinc-700',
					]"
				></div>
			</div>
		</div>

		<form @submit.prevent="handleRegister" class="flex flex-1 flex-col">
			<!-- Paso 1: Datos Personales -->
			<div v-if="currentStep === 1" class="step-content">
				<h2 class="mb-4 font-display text-lg font-medium text-foreground">
					Datos personales
				</h2>
				<div class="input-group">
					<label for="" class="input-label"
						>Nombre Completo<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:person-outline" :width="24" :height="24" />
						</span>
						<input type="text" class="input-field" placeholder="Escríbelo aquí..." />
					</div>
				</div>
				<div class="input-group">
					<label class="input-label"
						>Correo Electrónico<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:mail-outline" :width="24" :height="24" />
						</span>
						<input
							class="input-field"
							type="email"
							placeholder="tu.correo@dominio.com"
						/>
					</div>
				</div>
			</div>

			<!-- Paso 2: Departamento -->
			<div v-if="currentStep === 2" class="step-content">
				<label class="input-label">Carrera o Área <span class="text-danger">*</span></label>

				<div
					class="mb-6 flex cursor-pointer items-center gap-2 select-none"
					@click="hasSpecialCode = !hasSpecialCode"
				>
					<div
						class="flex h-5 w-5 items-center justify-center rounded border transition-colors"
						:class="
							hasSpecialCode
								? 'border-primary bg-primary'
								: 'border-zinc-300 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800'
						"
					>
						<Icon
							v-if="hasSpecialCode"
							icon="ion:checkmark"
							class="text-white"
							:width="14"
						/>
					</div>
					<span class="text-sm font-medium text-zinc-600 dark:text-zinc-400">
						Tengo un código de área especial
					</span>
				</div>

				<div v-if="!hasSpecialCode" class="input-group">
					<!-- Error State -->
					<div v-if="error" class="flex flex-col gap-2">
						<div
							class="rounded-xl border-2 border-danger bg-red-50 p-3 text-sm text-danger dark:bg-red-900/10"
						>
							<div class="flex items-center gap-2 font-bold">
								<Icon icon="ion:alert-circle" width="20" />
								No se pudieron cargar las áreas
							</div>
							<p class="mt-1 opacity-80">Por favor, intenta de nuevo.</p>
						</div>
						<button
							type="button"
							class="btn btn--secondary w-full py-1 text-sm"
							@click="() => refresh()"
						>
							<Icon icon="ion:refresh-outline" />
							Reintentar
						</button>
					</div>

					<!-- Normal State -->
					<select v-else id="department" class="select w-full" :disabled="pending">
						<option value="" disabled selected>
							{{ pending ? 'Cargando áreas...' : 'Seleccione una opción' }}
						</option>
						<option
							v-for="department in departments"
							:key="department.id"
							:value="department.id"
						>
							{{ department.name }}
						</option>
					</select>
				</div>

				<div v-else class="input-group">
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:qr-code-outline" :width="24" :height="24" />
						</span>
						<input type="text" class="input-field" placeholder="Ej. AREA-123" />
					</div>
				</div>

				<p class="mt-2 text-sm text-zinc-500">
					{{
						hasSpecialCode
							? 'Ingrese el código alfanumérico que le fue entregado por su departamento.'
							: 'Esto nos ayuda a canalizar sus reportes al área correspondiente de forma más eficiente.'
					}}
				</p>
			</div>

			<!-- Paso 3: Seguridad -->
			<div v-if="currentStep === 3" class="step-content">
				<h2 class="mb-4 font-display text-lg font-medium text-foreground">Seguridad</h2>
				<div class="input-group">
					<label class="input-label">Contraseña<span class="text-danger">*</span></label>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:key-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="password"
							class="input-field"
							:type="showPassword ? 'text' : 'password'"
							placeholder="••••••••"
						/>
						<button
							type="button"
							class="input-toggle"
							@click="showPassword = !showPassword"
						>
							<Icon
								:icon="showPassword ? 'ion:eye-off-outline' : 'ion:eye-outline'"
								:width="24"
								:height="24"
							/>
						</button>
					</div>
				</div>
				<div class="input-group">
					<label class="input-label"
						>Confirmar Contraseña<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:shield-checkmark-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="confirmPassword"
							class="input-field"
							:type="showConfirmPassword ? 'text' : 'password'"
							placeholder="••••••••"
						/>
						<button
							type="button"
							class="input-toggle"
							@click="showConfirmPassword = !showConfirmPassword"
						>
							<Icon
								:icon="
									showConfirmPassword ? 'ion:eye-off-outline' : 'ion:eye-outline'
								"
								:width="24"
								:height="24"
							/>
						</button>
					</div>
				</div>
			</div>

			<!-- Navegación -->
			<div class="mt-auto flex items-center justify-between pt-6">
				<button
					v-if="currentStep > 1"
					type="button"
					class="btn btn--secondary btn--square"
					@click="prevStep"
				>
					<Icon icon="ion:arrow-back-outline" :width="20" />
				</button>
				<div v-else></div>

				<button
					v-if="currentStep < 3"
					type="button"
					class="btn flex items-center gap-2 uppercase"
					@click="nextStep"
				>
					Siguiente
					<Icon icon="ion:arrow-forward-outline" :width="20" />
				</button>
				<button v-else type="submit" class="btn uppercase">Registrarse</button>
			</div>
		</form>
		<nuxt-link
			to="/auth/register-with-code"
			class="text-caption self-center text-center underline"
			>Soy <span class="font-semibold">Jefe de Área</span> o parte del
			<span class="font-semibold">Personal de Mantenimiento</span></nuxt-link
		>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.register {
		@apply flex w-full max-w-lg flex-col gap-6 rounded-2xl bg-white p-8 sm:min-h-140 dark:bg-zinc-950;
		animation: register-enter 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.step-content {
		animation: step-enter 0.4s ease-out;
	}

	@keyframes register-enter {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes step-enter {
		from {
			opacity: 0;
			transform: translateX(10px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
</style>
