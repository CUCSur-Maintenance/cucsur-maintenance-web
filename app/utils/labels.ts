import {
	Campus,
	FaultType,
	ImpactLevel,
	Priority,
	ReportStatus,
	Role,
	ServiceType,
	TechnicianSpecialty,
} from '~/types/domain.types';

export const ROLE_LABELS: Record<Role, string> = {
	[Role.MANAGER]: 'Manager',
	[Role.MEMBER]: 'Miembro',
	[Role.DEPARTMENT_HEAD]: 'Jefe de Área',
	[Role.TECHNICIAN]: 'Técnico',
};

export const ROLE_ROUTE_MAP: Record<Role, string> = {
	[Role.MEMBER]: 'member',
	[Role.DEPARTMENT_HEAD]: 'head',
	[Role.TECHNICIAN]: 'technician',
	[Role.MANAGER]: 'manager',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
	[ReportStatus.PENDING_APPROVAL]: 'Pendiente',
	[ReportStatus.APPROVED]: 'Aprobado',
	[ReportStatus.REJECTED]: 'Rechazado',
	[ReportStatus.ASSIGNED]: 'Asignado',
	[ReportStatus.IN_PROGRESS]: 'En Progreso',
	[ReportStatus.RESOLVED]: 'Resuelto',
	[ReportStatus.CLOSED]: 'Cerrado',
	[ReportStatus.CANCELLED]: 'Cancelado',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
	[Priority.LOW]: 'Baja',
	[Priority.NORMAL]: 'Normal',
	[Priority.HIGH]: 'Alta',
	[Priority.URGENT]: 'Urgente',
};

export const IMPACT_LABELS: Record<ImpactLevel, string> = {
	[ImpactLevel.LOW]: 'No Afecta',
	[ImpactLevel.MEDIUM]: 'Afecta Parcialmente',
	[ImpactLevel.HIGH]: 'Detiene la operación',
};

export const IMPACT_CONFIG: Record<
	ImpactLevel,
	{ label: string; bgColor: string; textColor: string }
> = {
	[ImpactLevel.LOW]: {
		label: IMPACT_LABELS[ImpactLevel.LOW],
		bgColor: 'bg-brutalist-green',
		textColor: 'text-zinc-900',
	},
	[ImpactLevel.MEDIUM]: {
		label: IMPACT_LABELS[ImpactLevel.MEDIUM],
		bgColor: 'bg-brutalist-yellow',
		textColor: 'text-zinc-900',
	},
	[ImpactLevel.HIGH]: {
		label: IMPACT_LABELS[ImpactLevel.HIGH],
		bgColor: 'bg-danger',
		textColor: 'text-white',
	},
};

export const CAMPUS_LABELS: Record<Campus, string> = {
	[Campus.CUCSUR_AUTLAN]: 'Sede Principal',
	[Campus.CUCSUR_ANONAS]: 'Las Anonas',
	[Campus.CUCSUR_EL_GRULLO]: 'Edificio de Lic. en Artes',
	[Campus.CUCSUR_POSGRADOS]: 'Posgrados',
	[Campus.CASA_UNIVERSITARIA_AUTLAN]: 'Casa Universitaria',
	[Campus.CAMPO_TORTUGUERO]: 'Campo Tortuguero',
	[Campus.LAS_URRACAS]: 'Las Urracas',
	[Campus.CUCSUR_ZONAS_COSTERAS]: 'Zonas Costeras',
};

export const FAULT_TYPE_LABELS: Record<FaultType, string> = {
	[FaultType.ELECTRICAL]: 'Eléctrica',
	[FaultType.PLUMBING]: 'Fontanería',
	[FaultType.AC]: 'Aire',
	[FaultType.COMPUTER]: 'Cómputo',
	[FaultType.FURNITURE]: 'Mobiliario',
};

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
	[ServiceType.WATER]: 'Agua',
	[ServiceType.CLEANING]: 'Limpieza',
	[ServiceType.SUPPLIES]: 'Suministros',
	[ServiceType.FURNITURE_LOAN]: 'Préstamo de Mobiliario',
};

export const SPECIALTY_LABELS: Record<TechnicianSpecialty, string> = {
	[TechnicianSpecialty.ELECTRICAL]: 'Electricista',
	[TechnicianSpecialty.PLUMBING]: 'Fontanero',
	[TechnicianSpecialty.HVAC]: 'Climatización',
	[TechnicianSpecialty.COMPUTER]: 'Soporte Técnico',
	[TechnicianSpecialty.CLEANING]: 'Intendencia',
	[TechnicianSpecialty.GARDENING]: 'Jardinería',
	[TechnicianSpecialty.GENERAL]: 'Mantenimiento General',
};

export const STATUS_CONFIG: Record<ReportStatus, { label: string; class: string }> = {
	[ReportStatus.PENDING_APPROVAL]: {
		label: STATUS_LABELS[ReportStatus.PENDING_APPROVAL],
		class: 'report-status-badge--pending-approval',
	},
	[ReportStatus.APPROVED]: {
		label: STATUS_LABELS[ReportStatus.APPROVED],
		class: 'report-status-badge--approved',
	},
	[ReportStatus.REJECTED]: {
		label: STATUS_LABELS[ReportStatus.REJECTED],
		class: 'report-status-badge--rejected',
	},
	[ReportStatus.ASSIGNED]: {
		label: STATUS_LABELS[ReportStatus.ASSIGNED],
		class: 'report-status-badge--assigned',
	},
	[ReportStatus.IN_PROGRESS]: {
		label: STATUS_LABELS[ReportStatus.IN_PROGRESS],
		class: 'report-status-badge--in-progress',
	},
	[ReportStatus.RESOLVED]: {
		label: STATUS_LABELS[ReportStatus.RESOLVED],
		class: 'report-status-badge--resolved',
	},
	[ReportStatus.CLOSED]: {
		label: STATUS_LABELS[ReportStatus.CLOSED],
		class: 'report-status-badge--closed',
	},
	[ReportStatus.CANCELLED]: {
		label: STATUS_LABELS[ReportStatus.CANCELLED],
		class: 'report-status-badge--cancelled',
	},
};

