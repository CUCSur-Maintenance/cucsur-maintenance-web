<script setup lang="ts">
	import { Icon } from '@iconify/vue';

	definePageMeta({ layout: 'manager' });
	useHead({ title: 'Códigos de Acceso' });

	type AccessCodeRole = 'DEPARTMENT_HEAD' | 'TECHNICIAN';

	type ApiDepartment = {
		id: string;
		name: string;
		isPublic: boolean;
		head: {
			id: string;
			name: string;
			email: string;
		} | null;
		_count: {
			members: number;
			reports: number;
		};
	};

	type ApiDepartmentsResponse = {
		data: ApiDepartment[];
		meta?: {
			total: number;
			page: number;
			lastPage: number;
			hasNextPage: boolean;
			hasPreviousPage: boolean;
		};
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

	// Department selection modal state & data fetching
	const modalSearchInput = ref('');
	const modalSearch = ref('');
	const modalPage = ref(1);
	const accessFilter = ref('all');

	const accessOptions = {
		public: 'Público',
		private: 'Privado',
	};

	let modalSearchTimeout: any;
	watch(modalSearchInput, (newVal) => {
		clearTimeout(modalSearchTimeout);
		modalSearchTimeout = setTimeout(() => {
			modalSearch.value = newVal;
			modalPage.value = 1;
		}, 500);
	});

	watch([accessFilter], () => {
		modalPage.value = 1;
	});

	const generated = ref(false);
	const generatedCode = ref('');
	const copied = ref(false);
	const loading = ref(false);
	const errorMessage = ref('');

	const { data: departmentsResponse, pending: departmentsPending } =
		await useAsyncData<ApiDepartmentsResponse>(
			'access-code-departments',
			() =>
				$api('/departments/list', {
					query: {
						page: modalPage.value,
						limit: 10,
						search: modalSearch.value || undefined,
						isPublic:
							accessFilter.value === 'all'
								? undefined
								: accessFilter.value === 'public'
									? true
									: false,
					},
				}),
			{ watch: [modalPage, modalSearch, accessFilter] },
		);

	const departments = computed(() => departmentsResponse.value?.data ?? []);
	const modalMeta = computed(() => departmentsResponse.value?.meta);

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
			errorMessage.value = 'Selecciona una opción...';
			return false;
		}

		if (!expiresAt.value) {
			errorMessage.value = 'Selecciona una fecha de expiración.';
			return false;
		}

		if (selectedRole.value === 'DEPARTMENT_HEAD' && !selectedDepartment.value?.id) {
			errorMessage.value = 'Selecciona el área para el jefe de área.';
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
	<div class="mx-auto max-w-125">
		<section class="rounded-3xl bg-surface-container p-6">
			<header v-if="!generated" class="mb-6 space-y-2">
				<div
					class="box mx-auto w-fit bg-brutalist-yellow text-black dark:bg-brutalist-purple dark:text-white"
				>
					<Icon icon="ion:key" width="42" height="42" />
				</div>
				<h1>Claves de Registro</h1>
				<p class="text-label text-center font-bold text-on-surface-variant">
					Genera claves de registro para los <span class="italic">Jefes de Área</span> y
					<span class="italic">Personal de Mantenimiento</span>..
				</p>
			</header>
			<Transition name="form-switch" mode="out-in">
				<form
					v-if="!generated"
					key="form"
					class="flex flex-col gap-4"
					@submit.prevent="generateAccessCode"
				>
					<div class="input-group">
						<label class="input-label" for="role">Rol<span>*</span></label>
						<select id="role" v-model="selectedRole" class="select w-full">
							<option disabled value="">Selecciona una opción...</option>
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
							<span class="input-label">Área<span>*</span></span>

							<div
								v-if="selectedDepartment"
								class="flex items-center justify-between gap-3 rounded-xl border-2 border-outline bg-surface-container-high p-3 shadow-[2px_2px_0px_0px_var(--color-shadow)]"
							>
								<div class="min-w-0">
									<p class="font-bold text-on-surface">
										{{ selectedDepartment.name }}
									</p>
									<p class="text-caption text-on-surface-variant">
										Área seleccionado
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
									<span class="sr-only">Cambiar Área</span>
								</button>
							</div>

							<button
								v-else
								type="button"
								class="btn btn--secondary uppercase"
								@click="isDepartmentModalOpen = true"
							>
								<Icon icon="ion:business" :width="22" :height="22" />
								Seleccionar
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
									<Icon icon="ion:speedometer-outline" :width="24" :height="24" />
								</span>
								<input
									id="maxUses"
									v-model.number="maxUses"
									class="input-field"
									type="number"
									min="1"
									placeholder="EJ. 10"
								/>
							</div>
						</div>
					</Transition>

					<div class="input-group">
						<label class="input-label" for="expiresAt"
							>Fecha de expiración<span>*</span></label
						>
						<input id="expiresAt" v-model="expiresAt" class="w-fit" type="date" />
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
							<Icon icon="ion:key" width="18" height="18" />
							{{ loading ? 'Generando...' : 'Generar' }}
						</button>
					</div>
				</form>

				<div v-else key="result" class="flex flex-col items-center gap-8 text-center">
					<div class="box bg-brutalist-green">
						<Icon icon="ion:checkmark-circle" width="42" height="42" />
					</div>

					<div class="space-y-1">
						<h2 class="text-h1">Listo.</h2>
						<p class="text-label text-on-surface-variant">
							Envia este código a tu
							<span class="text-body-bold">{{ selectedRoleLabel }}</span>
							<span> para su registro.</span>
						</p>
					</div>

					<p
						class="font-display text-lg font-black tracking-wider break-all text-on-surface"
					>
						{{ generatedCode }}
					</p>

					<div class="flex flex-wrap justify-center gap-3">
						<button
							type="button"
							class="btn btn--secondary uppercase"
							@click="resetForm"
						>
							<Icon icon="ion:add-circle" width="22" height="22" />
							Nuevo
						</button>
						<button type="button" class="btn uppercase" @click="copyCode">
							<Icon
								:icon="copied ? 'ion:checkmark' : 'ion:copy'"
								width="22"
								height="22"
							/>
							{{ copied ? 'Copiado' : 'Copiar' }}
						</button>
					</div>
				</div>
			</Transition>
		</section>

		<Modal v-model="isDepartmentModalOpen" size="lg" title="Seleccionar área">
			<div class="space-y-4">
				<p class="text-label text-on-surface-variant">
					Elige el área que quedará vinculada al código de jefe de área.
				</p>

				<!-- Filters -->
				<div class="flex flex-wrap gap-1">
					<button
						v-for="(label, key) in accessOptions"
						:key="key"
						type="button"
						class="tag p-1.5 text-xs transition-all active:shadow-none"
						:class="{
							'bg-brutalist-green text-black':
								accessFilter === key && key === 'public',
							'bg-brutalist-purple text-white':
								accessFilter === key && key === 'private',
							'bg-zinc-100 text-on-surface-variant dark:bg-zinc-800':
								accessFilter !== key,
						}"
						@click="accessFilter = accessFilter === key ? 'all' : key"
					>
						<Icon :icon="key === 'public' ? 'ion:earth' : 'ion:lock-closed'" />
						{{ label }}
					</button>
				</div>

				<!-- Search bar -->
				<div class="input-group mb-2">
					<div class="input-box">
						<span class="input-icon">
							<Icon icon="ion:search-outline" :width="24" :height="24" />
						</span>
						<input
							v-model="modalSearchInput"
							type="text"
							class="input-field"
							placeholder="Buscar por nombre o jefe..."
						/>
					</div>
				</div>

				<div
					v-if="departmentsPending && departments.length === 0"
					class="py-8 text-center font-semibold text-on-surface-variant"
				>
					Cargando áreas...
				</div>

				<div
					v-else-if="departments.length === 0"
					class="py-8 text-center font-semibold text-on-surface-variant"
				>
					No se encontraron áreas.
				</div>

				<div v-else class="max-h-72 space-y-2 overflow-y-auto pr-1">
					<div
						v-for="department in departments"
						:key="department.id"
						class="box mb-2 flex cursor-pointer items-center justify-between rounded-xl bg-surface-container p-3 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
						:class="{
							'border-primary bg-zinc-100! dark:bg-zinc-800!':
								selectedDepartment?.id === department.id,
						}"
						@click="selectDepartment(department)"
					>
						<div class="flex items-center gap-3">
							<div
								class="rounded-lg bg-zinc-100 p-2 text-on-surface dark:bg-zinc-800"
							>
								<Icon
									:icon="department.isPublic ? 'ion:earth' : 'ion:lock-closed'"
									width="20"
									height="20"
								/>
							</div>
							<div>
								<p class="font-sans font-bold text-on-surface">
									{{ department.name }}
								</p>
								<div
									class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-on-surface-variant"
								>
									<span v-if="department.head" class="font-medium">
										Jefe: {{ department.head.name }}
									</span>
									<span v-else class="italic">Sin jefe</span>
									<span class="text-zinc-300 dark:text-zinc-700">•</span>
									<span>{{ department._count?.members || 0 }} miemb.</span>
									<span class="text-zinc-300 dark:text-zinc-700">•</span>
									<span>{{ department._count?.reports || 0 }} rep.</span>
								</div>
							</div>
						</div>
						<div class="flex shrink-0 items-center gap-2">
							<span
								:class="[
									'tag px-1.5 py-0.5 text-[10px] font-bold',
									department.isPublic
										? 'bg-brutalist-green text-black'
										: 'bg-brutalist-purple text-white',
								]"
							>
								{{ department.isPublic ? 'Público' : 'Privado' }}
							</span>
							<Icon
								v-if="selectedDepartment?.id === department.id"
								icon="ion:checkmark-circle"
								class="text-2xl text-primary"
							/>
						</div>
					</div>
				</div>

				<!-- Pagination component inside the modal -->
				<Pagination
					v-if="modalMeta && modalMeta.lastPage > 1"
					v-model="modalPage"
					:has-next-page="modalMeta.hasNextPage"
					:has-previous-page="modalMeta.hasPreviousPage"
					:last-page="modalMeta.lastPage"
					:pending="departmentsPending"
				/>
			</div>

			<template #footer>
				<button
					type="button"
					class="btn btn--secondary uppercase"
					@click="isDepartmentModalOpen = false"
				>
					<Icon icon="ion:close-circle" :width="18" :height="18" />
					Cerrar
				</button>
			</template>
		</Modal>
	</div>
</template>
<style scoped>
	@reference "@/assets/css/main.css";

	h1 {
		@apply text-center;
	}
</style>
