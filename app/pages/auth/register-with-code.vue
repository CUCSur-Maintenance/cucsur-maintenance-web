<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { Role, TechnicianSpecialty } from '~/types/prisma-enums';

	definePageMeta({ layout: 'auth' });
	useHead({ title: 'Registro con Código' });

	const activationCode = ref('');
	const isValidated = ref(false);
	const userRole = ref<Role | null>(null);
	const deptName = ref('');

	const name = ref('');
	const email = ref('');
	const password = ref('');
	const confirmPassword = ref('');
	const specialty = ref<TechnicianSpecialty | ''>('');

	const showPassword = ref(false);
	const showConfirmPassword = ref(false);
	const isLoading = ref(false);

	const validateCode = () => {
		isLoading.value = true;

		// Mock de validación (Simulación de backend)
		setTimeout(() => {
			if (activationCode.value.startsWith('JEF-')) {
				userRole.value = Role.DEPARTMENT_HEAD;
				deptName.value = 'Ciencias de la Computación'; // Ejemplo
				isValidated.value = true;
			} else if (activationCode.value.startsWith('TEC-')) {
				userRole.value = Role.TECHNICIAN;
				isValidated.value = true;
			} else {
				alert('Código no válido. Use JEF- o TEC- para probar.');
			}
			isLoading.value = false;
		}, 800);
	};

	const handleRegister = () => {
		if (password.value !== confirmPassword.value) {
			alert('Las contraseñas no coinciden');
			return;
		}

		const payload = {
			code: activationCode.value,
			name: name.value,
			email: email.value,
			password: password.value,
			specialty: userRole.value === Role.TECHNICIAN ? specialty.value : undefined,
		};

		console.log('Registrando con código:', payload);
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
				<h1 class="text-2xl font-bold">Registro Especial</h1>
				<span class="text-sm font-medium text-foreground">
					{{ isValidated ? 'Paso 2 de 2' : 'Paso 1 de 2' }}
				</span>
			</div>
			<!-- Indicador de progreso -->
			<div class="mb-2 flex gap-2">
				<div
					v-for="i in 2"
					:key="i"
					:class="[
						'h-1.5 flex-1 rounded-full transition-all duration-300',
						i === 1 || (i === 2 && isValidated)
							? 'bg-brutalist-green'
							: 'bg-zinc-200 dark:bg-zinc-700',
					]"
				></div>
			</div>
		</div>

		<form @submit.prevent="handleRegister" class="flex flex-1 flex-col gap-4">
			<!-- Paso 1: Validación de Código -->
			<div v-if="!isValidated" class="step-content">
				<h2 class="mb-4 font-display text-lg font-medium text-foreground">
					Código de Activación
				</h2>
				<div class="input-group">
					<label class="input-label"
						>Ingrese su código<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:qr-code-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="activationCode"
							type="text"
							class="input-field uppercase"
							placeholder="Ej. JEF-X7B9 o TEC-123"
							:disabled="isLoading"
						/>
					</div>
				</div>
				<p class="mt-2 text-sm text-zinc-500">
					Este código fue proporcionado por la administración para su rol específico.
				</p>

				<div class="mt-8 flex justify-end">
					<button
						type="button"
						class="btn flex items-center gap-2 uppercase"
						:disabled="!activationCode || isLoading"
						@click="validateCode"
					>
						{{ isLoading ? 'Validando...' : 'Validar Código' }}
						<Icon v-if="!isLoading" icon="ion:checkmark-circle-outline" :width="20" />
					</button>
				</div>
			</div>

			<!-- Paso 2: Datos Personales y Especialidad -->
			<div v-else class="step-content flex flex-col gap-4">
				<!-- Banner Informativo para Jefes -->
				<div
					v-if="userRole === Role.DEPARTMENT_HEAD"
					class="flex items-center gap-3 rounded-xl border border-brutalist-green bg-brutalist-green/10 p-4"
				>
					<Icon
						icon="ion:information-circle-outline"
						class="text-brutalist-green"
						:width="24"
					/>
					<p class="text-sm font-medium text-zinc-800 dark:text-zinc-200">
						Te registrarás como Jefe del Departamento de
						<span class="font-bold text-brutalist-green">{{ deptName }}</span>
					</p>
				</div>

				<h2 class="font-display text-lg font-medium text-foreground">Datos Personales</h2>

				<div class="input-group">
					<label class="input-label"
						>Nombre Completo<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:person-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="name"
							type="text"
							class="input-field"
							placeholder="Escríbelo aquí..."
							required
						/>
					</div>
				</div>

				<div class="input-group">
					<label class="input-label"
						>Correo Institucional<span class="text-danger">*</span></label
					>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:mail-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="email"
							type="email"
							class="input-field"
							placeholder="tu.correo@cucsur.udg.mx"
							required
						/>
					</div>
				</div>

				<!-- Especialidad solo para Técnicos -->
				<div v-if="userRole === Role.TECHNICIAN" class="mb-4">
					<label class="input-label"
						>Especialidad Técnica<span class="text-danger">*</span></label
					>
					<select v-model="specialty" class="select mt-1 block" required>
						<option value="" disabled selected>Seleccione su especialidad</option>
						<option v-for="s in Object.values(TechnicianSpecialty)" :key="s" :value="s">
							{{ s }}
						</option>
					</select>
				</div>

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
							required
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
					<label class="input-label">Confirmar<span class="text-danger">*</span></label>
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:shield-checkmark-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="confirmPassword"
							class="input-field"
							:type="showConfirmPassword ? 'text' : 'password'"
							placeholder="••••••••"
							required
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

				<!-- Navegación -->
				<div class="mt-auto flex items-center justify-between pt-6">
					<button
						type="button"
						class="btn btn--secondary btn--square"
						@click="isValidated = false"
					>
						<Icon icon="ion:arrow-back-outline" :width="20" />
					</button>

					<button type="submit" class="btn uppercase">Finalizar Registro</button>
				</div>
			</div>
		</form>

		<nuxt-link to="/auth/register" class="text-caption self-center underline">
			Soy <span class="font-semibold">Estudiante o Profesor</span> (Registro normal)
		</nuxt-link>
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
