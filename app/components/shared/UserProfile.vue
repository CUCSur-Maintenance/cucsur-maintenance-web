<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { Role } from '~/types/prisma-enums';
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import * as z from 'zod';
	import { ROLE_CONFIG } from '~/utils/labels';
	import AvatarEditorModal from '~/components/avatar/AvatarEditorModal.vue';
	import { useAuthStore } from '~/stores/auth';

	import type { ApiUser } from '~/types/api';
	import type { AvatarConfig } from '~/constants/avatarConfig';

	useHead({ title: 'Mi Perfil' });

	const authStore = useAuthStore();
	const { $api } = useNuxtApp();

	const { data: user, refresh } = await useAsyncData<ApiUser>('my-profile', () =>
		$api('/users/me'),
	);

	const parsedAvatarConfig = computed<Partial<AvatarConfig> | null>(() => {
		const avatar = user.value?.avatar;
		if (typeof avatar === 'string') {
			try {
				if (avatar.trim().startsWith('{')) {
					return JSON.parse(avatar);
				}
			} catch (e) {}
		}
		return (avatar as Partial<AvatarConfig> | null) || null;
	});

	const isEditing = ref(false);
	const isAvatarModalOpen = ref(false);
	const showPassword = ref(false);
	const showConfirmPassword = ref(false);

	const profileSchema = z
		.object({
			name: z.string().min(1, 'El nombre es requerido'),
			email: z.email('El correo electrónico es inválido'),
			password: z
				.string()
				.min(8, 'La contraseña debe tener al menos 8 caracteres')
				.optional()
				.or(z.literal('')),
			confirmPassword: z.string().optional().or(z.literal('')),
		})
		.refine((data) => data.password === data.confirmPassword, {
			message: 'Las contraseñas no coinciden',
			path: ['confirmPassword'],
		});

	const { errors, handleSubmit, defineField, setValues } = useForm({
		validationSchema: toTypedSchema(profileSchema),
	});

	const [name, nameProps] = defineField('name');
	const [email, emailProps] = defineField('email');
	const [passwordValue, passwordProps] = defineField('password');
	const [confirmPasswordValue, confirmPasswordProps] = defineField('confirmPassword');

	const startEditing = () => {
		setValues({
			name: user.value?.name,
			email: user.value?.email,
			password: '',
			confirmPassword: '',
		});
		isEditing.value = true;
	};

	const cancelEditing = () => {
		isEditing.value = false;
	};

	const handleAvatarSave = async (newConfig: any) => {
		try {
			const updatedUser = await $api<ApiUser>('/users/me/avatar', {
				method: 'PATCH',
				body: newConfig,
			});

			// Refresh local data
			await refresh();

			// Sync auth store
			if (authStore.user) {
				authStore.user.avatar = updatedUser.avatar;

				// Sync authUser cookie
				const userCookie = useCookie<any>('authUser');
				userCookie.value = authStore.user;
			}
		} catch (err) {
			console.error(err);
		}
	};

	const saveProfile = handleSubmit(async (values) => {
		const payload: Record<string, any> = {};
		if (values.name !== user.value?.name) payload.name = values.name;
		if (values.email !== user.value?.email) payload.email = values.email;
		if (values.password) payload.password = values.password;

		if (Object.keys(payload).length > 0) {
			try {
				const updatedUser = await $api<ApiUser>('/users/me/edit', {
					method: 'PATCH',
					body: payload,
				});

				// Refresh local data
				await refresh();

				// Update auth store with the new values
				if (authStore.user) {
					authStore.user.name = updatedUser.name;
					authStore.user.email = updatedUser.email;

					// Sync authUser cookie
					const userCookie = useCookie<any>('authUser');
					userCookie.value = authStore.user;
				}
			} catch (err) {
				console.error(err);
			}
		}
		isEditing.value = false;
	});

	const joinedDate = computed(() => {
		if (!user.value?.createdAt) return 'Fecha de registro desconocida';
		const date = new Date(user.value.createdAt);
		const formatter = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
		const formatted = formatter.format(date);
		return `Se unió en ${formatted.charAt(0).toUpperCase() + formatted.slice(1)}`;
	});
