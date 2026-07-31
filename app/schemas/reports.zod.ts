import { z } from 'zod';
import { Campus, FaultType, ImpactLevel, ServiceType } from '~/types/domain.types';

export const CreateFaultSchema = z.object({
	type: z.literal('FAULT'),
	faultType: z.enum(FaultType, { message: 'Selecciona un tipo de falla' }),
	subcategory: z.string().min(1, 'Especifica una subcategoría'),
	sede: z.enum(Campus, { message: 'Selecciona una sede' }),
	location: z.string().min(1, 'Especifica el edificio o aula donde ocurre la falla'),
	description: z.string().min(1, 'Agrega una descripción del problema'),
	evidenceUrls: z.array(z.string()).optional(),
	impact: z.enum(ImpactLevel, { message: 'Selecciona el nivel de impacto' }),
});

export const CreateServiceSchema = z.object({
	type: z.literal('SERVICE_REQUEST'),
	serviceType: z.enum(ServiceType, {
		message: 'Selecciona un tipo de servicio',
	}),
	subcategory: z.string().min(1, 'Especifica una subcategoría'),
	sede: z.enum(Campus, { message: 'Selecciona una sede' }),
	location: z.string().min(1, 'Especifica el área o aula del servicio'),
	description: z.string().optional(),
});
