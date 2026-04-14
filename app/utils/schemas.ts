import { z } from 'zod';
import { FaultType, ServiceType, Campus, ImpactLevel } from '~/types/prisma-enums';

export const CreateFaultSchema = z.object({
	type: z.literal('FAULT'),
	faultType: z.enum(FaultType),
	subcategory: z.string().min(1, 'Especifica una falla'),
	sede: z.enum(Campus),
	location: z.string().min(1, 'Especifica el edificio o aula donde ocurre la falla'),
	description: z.string().min(1, 'Agrega una descripción del problema'),
	evidenceUrls: z.array(z.string()).optional(),
	impact: z.enum(ImpactLevel),
});

export const CreateServiceSchema = z.object({
	type: z.literal('SERVICE_REQUEST'),
	serviceType: z.enum(ServiceType),
	subcategory: z.string().min(1, 'Especifica una subcategoría'),
	sede: z.enum(Campus),
	location: z.string().min(1, 'Especifica la zona'),
	description: z.string().optional(),
});
