<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import { Role } from '~/types/prisma-enums';
	import { useForm } from 'vee-validate';
	import { toTypedSchema } from '@vee-validate/zod';
	import * as z from 'zod';
	import { ROLE_LABELS } from '~/utils/labels';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Editar Usuario' });

	const route = useRoute();
	const { id } = route.params;

	type ApiDepartment = {
		id: string;
		name: string;
	};

	type ApiUser = {
		id: string;
		name: string;
		email: string;
		role: Role;
		isActive: boolean;
		department: ApiDepartment | null;
		createdAt: string;
	};

	const { $api } = useNuxtApp();
	const {
		data: user,
		pending,
		error,
		refresh,
	} = await useAsyncData<ApiUser>(`manager-user-${id}`, () => $api(`/users/view/${id}`));

	const { data: departmentsResponse } = await useAsyncData<{ data: ApiDepartment[] }>(
		'manager-departments',
		() => $api('/departments/list'),
	);
	const departments = computed(() => departmentsResponse.value?.data || []);

	// --- Area 1: Account Info ---
	const isEditingAccount = ref(false);
	const showPassword = ref(false);
	const showConfirmPassword = ref(false);

	const accountSchema = z
		.object({
			name: z.string().min(1, 'El nombre es requerido'),
			email: z.email('El correo electrónico es inválido'),
			isActive: z.boolean(),
			password: z
				.string()
				.min(6, 'La contraseña debe tener al menos 6 caracteres')
				.optional()
				.or(z.literal('')),
			confirmPassword: z.string().optional().or(z.literal('')),
		})
		.refine((data) => data.password === data.confirmPassword, {
			message: 'Las contraseñas no coinciden',
			path: ['confirmPassword'],
		});

	const {
		errors: accountErrors,
		handleSubmit: handleAccountSubmit,
		defineField: defineAccountField,
		setValues: setAccountValues,
	} = useForm({ validationSchema: toTypedSchema(accountSchema) });

	const [name, nameProps] = defineAccountField('name');
	const [email, emailProps] = defineAccountField('email');
	const [isActive, isActiveProps] = defineAccountField('isActive');
	const [passwordValue, passwordProps] = defineAccountField('password');
	const [confirmPasswordValue, confirmPasswordProps] = defineAccountField('confirmPassword');

	const startEditingAccount = () => {
		setAccountValues({
			name: user.value?.name,
			email: user.value?.email,
			isActive: user.value?.isActive,
			password: '',
			confirmPassword: '',
		});
		isEditingAccount.value = true;
	};

	const cancelEditingAccount = () => {
		isEditingAccount.value = false;
	};

	const saveAccount = handleAccountSubmit(async (values) => {
		const payload: Record<string, any> = {};
		if (values.name !== user.value?.name) payload.name = values.name;
		if (values.email !== user.value?.email) payload.email = values.email;
		if (values.isActive !== user.value?.isActive) payload.isActive = values.isActive;
		if (values.password) payload.password = values.password;

		if (Object.keys(payload).length > 0) {
			try {
				await $api(`/users/edit/${id}`, { method: 'PATCH', body: payload });
				await refresh();
			} catch (err) {
				console.error(err);
			}
		}
		isEditingAccount.value = false;
	});

	// --- Area 2: Role Info ---
	const isEditingRole = ref(false);
	const roleSchema = z.object({
		role: z.nativeEnum(Role),
	});

	const {
		handleSubmit: handleRoleSubmit,
		defineField: defineRoleField,
		setValues: setRoleValues,
	} = useForm({ validationSchema: toTypedSchema(roleSchema) });

	const [role, roleProps] = defineRoleField('role');

	const startEditingRole = () => {
		setRoleValues({ role: user.value?.role });
		isEditingRole.value = true;
	};

	const cancelEditingRole = () => {
		isEditingRole.value = false;
	};

	const saveRole = handleRoleSubmit(async (values) => {
		if (values.role !== user.value?.role) {
			try {
				await $api(`/users/edit/${id}/role`, {
					method: 'PATCH',
					body: { role: values.role },
				});
				await refresh();
			} catch (err) {
				console.error(err);
			}
		}
		isEditingRole.value = false;
	});

	const showRoleDisclaimer = computed(() => {
		return user.value?.role === Role.DEPARTMENT_HEAD && role.value === Role.MEMBER;
	});

	// --- Area 3: Department Info ---
	const isEditingDepartment = ref(false);
	const departmentSchema = z.object({
		departmentId: z.string().nullable().optional(),
	});

	const {
		handleSubmit: handleDepartmentSubmit,
		defineField: defineDepartmentField,
		setValues: setDepartmentValues,
	} = useForm({ validationSchema: toTypedSchema(departmentSchema) });

	const [departmentId, departmentIdProps] = defineDepartmentField('departmentId');

	const startEditingDepartment = () => {
		setDepartmentValues({ departmentId: user.value?.department?.id || 'null' });
		isEditingDepartment.value = true;
	};

	const cancelEditingDepartment = () => {
		isEditingDepartment.value = false;
	};

	const saveDepartment = handleDepartmentSubmit(async (values) => {
		const currentDepId = user.value?.department?.id || null;
		const newDepId = values.departmentId === 'null' ? null : values.departmentId || null;

		if (newDepId !== currentDepId) {
			try {
				await $api(`/users/edit/${id}/department`, {
					method: 'PATCH',
					body: { departmentId: newDepId },
				});
				await refresh();
			} catch (err) {
				console.error(err);
			}
		}
		isEditingDepartment.value = false;
	});

	const joinedDate = computed(() => {
		if (!user.value?.createdAt) return 'Fecha desconocida';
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
				<span class="text-sm font-medium text-muted-foreground">
					<NuxtLink to="/manager/users" class="underline">Usuarios</NuxtLink>
					/ {{ user?.name || 'Usuario' }}
				</span>
			</div>
			<div class="header__banner"></div>
			<div class="flex flex-col gap-2 p-4">
				<h1 class="text-2xl">{{ user?.name || 'Usuario' }}</h1>
				<span class="text-sm text-muted-foreground">{{ user?.email }}</span>
				<div class="mb-4">
					<span class="badge mr-2 bg-blue-100 text-blue-900">{{
						ROLE_LABELS[user?.role as Role] || 'Usuario'
					}}</span>
					<span
						:class="`badge ${user?.isActive ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'}`"
					>
						{{ user?.isActive ? 'Activo' : 'Inactivo' }}
					</span>
				</div>
				<div class="mt-4 space-y-3 text-muted-foreground">
					<div class="flex items-center gap-3">
						<Icon icon="ion:business-outline" width="24" />
						<NuxtLink
							v-if="user?.department?.name"
							:to="`/manager/departments/${user?.department?.id}/view`"
							class="underline"
							>{{ user?.department?.name }}</NuxtLink
						>
						<span v-if="!user?.department?.name">Sin departamento</span>
					</div>
					<div class="flex items-center gap-3">
						<Icon icon="ion:calendar-outline" width="24" />
						<span>{{ joinedDate }}</span>
					</div>
				</div>
			</div>
		</header>

		<!-- Area 1: Account Info -->
		<section class="brutalist-card">
			<div class="mb-6 flex items-center justify-between">
				<div class="flex items-center gap-2">
					<Icon icon="ion:person-outline" class="text-2xl text-foreground" />
					<h2 class="text-xl font-bold">Información de la Cuenta</h2>
				</div>
				<button
					v-if="!isEditingAccount"
					class="btn btn--compact uppercase"
					@click="startEditingAccount"
				>
					<Icon icon="ion:pencil" width="20" />
					Editar
				</button>
			</div>

			<div v-if="!isEditingAccount" class="grid grid-cols-1 gap-6 text-sm md:grid-cols-2">
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Nombre Completo</span>
					<span class="text-base font-medium">{{ user?.name }}</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Correo Electrónico</span>
					<span class="text-base font-medium">{{ user?.email }}</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Estado de la Cuenta</span>
					<span class="text-base font-medium">{{
						user?.isActive ? 'Activo' : 'Inactivo'
					}}</span>
				</div>
				<div class="flex flex-col gap-1">
					<span class="font-bold text-muted-foreground">Contraseña</span>
					<span class="text-base font-medium">••••••••</span>
				</div>
			</div>

			<form v-else class="space-y-4" @submit.prevent="saveAccount">
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="input-group mb-0">
						<label class="input-label">Nombre Completo</label>
						<div class="input-box" :class="{ 'input-box--error': accountErrors.name }">
							<span class="input-icon"
								><Icon icon="ion:person-outline" width="24"
							/></span>
							<input
								v-model="name"
								v-bind="nameProps"
								type="text"
								class="input-field"
								placeholder="Nombre"
							/>
						</div>
						<span v-if="accountErrors.name" class="input-error">{{
							accountErrors.name
						}}</span>
					</div>
					<div class="input-group mb-0">
						<label class="input-label">Correo Electrónico</label>
						<div class="input-box" :class="{ 'input-box--error': accountErrors.email }">
							<span class="input-icon"
								><Icon icon="ion:mail-outline" width="24"
							/></span>
							<input
								v-model="email"
								v-bind="emailProps"
								type="email"
								class="input-field"
								placeholder="Correo"
							/>
						</div>
						<span v-if="accountErrors.email" class="input-error">{{
							accountErrors.email
						}}</span>
					</div>
					<div class="input-group mb-0">
						<label class="input-label">Estado de la Cuenta</label>
						<select v-model="isActive" v-bind="isActiveProps" class="select w-full">
							<option :value="true">Activo</option>
							<option :value="false">Inactivo</option>
						</select>
					</div>
				</div>

				<hr class="my-6 border-t-2 border-dashed border-muted-border" />
				<h3 class="mb-4 text-lg font-bold">Actualizar Contraseña</h3>

				<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div class="input-group mb-0">
						<label class="input-label">Nueva Contraseña</label>
						<div
							class="input-box"
							:class="{ 'input-box--error': accountErrors.password }"
						>
							<span class="input-icon"
								><Icon icon="ion:key-outline" width="24"
							/></span>
							<input
								v-model="passwordValue"
								v-bind="passwordProps"
								:type="showPassword ? 'text' : 'password'"
								class="input-field"
								placeholder="Opcional"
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
						<span v-if="accountErrors.password" class="input-error">{{
							accountErrors.password
						}}</span>
					</div>
					<div class="input-group mb-0">
						<label class="input-label">Confirmar Contraseña</label>
						<div
							class="input-box"
							:class="{ 'input-box--error': accountErrors.confirmPassword }"
						>
							<span class="input-icon"
								><Icon icon="ion:shield-checkmark-outline" width="24"
							/></span>
							<input
								v-model="confirmPasswordValue"
								v-bind="confirmPasswordProps"
								:type="showConfirmPassword ? 'text' : 'password'"
								class="input-field"
								placeholder="Opcional"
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
						<span v-if="accountErrors.confirmPassword" class="input-error">{{
							accountErrors.confirmPassword
						}}</span>
					</div>
				</div>

				<div class="mt-6 flex justify-end gap-2 pt-4">
					<button
						type="button"
						class="btn btn--secondary uppercase"
						@click="cancelEditingAccount"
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

		<!-- Area 2: Role Info -->
		<section
			v-if="user?.role !== Role.TECHNICIAN"
			class="brutalist-card border-b-brutalist-purple"
		>
			<div class="mb-6 flex items-center justify-between">
				<div class="flex items-center gap-2">
					<Icon icon="ion:shield-outline" class="text-2xl text-brutalist-purple" />
					<h2 class="text-xl font-bold">Rol y Permisos</h2>
				</div>
				<button
					v-if="!isEditingRole"
					class="btn btn--compact uppercase"
					@click="startEditingRole"
				>
					<Icon icon="ion:pencil" width="20" />
					Editar
				</button>
			</div>

			<div v-if="!isEditingRole" class="flex flex-col gap-1 text-sm">
				<span class="font-bold text-muted-foreground">Rol Actual</span>
				<span class="text-base font-medium">{{ ROLE_LABELS[user?.role as Role] }}</span>
			</div>

			<form v-else class="space-y-4" @submit.prevent="saveRole">
				<div class="input-group mb-0 max-w-sm">
					<label class="input-label">Seleccionar Rol</label>
					<select id="role" v-model="role" v-bind="roleProps" class="select w-full">
						<option :value="Role.MEMBER">{{ ROLE_LABELS.MEMBER }}</option>
						<option :value="Role.DEPARTMENT_HEAD">
							{{ ROLE_LABELS.DEPARTMENT_HEAD }}
						</option>
						<option :value="Role.TECHNICIAN">{{ ROLE_LABELS.TECHNICIAN }}</option>
					</select>
				</div>

				<div
					v-if="showRoleDisclaimer"
					class="mt-4 flex gap-3 rounded-xl border-2 border-danger bg-danger/10 p-4 text-danger"
				>
					<Icon icon="ion:warning-outline" class="shrink-0 text-3xl" />
					<div>
						<h4 class="font-bold">Advertencia</h4>
						<p class="text-sm font-medium">
							Al cambiar el rol de este usuario a Miembro, el departamento actual
							quedará sin jefe asignado. ¿Deseas continuar?
						</p>
					</div>
				</div>

				<div class="mt-6 flex justify-end gap-2 pt-4">
					<button
						type="button"
						class="btn btn--secondary uppercase"
						@click="cancelEditingRole"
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

		<!-- Area 3: Department Info -->
		<section
			v-if="user?.role !== Role.TECHNICIAN"
			class="brutalist-card border-b-brutalist-cyan"
		>
			<div class="mb-6 flex items-center justify-between">
				<div class="flex items-center gap-2">
					<Icon icon="ion:business-outline" class="text-2xl text-brutalist-cyan" />
					<h2 class="text-xl font-bold">Asignación de Departamento</h2>
				</div>
				<button
					v-if="!isEditingDepartment"
					class="btn btn--compact uppercase"
					@click="startEditingDepartment"
				>
					<Icon icon="ion:pencil" width="20" />
					Editar
				</button>
			</div>

			<div v-if="!isEditingDepartment" class="flex flex-col gap-1 text-sm">
				<span class="font-bold text-muted-foreground">Departamento Actual</span>
				<span class="text-base font-medium">{{
					user?.department?.name || 'Sin departamento asignado'
				}}</span>
			</div>

			<form v-else class="space-y-4" @submit.prevent="saveDepartment">
				<div class="input-group mb-0 max-w-sm">
					<label class="input-label">Seleccionar Departamento</label>
					<select v-model="departmentId" v-bind="departmentIdProps" class="select w-full">
						<option value="null">Sin departamento</option>
						<option v-for="dep in departments" :key="dep.id" :value="dep.id">
							{{ dep.name }}
						</option>
					</select>
				</div>

				<div class="mt-6 flex justify-end gap-2 pt-4">
					<button
						type="button"
						class="btn btn--secondary uppercase"
						@click="cancelEditingDepartment"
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
	.badge {
		@apply inline-block rounded-full px-3 py-1 text-xs font-bold;
	}

	.brutalist-card {
		@apply rounded-2xl border-2 border-foreground bg-background p-6 transition-all duration-300;
		box-shadow: 6px 6px 0px 0px var(--color-shadow);
	}
	.brutalist-card.border-b-brutalist-purple {
		border-bottom-width: 6px;
		border-bottom-color: var(--color-brutalist-purple);
	}
	.brutalist-card.border-b-brutalist-cyan {
		border-bottom-width: 6px;
		border-bottom-color: var(--color-brutalist-cyan);
	}
	.btn--compact {
		@apply px-4 py-1.5 text-sm;
	}
</style>
