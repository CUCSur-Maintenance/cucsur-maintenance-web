import type { AvatarConfig } from '~/constants/avatarConfig';
import type { Role } from './domain.types';

export type ApiUserSummary = {
	id: string;
	name: string;
	email: string;
	role: Role;
	avatar?: AvatarConfig | string | null;
};

export type ApiUser = {
	id: string;
	name: string;
	email: string;
	role: Role;
	isActive: boolean;
	avatar?: AvatarConfig | string | null;
	departmentId?: string | null;
	specialty: string | null;
	department: {
		id: string;
		name: string;
	} | null;
	createdAt: string;
};

export type ApiUsersStats = {
	total: number;
	departmentHeads?: number;
	technicians?: number;
	members?: number;
	actives: number;
	inactives: number;
};
