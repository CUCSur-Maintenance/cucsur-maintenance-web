import {
	Role,
	ReportStatus,
	Priority,
	ImpactLevel,
	Campus,
	FaultType,
	ServiceType,
	TechnicianSpecialty,
} from '~/types/prisma-enums';

export const ROLE_LABELS: Record<Role, string> = {
	[Role.MANAGER]: 'Manager',
	[Role.MEMBER]: 'Miembro',
	[Role.DEPARTMENT_HEAD]: 'Jefe de Departamento',
	[Role.TECHNICIAN]: 'Técnico',
};

export const ROLE_ROUTE_MAP: Record<Role, string> = {
	[Role.MEMBER]: 'member',
	[Role.DEPARTMENT_HEAD]: 'head',
	[Role.TECHNICIAN]: 'technician',
	[Role.MANAGER]: 'manager',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
	[ReportStatus.PENDING_APPROVAL]: 'Pendiente de Aprobación',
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

export const CAMPUS_LABELS: Record<Campus, string> = {
	[Campus.CUCSUR_AUTLAN]: 'Autlán',
	[Campus.CUCSUR_ANONAS]: 'Las Anonas',
	[Campus.CUCSUR_EL_GRULLO]: 'El Grullo',
	[Campus.CUCSUR_POSGRADOS]: 'Posgrados',
};

export const FAULT_TYPE_LABELS: Record<FaultType, string> = {
	[FaultType.ELECTRICAL]: 'Eléctrica',
	[FaultType.PLUMBING]: 'Fontanería',
	[FaultType.AC]: 'Aire Acondicionado',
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
	[TechnicianSpecialty.GENERAL]: 'Mantenimiento General',
};
