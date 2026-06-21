<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Códigos de Acceso' });

	type AccessCodeRole = 'DEPARTMENT_HEAD' | 'TECHNICIAN';

	type ApiDepartment = {
		id: string;
		name: string;
	};

	type ApiDepartmentsResponse = {
		data: ApiDepartment[];
	};

	type ApiAccessCodeResponse = {
		id?: string;
		code?: string;
		data?: {
			id?: string;
			code?: string;
		};
		accessCode?: {
			id?: string;
			code?: string;
		};
	};

	const { $api } = useNuxtApp();

	const selectedRole = ref<AccessCodeRole | ''>('');
	const expiresAt = ref('');
	const maxUses = ref<number | null>(null);

	const selectedDepartment = ref<ApiDepartment | null>(null);
	const isDepartmentModalOpen = ref(false);

	const generated = ref(false);
	const generatedCode = ref('');
	const copied = ref(false);
	const loading = ref(false);
	const errorMessage = ref('');

	const { data: departmentsResponse, pending: departmentsPending } =
		await useAsyncData<ApiDepartmentsResponse>('access-code-departments', () =>
			$api('/departments/list', {
				query: {
					page: 1,
					limit: 100,
				},
			}),
		);

	const departments = computed(() => departmentsResponse.value?.data ?? []);

	const selectedRoleLabel = computed(() => {
		if (selectedRole.value === 'DEPARTMENT_HEAD') return 'Jefe de Área';
		if (selectedRole.value === 'TECHNICIAN') return 'Personal de Mantenimiento';
		return 'Sin seleccionar';
	});

	watch(selectedRole, (role) => {
		errorMessage.value = '';
		generated.value = false;
		generatedCode.value = '';
		copied.value = false;

		if (role === 'DEPARTMENT_HEAD') {
			maxUses.value = null;
		}

		if (role === 'TECHNICIAN') {
			selectedDepartment.value = null;
		}
	});

	function selectDepartment(department: ApiDepartment) {
		selectedDepartment.value = department;
		isDepartmentModalOpen.value = false;
	}

	function validateForm() {
		errorMessage.value = '';

		if (!selectedRole.value) {
			errorMessage.value = 'Selecciona un rol.';
			return false;
		}

		if (!expiresAt.value) {
			errorMessage.value = 'Selecciona una fecha de expiración.';
			return false;
		}

		if (selectedRole.value === 'DEPARTMENT_HEAD' && !selectedDepartment.value?.id) {
			errorMessage.value = 'Selecciona el departamento para el jefe de área.';
			return false;
		}

		if (selectedRole.value === 'TECHNICIAN' && (!maxUses.value || maxUses.value < 1)) {
			errorMessage.value = 'Ingresa un límite de usos válido.';
			return false;
		}

		return true;
	}

	function getResponseCode(response: ApiAccessCodeResponse) {
		return response.code ?? response.data?.code ?? response.accessCode?.code ?? '';
	}

	async function generateAccessCode() {
		if (!validateForm()) return;

		loading.value = true;
		errorMessage.value = '';
		copied.value = false;

		try {
			const payload =
				selectedRole.value === 'DEPARTMENT_HEAD'
					? {
							role: 'DEPARTMENT_HEAD',
							departmentId: selectedDepartment.value?.id,
							maxUses: 1,
							expiresAt: new Date(expiresAt.value).toISOString(),
						}
					: {
							role: 'TECHNICIAN',
							maxUses: maxUses.value,
							expiresAt: new Date(expiresAt.value).toISOString(),
						};

			const response = await $api<ApiAccessCodeResponse>('/access-codes/create', {
				method: 'POST',
				body: payload,
			});

			generatedCode.value = getResponseCode(response);

			if (!generatedCode.value) {
				throw new Error('El backend no regresó el campo code.');
			}

			generated.value = true;
		} catch (err: any) {
			console.error(err);
			errorMessage.value =
				err.data?.message ||
				err.message ||
				'No se pudo generar el código de acceso. Revisa el backend o el endpoint.';
		} finally {
			loading.value = false;
		}
	}

	async function copyCode() {
		if (!generatedCode.value) return;

		await navigator.clipboard.writeText(generatedCode.value);
		copied.value = true;

		setTimeout(() => {
			copied.value = false;
		}, 1600);
	}

	function resetForm() {
		selectedRole.value = '';
		expiresAt.value = '';
		maxUses.value = null;
		selectedDepartment.value = null;
		generatedCode.value = '';
		generated.value = false;
		copied.value = false;
		errorMessage.value = '';
	}
