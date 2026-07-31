<script setup lang="ts">
	import { Icon } from '@iconify/vue';
	import UserAvatar from '~/components/UserAvatar.vue';
	import { useAuthStore } from '~/stores/auth';
	import { Role, TechnicianSpecialty } from '~/types/domain.types';
	import { ROLE_CONFIG, SPECIALTY_LABELS, TECHNICIAN_SPECIALTY_CONFIG } from '~/utils/labels';

	const props = defineProps<{
		user: any;
	}>();

	const emit = defineEmits<{
		(e: 'deactivate', userId: string): void;
		(e: 'activate', userId: string): void;
	}>();

	const { userRole } = useAuthStore();

	const userUrl = computed(() => {
		let basePath = 'manager';
		if (userRole === Role.DEPARTMENT_HEAD) basePath = 'head';
		return `/${basePath}/users/${props.user.id}`;
	});

	const canManageUser = computed(() => {
		if (userRole === Role.DEPARTMENT_HEAD) {
			return props.user.role !== Role.DEPARTMENT_HEAD;
		}
		if (userRole === Role.MANAGER) {
			return props.user.role !== Role.MANAGER;
		}
		return true;
	});
</script>

<template>
	<div
		class="box flex cursor-pointer flex-col justify-between rounded-xl bg-surface-container-high p-4 transition-colors hover:bg-sch-hover"
		@click="navigateTo(userUrl)"
	>
		<div class="space-y-3">
			<div class="flex items-start justify-between gap-2">
				<div class="flex min-w-0 items-center gap-3">
					<UserAvatar :avatar="user.avatar" class="shrink-0 shadow-none" />
					<div class="min-w-0">
						<h3 class="truncate text-base font-bold text-on-surface">
							{{ user.name }}
						</h3>
						<p class="truncate text-xs text-on-surface-variant">
							{{ user.email }}
						</p>
					</div>
				</div>
				<span
					class="user-status-badge shrink-0 text-xs font-medium text-on-surface-variant"
					:class="
						user.isActive ? 'user-status-badge--active' : 'user-status-badge--inactive'
					"
				>
					{{ user.isActive ? 'Activo' : 'Inactivo' }}
				</span>
			</div>

			<div
				class="flex flex-wrap justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800"
			>
				<span
					v-if="ROLE_CONFIG[user.role as Role]"
					class="tag text-xs"
					:style="{
						backgroundColor: ROLE_CONFIG[user.role as Role].color,
						color: ROLE_CONFIG[user.role as Role].textColor,
					}"
				>
					<Icon :icon="ROLE_CONFIG[user.role as Role].icon" class="shrink-0 text-xs" />
					{{ ROLE_CONFIG[user.role as Role].label }}
				</span>
				<span
					v-if="
						user.specialty &&
						TECHNICIAN_SPECIALTY_CONFIG[user.specialty as TechnicianSpecialty]
					"
					class="tag text-xs"
					:style="{
						backgroundColor:
							TECHNICIAN_SPECIALTY_CONFIG[user.specialty as TechnicianSpecialty]
								.color,
						color: TECHNICIAN_SPECIALTY_CONFIG[user.specialty as TechnicianSpecialty]
							.textColor,
					}"
				>
					<Icon
						:icon="
							TECHNICIAN_SPECIALTY_CONFIG[user.specialty as TechnicianSpecialty].icon
						"
						class="text-xs"
					/>
					{{ SPECIALTY_LABELS[user.specialty as TechnicianSpecialty] }}
				</span>
			</div>

			<div
				class="border-t border-zinc-200 pt-2 text-xs text-on-surface-variant dark:border-zinc-800"
			>
				<span class="text-[10px] font-bold tracking-wider uppercase">Área: </span>
				<NuxtLink
					v-if="user.department?.id"
					:to="`/manager/departments/${user.department?.id}`"
					@click.stop
					class="font-semibold text-on-surface underline"
				>
					{{ user.department?.name }}
				</NuxtLink>
				<span v-else class="italic">Sin área</span>
			</div>
		</div>

		<div
			class="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800"
		>
			<span class="text-xs font-semibold text-on-surface-variant">Acciones</span>
			<div @click.stop class="flex gap-2">
				<button
					class="btn btn--square h-8 w-8 p-1.5 text-xs"
					@click="navigateTo(userUrl)"
					title="Ver información del usuario"
				>
					<Icon icon="ion:eye" />
				</button>
				<button
					v-if="user.isActive && canManageUser"
					class="btn btn--square h-8 w-8 bg-danger p-1.5 text-xs"
					@click="emit('deactivate', user.id)"
					title="Desactivar usuario"
				>
					<Icon icon="ion:close-circle" />
				</button>
				<button
					v-else-if="!user.isActive && canManageUser"
					class="btn btn--square h-8 w-8 bg-brutalist-green p-1.5 text-xs"
					@click="emit('activate', user.id)"
					title="Activar usuario"
				>
					<Icon icon="ion:checkmark-circle" />
				</button>
			</div>
		</div>
	</div>
</template>
