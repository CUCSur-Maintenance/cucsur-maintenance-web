import { FaultType, ServiceType } from '~/types/domain.types';

export const FAULT_SUBCATEGORIES: Record<FaultType, string[]> = {
	[FaultType.ELECTRICAL]: [
		'Apagón parcial',
		'Corto circuito',
		'Contacto dañado',
		'Lámpara quemada',
	],
	[FaultType.PLUMBING]: [
		'Fuga de agua',
		'Drenaje tapado',
		'Llave rota',
		'Baño sin agua',
	],
	[FaultType.AC]: [
		'No enfría',
		'Hace ruido',
		'No enciende',
		'Fuga de refrigerante',
	],
	[FaultType.COMPUTER]: [
		'Equipo no enciende',
		'Monitor dañado',
		'Teclado/mouse roto',
		'Red sin conexión',
	],
	[FaultType.FURNITURE]: [
		'Silla rota',
		'Mesa dañada',
		'Puerta/ventana',
		'Cancelería',
	],
};

export const SERVICE_SUBCATEGORIES: Record<ServiceType, string[]> = {
	[ServiceType.WATER]: ['Garrafón vacío'],
	[ServiceType.CLEANING]: [
		'Limpieza de área',
		'Recolección de basura',
		'Limpieza de baños',
	],
	[ServiceType.SUPPLIES]: [
		'Papel',
		'Plumas/lápices',
		'Folders',
		'Otros materiales',
	],
	[ServiceType.FURNITURE_LOAN]: ['Sillas', 'Mesas', 'Pizarrón', 'Proyector'],
};