</script>

<template>
	<div class="mx-auto flex max-w-150 flex-col gap-5">
		<header class="flex flex-col gap-1">
			<h1>Códigos de Acceso</h1>
			<p class="text-label text-center text-muted-foreground">
				Genera códigos para jefes de área o personal de mantenimiento.
			</p>
		</header>

		<section class="access-card overflow-hidden rounded-3xl bg-white p-6 dark:bg-zinc-950">
			<Transition name="form-switch" mode="out-in">
				<form
					v-if="!generated"
					key="form"
					class="flex flex-col gap-4"
					@submit.prevent="generateAccessCode"
				>
					<div
						class="flex items-start gap-3 rounded-2xl border-2 border-foreground bg-background-secondary p-4"
					>
						<div
							class="rounded-xl border-2 border-foreground bg-brutalist-yellow p-2 text-foreground shadow-[2px_2px_0px_0px_var(--color-shadow)] dark:bg-brutalist-purple dark:text-white"
						>
							<Icon icon="ion:key-outline" :width="24" :height="24" />
						</div>

						<div>
							<h2 class="text-xl">Código de Acceso</h2>
							<p class="text-label text-muted-foreground">
								Selecciona los datos necesarios y presiona generar.
							</p>
						</div>
					</div>
					<div class="input-group">
						<label class="input-label" for="role">Rol<span>*</span></label>
						<select id="role" v-model="selectedRole" class="select w-full">
							<option disabled value="">Selecciona un rol</option>
							<option value="DEPARTMENT_HEAD">Jefe de Área</option>
							<option value="TECHNICIAN">Personal de Mantenimiento</option>
						</select>
					</div>

					<Transition name="fade-slide" mode="out-in">
						<div
							v-if="selectedRole === 'DEPARTMENT_HEAD'"
							key="department-head"
							class="input-group"
						>
							<span class="input-label">Departamento<span>*</span></span>

							<div
								v-if="selectedDepartment"
								class="flex items-center justify-between gap-3 rounded-xl border-2 border-foreground bg-background p-3 shadow-[2px_2px_0px_0px_var(--color-shadow)]"
							>
								<div class="min-w-0">
									<p class="font-bold text-foreground">
										{{ selectedDepartment.name }}
									</p>
									<p class="text-caption text-muted-foreground">
										Departamento seleccionado
									</p>
								</div>

								<button
									type="button"
									class="btn btn--secondary btn--square"
									@click="isDepartmentModalOpen = true"
								>
									<Icon
										icon="ion:swap-horizontal-outline"
										:width="20"
										:height="20"
									/>
									<span class="sr-only">Cambiar departamento</span>
								</button>
							</div>

							<button
								v-else
								type="button"
								class="btn btn--secondary w-full"
								@click="isDepartmentModalOpen = true"
							>
								<Icon icon="ion:business-outline" :width="22" :height="22" />
								Seleccionar departamento
							</button>
						</div>

						<div
							v-else-if="selectedRole === 'TECHNICIAN'"
							key="technician"
							class="input-group"
						>
							<label class="input-label" for="maxUses"
								>Límite de usos<span>*</span></label
							>
							<div class="input-box">
								<span class="input-icon">
									<Icon icon="ion:repeat-outline" :width="24" :height="24" />
								</span>
								<input
									id="maxUses"
									v-model.number="maxUses"
									class="input-field"
									type="number"
									min="1"
									placeholder="Ej. 10"
								/>
							</div>
						</div>
					</Transition>

					<div class="input-group">
						<label class="input-label" for="expiresAt"
							>Fecha de expiración<span>*</span></label
						>
						<input id="expiresAt" v-model="expiresAt" class="w-full" type="date" />
					</div>

					<Transition name="fade-slide">
						<p
							v-if="errorMessage"
							class="rounded-xl border-2 border-danger bg-danger/10 p-3 text-sm font-bold text-danger"
						>
							{{ errorMessage }}
						</p>
					</Transition>

					<div class="mt-2 flex justify-end">
						<button
							class="btn uppercase"
							:class="{ 'btn--disabled': loading }"
							:disabled="loading"
							type="submit"
						>
							{{ loading ? 'Generando...' : 'Generar' }}
							<Icon icon="ion:key-outline" :width="18" :height="18" />
						</button>
					</div>
				</form>

				<div v-else key="result" class="flex flex-col items-center gap-6 text-center">
					<div
						class="rounded-2xl border-2 border-foreground bg-brutalist-green p-4 text-foreground shadow-[4px_4px_0px_0px_var(--color-shadow)]"
					>
						<Icon icon="ion:checkmark-circle-outline" :width="42" :height="42" />
					</div>

					<div class="space-y-1">
						<h2>Código generado</h2>
						<p class="text-label text-muted-foreground">
							Código para:
							<span class="font-bold text-foreground">{{ selectedRoleLabel }}</span>
						</p>
					</div>

					<div
						class="code-result w-full rounded-3xl border-2 border-foreground bg-background-secondary p-5 shadow-[4px_4px_0px_0px_var(--color-shadow)]"
					>
						<p
							class="font-display text-2xl font-black tracking-wider break-all text-foreground md:text-3xl"
						>
							{{ generatedCode }}
						</p>
					</div>

					<div class="flex flex-wrap justify-center gap-3">
						<button type="button" class="btn uppercase" @click="copyCode">
							<Icon
								:icon="copied ? 'ion:checkmark-outline' : 'ion:copy-outline'"
								:width="22"
								:height="22"
							/>
							{{ copied ? 'Copiado' : 'Copiar código' }}
						</button>

						<button
							type="button"
							class="btn btn--secondary uppercase"
							@click="resetForm"
						>
							<Icon icon="ion:add-circle-outline" :width="22" :height="22" />
							Nuevo código
						</button>
					</div>
				</div>
			</Transition>
		</section>

		<BaseModal v-model="isDepartmentModalOpen" size="lg" title="Seleccionar departamento">
			<div class="space-y-3">
				<p class="text-label text-muted-foreground">
					Elige el departamento que quedará vinculado al código de jefe de área.
				</p>

				<div
					v-if="departmentsPending"
					class="py-8 text-center font-semibold text-muted-foreground"
				>
					Cargando departamentos...
				</div>

				<div
					v-else-if="departments.length === 0"
					class="py-8 text-center font-semibold text-muted-foreground"
				>
					No se encontraron departamentos.
				</div>

				<div v-else class="max-h-90 space-y-2 overflow-y-auto pr-1">
					<button
						v-for="department in departments"
						:key="department.id"
						type="button"
						class="flex w-full items-center justify-between rounded-xl border-2 border-foreground bg-background p-3 text-left shadow-[2px_2px_0px_0px_var(--color-shadow)] transition-colors hover:bg-background-secondary"
						:class="{
							'border-primary bg-background-focused!':
								selectedDepartment?.id === department.id,
						}"
						@click="selectDepartment(department)"
					>
						<span class="font-bold text-foreground">{{ department.name }}</span>
						<Icon
							v-if="selectedDepartment?.id === department.id"
							icon="ion:checkmark-circle"
							class="text-primary"
							:width="24"
							:height="24"
						/>
					</button>
				</div>
			</div>

			<template #footer>
				<button
					type="button"
					class="btn btn--secondary uppercase"
					@click="isDepartmentModalOpen = false"
				>
					<Icon icon="ion:close-circle-outline" :width="18" :height="18" />
					Cerrar
				</button>
			</template>
		</BaseModal>
	</div>
</template>
<style scoped>
	@reference "@/assets/css/main.css";

	h1 {
		@apply text-center;
	}
</style>
