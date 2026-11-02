import { ServiceType, type FaultType } from './domain.types';

export interface NotificationReportSummary {
	id: string;
	faultType?: FaultType;
	serviceType?: ServiceType;
	subcategory: string;
}

export interface NotificationItem {
	id: string;
	message: string;
	read: boolean;
	createdAt: string;
	userId: string;
	reportId: string | null;
	report?: NotificationReportSummary | null;
}

export interface NotificationsMeta {
	total: number;
	page: number;
	limit: number;
	lastPage: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

export interface NotificationsPaginationResponse {
	data: NotificationItem[];
	meta: NotificationsMeta;
}

export interface UnreadCountResponse {
	count: number;
}