</script>

<template>
	<div class="space-y-8 pb-12">
		<header class="section shadow-low gap-4">
			<div class="flex items-end justify-between px-1 pb-4">
				<span class="text-sm font-medium text-muted-foreground"> Mi Perfil </span>
			</div>
			<div class="header__banner relative mb-12 md:mb-16">
				<!-- Avatar Display inside the banner -->
				<div class="absolute -bottom-16 left-0 z-10 md:left-8">
					<div class="relative">
						<UserAvatar :avatar="user?.avatar" size="2xl" />
						<button
							type="button"
							class="btn btn--square absolute right-0 bottom-0 bg-background"
							@click="isAvatarModalOpen = true"
						>
							<Icon icon="ion:camera-outline" class="text-lg text-foreground" />
						</button>
					</div>
				</div>
			</div>
			<div class="flex flex-col gap-4 pt-16 pb-6 md:px-8">
				<div class="flex flex-col gap-3 p-2">
					<h1 class="text-2xl leading-none font-bold">{{ user?.name || 'Usuario' }}</h1>
					<span class="text-sm text-muted-foreground">{{ user?.email }}</span>
					<div class="flex flex-wrap gap-2">
						<span
							v-if="ROLE_CONFIG[user?.role as Role]"
							class="tag"
							:style="{
								backgroundColor: ROLE_CONFIG[user?.role as Role].color,
								color: ROLE_CONFIG[user?.role as Role].textColor,
							}"
						>
							<Icon
								:icon="ROLE_CONFIG[user?.role as Role].icon"
								class="shrink-0 text-sm"
							/>
							{{ ROLE_CONFIG[user?.role as Role].label }}
						</span>
						<span v-else class="text-muted-foreground italic">Sin rol</span>
						<span
							:class="`tag ${user?.isActive ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`"
						>
							{{ user?.isActive ? 'Activo' : 'Inactivo' }}
						</span>
					</div>
					<div class="mt-4 space-y-2 text-muted-foreground">
						<div class="flex items-center gap-2">
							<Icon icon="ion:business-outline" width="24" />
							<span>{{ user?.department?.name || 'Sin departamento' }}</span>
						</div>
						<div v-if="user?.specialty" class="flex items-center gap-2">
							<Icon icon="ion:build-outline" width="24" />
							<span>Especialidad: {{ user.specialty }}</span>
						</div>
						<div class="flex items-center gap-2">
							<Icon icon="ion:calendar-outline" width="24" />
							<span>{{ joinedDate }}</span>
						</div>
					</div>
				</div>
			</div>
		</header>

		<!-- Section 1: Account Info -->
		<section class="brutalist-section border-b-brutalist-cyan">
			<div class="mb-6 flex items-center justify-between">
				<div class="flex items-center gap-2">
					<Icon icon="ion:person-outline" class="text-2xl text-foreground" />
					<h2 class="text-xl font-bold">Información de la Cuenta</h2>
				</div>
				<button v-if="!isEditing" class="btn btn--compact uppercase" @click="startEditing">
					<Icon icon="ion:pencil" width="20" />
					Editar
				</button>
			</div>

			<div v-if="!isEditing" class="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Nombre Completo</span>
					<span class="text-base font-medium">{{ user?.name }}</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Correo Electrónico</span>
					<span class="text-base font-medium">{{ user?.email }}</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Contraseña</span>
					<span class="text-base font-medium">••••••••</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Avatar Seleccionado</span>
					<span class="text-base font-medium">Avatar Personalizado</span>
				</div>
			</div>

			<form v-else class="space-y-4" @submit.prevent="saveProfile">
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<!-- Name -->
					<div class="input-group mb-0">
						<label class="input-label">Nombre Completo</label>
						<div class="input-box" :class="{ 'input-box--error': errors.name }">
							<span class="input-icon">
								<Icon icon="ion:person-outline" width="24" />
							</span>
							<input
								v-model="name"
								v-bind="nameProps"
								type="text"
								class="input-field"
								placeholder="Nombre"
							/>
						</div>
						<span v-if="errors.name" class="input-error">{{ errors.name }}</span>
					</div>

					<!-- Email -->
					<div class="input-group mb-0">
						<label class="input-label">Correo Electrónico</label>
						<div class="input-box" :class="{ 'input-box--error': errors.email }">
							<span class="input-icon">
								<Icon icon="ion:mail-outline" width="24" />
							</span>
							<input
								v-model="email"
								v-bind="emailProps"
								type="email"
								class="input-field"
								placeholder="Correo"
							/>
						</div>
						<span v-if="errors.email" class="input-error">{{ errors.email }}</span>
					</div>

					<!-- Avatar Selection trigger -->
					<div class="input-group mb-0">
						<label class="input-label">Avatar</label>
						<div class="flex items-center gap-4">
							<UserAvatar :avatar="user?.avatar" size="lg" />
							<button
								type="button"
								class="btn btn--secondary btn--compact uppercase"
								@click="isAvatarModalOpen = true"
							>
								Cambiar Avatar
							</button>
						</div>
					</div>
				</div>

				<hr class="my-6 border-t-2 border-dashed border-muted-border" />
				<h3 class="mb-4 text-lg font-bold">Actualizar Contraseña</h3>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="input-group mb-0">
						<label class="input-label">Nueva Contraseña</label>
						<div class="input-box" :class="{ 'input-box--error': errors.password }">
							<span class="input-icon">
								<Icon icon="ion:key-outline" width="24" />
							</span>
							<input
								v-model="passwordValue"
								v-bind="passwordProps"
								:type="showPassword ? 'text' : 'password'"
								class="input-field"
								placeholder="Opcional (mín. 8 caracteres)"
							/>
							<button
								type="button"
								class="input-toggle"
								@click="showPassword = !showPassword"
							>
								<Icon
									:icon="showPassword ? 'ion:eye-off-outline' : 'ion:eye-outline'"
									width="24"
								/>
							</button>
						</div>
						<span v-if="errors.password" class="input-error">{{
							errors.password
						}}</span>
					</div>

					<div class="input-group mb-0">
						<label class="input-label">Confirmar Contraseña</label>
						<div
							class="input-box"
							:class="{ 'input-box--error': errors.confirmPassword }"
						>
							<span class="input-icon">
								<Icon icon="ion:shield-checkmark-outline" width="24" />
							</span>
							<input
								v-model="confirmPasswordValue"
								v-bind="confirmPasswordProps"
								:type="showConfirmPassword ? 'text' : 'password'"
								class="input-field"
								placeholder="Confirmar contraseña"
							/>
							<button
								type="button"
								class="input-toggle"
								@click="showConfirmPassword = !showConfirmPassword"
							>
								<Icon
									:icon="
										showConfirmPassword
											? 'ion:eye-off-outline'
											: 'ion:eye-outline'
									"
									width="24"
								/>
							</button>
						</div>
						<span v-if="errors.confirmPassword" class="input-error">{{
							errors.confirmPassword
						}}</span>
					</div>
				</div>

				<div class="mt-6 flex justify-end gap-2 pt-4">
					<button
						type="button"
						class="btn btn--secondary uppercase"
						@click="cancelEditing"
					>
						Cancelar
					</button>
					<button type="submit" class="btn btn--primary uppercase">
						<Icon icon="ion:save" width="24" />
						Guardar
					</button>
				</div>
			</form>
		</section>

		<!-- Avatar Selector Modal -->
		<AvatarEditorModal
			v-model="isAvatarModalOpen"
			:initial-config="parsedAvatarConfig"
			@save="handleAvatarSave"
		/>
	</div>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.section {
		@apply rounded-3xl bg-white p-4 shadow-sm dark:bg-zinc-950;
	}
	.header__banner {
		@apply mb-2 h-40 w-full rounded-[8px] bg-zinc-100 bg-cover bg-center bg-no-repeat p-4;
		background-image: url('/assets/images/banners/banner-1.webp');
	}

	.btn--compact {
		@apply px-4 py-1.5 text-sm;
	}
</style>
