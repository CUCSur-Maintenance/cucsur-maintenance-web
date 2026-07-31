import { FaultType, ServiceType } from '~/types/domain.types';

export const FAULT_SUBCATEGORIES: Record<FaultType, string[]> = {
	ELECTRICAL: ['Apagón parcial', 'Corto circuito', 'Contacto dañado', 'Lámpara quemada'],
	PLUMBING: ['Fuga de agua', 'Drenaje tapado', 'Llave rota', 'Baño sin agua'],
	AC: ['No enfría', 'Hace ruido', 'No enciende', 'Fuga de refrigerante'],
	COMPUTER: ['Equipo no enciende', 'Monitor dañado', 'Teclado/mouse roto', 'Red sin conexión'],
	FURNITURE: ['Silla rota', 'Mesa dañada', 'Puerta/ventana', 'Cancelería'],
};

export const SERVICE_SUBCATEGORIES: Record<ServiceType, string[]> = {
	WATER: ['Garrafón vacío'],
	CLEANING: ['Limpieza de área', 'Recolección de basura', 'Limpieza de baños'],
	SUPPLIES: ['Papel', 'Plumas/lápices', 'Folders', 'Otros materiales'],
	FURNITURE_LOAN: ['Sillas', 'Mesas', 'Pizarrón', 'Proyector'],
};