export const FAULT_TYPE_CONFIG: Record<
	FaultType,
	{ label: string; icon: string; color: string; textColor: string }
> = {
	[FaultType.ELECTRICAL]: {
		label: 'Eléctrica',
		icon: 'ion:flash-outline',
		color: 'var(--color-brutalist-yellow)',
		textColor: '#18181b',
	},
	[FaultType.PLUMBING]: {
		label: 'Plomería',
		icon: 'ion:water-outline',
		color: 'var(--color-brutalist-cyan)',
		textColor: '#18181b',
	},
	[FaultType.AC]: {
		label: 'Climatización',
		icon: 'ion:snow-outline',
		color: 'var(--color-brutalist-purple)',
		textColor: '#ffffff',
	},
	[FaultType.COMPUTER]: {
		label: 'Cómputo',
		icon: 'ion:desktop-outline',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	[FaultType.FURNITURE]: {
		label: 'Mobiliario',
		icon: 'ion:cube-outline',
		color: 'var(--color-brutalist-orange)',
		textColor: '#18181b',
	},
};

export const SERVICE_TYPE_CONFIG: Record<
	ServiceType,
	{ label: string; icon: string; color: string; textColor: string }
> = {
	[ServiceType.WATER]: {
		label: 'Agua',
		icon: 'ion:water-outline',
		color: 'var(--color-brutalist-cyan)',
		textColor: '#18181b',
	},
	[ServiceType.CLEANING]: {
		label: 'Limpieza',
		icon: 'ion:trash-outline',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	[ServiceType.SUPPLIES]: {
		label: 'Materiales',
		icon: 'ion:cube-outline',
		color: 'var(--color-brutalist-orange)',
		textColor: '#18181b',
	},
	[ServiceType.FURNITURE_LOAN]: {
		label: 'Mobiliario',
		icon: 'ion:bed-outline',
		color: 'var(--color-brutalist-purple)',
		textColor: '#ffffff',
	},
};

export const TECHNICIAN_SPECIALTY_CONFIG: Record<
	TechnicianSpecialty,
	{ label: string; icon: string; color: string; textColor: string }
> = {
	[TechnicianSpecialty.ELECTRICAL]: {
		label: 'Electricista',
		icon: 'ion:flash-outline',
		color: 'var(--color-brutalist-yellow)',
		textColor: '#18181b',
	},
	[TechnicianSpecialty.PLUMBING]: {
		label: 'Fontanero',
		icon: 'ion:water-outline',
		color: 'var(--color-brutalist-cyan)',
		textColor: '#18181b',
	},
	[TechnicianSpecialty.HVAC]: {
		label: 'Climatización',
		icon: 'ion:snow-outline',
		color: 'var(--color-brutalist-purple)',
		textColor: '#ffffff',
	},
	[TechnicianSpecialty.COMPUTER]: {
		label: 'Soporte Técnico',
		icon: 'ion:desktop-outline',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	[TechnicianSpecialty.CLEANING]: {
		label: 'Intendencia',
		icon: 'ion:color-wand-outline',
		color: 'var(--color-brutalist-cyan)',
		textColor: '#18181b',
	},
	[TechnicianSpecialty.GARDENING]: {
		label: 'Jardinería',
		icon: 'ion:cut-outline',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	[TechnicianSpecialty.GENERAL]: {
		label: 'Mantenimiento General',
		icon: 'ion:build-outline',
		color: 'var(--color-brutalist-orange)',
		textColor: '#18181b',
	},
};

export const ROLE_CONFIG: Record<
	Role,
	{ label: string; icon: string; color: string; textColor: string }
> = {
	[Role.MANAGER]: {
		label: 'Admin',
		icon: 'ph:crown-bold',
		color: 'var(--color-brutalist-pink)',
		textColor: '#ffffff',
	},
	[Role.DEPARTMENT_HEAD]: {
		label: 'Jefe',
		icon: 'ion:briefcase',
		color: 'var(--color-brutalist-purple)',
		textColor: '#ffffff',
	},
	[Role.TECHNICIAN]: {
		label: 'Técnico',
		icon: 'ion:build',
		color: 'var(--color-brutalist-orange)',
		textColor: '#18181b',
	},
	[Role.MEMBER]: {
		label: 'Miembro',
		icon: 'ion:person',
		color: 'var(--color-brutalist-cyan)',
		textColor: '#18181b',
	},
};

export const DEPARTMENT_VISIBILITY_CONFIG: Record<
	'true' | 'false',
	{ label: string; icon: string; color: string; textColor: string }
> = {
	true: {
		label: 'Público',
		icon: 'ion:earth',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	false: {
		label: 'Privado',
		icon: 'ion:lock-closed',
		color: 'var(--color-brutalist-purple)',
		textColor: '#ffffff',
	},
};

export const USER_STATUS_CONFIG: Record<
	'true' | 'false',
	{ label: string; icon: string; color: string; textColor: string }
> = {
	true: {
		label: 'Activo',
		icon: 'ion:checkmark-circle',
		color: 'var(--color-brutalist-green)',
		textColor: '#18181b',
	},
	false: {
		label: 'Inactivo',
		icon: 'ion:close-circle',
		color: 'var(--color-brutalist-red)',
		textColor: '#ffffff',
	},
};
