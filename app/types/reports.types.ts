import type { AvatarConfig } from '~/constants/avatarConfig';
import type { ApiResponse } from './common.types';
import type { ApiDepartmentSummary } from './departments.types';
import type {
	Campus,
	FaultType,
	ImpactLevel,
	Priority,
	ReportStatus,
	ReportType,
	ServiceType,
} from './domain.types';
import type { ApiUserSummary } from './users.types';

// ==========================================
// create
// ==========================================
export type ApiCreateReportResponse = {
	success: boolean;
	id: string;
};

// ==========================================
// get
// ==========================================
export type ApiStatusHistoryItem = {
	id: string;
	status: ReportStatus;
	comment: string | null;
	createdAt: string;
	changedBy: ApiUserSummary | null;
};

export type ApiWorkLogItem = {
	id: string;
	comment: string;
	createdAt: string;
	technician: {
		id: string;
		name: string;
		avatar: AvatarConfig | string | null;
	};
};

export type ApiReport = {
	id: string;
	type: ReportType;
	subcategory: string;
	sede: Campus;
	location: string;
	description: string;
	evidenceUrls: string[];
	status: ReportStatus;
	priority: Priority;
	impact: ImpactLevel;
	faultType: FaultType | null;
	serviceType: ServiceType | null;
	createdAt: string;
	updatedAt: string;
	slaDeadline: string | null;
	createdById: string;
	departmentId: string | null;
	assignedToId: string | null;
	createdBy: ApiUserSummary;
	department: ApiDepartmentSummary | null;
	assignedTo: {
		id: string;
		name: string;
		email: string;
		avatar?: AvatarConfig | string | null;
	} | null;
	statusHistory?: ApiStatusHistoryItem[];
	workLogs?: ApiWorkLogItem[];
};

export type ApiReportsResponse = ApiResponse<ApiReport>;

// ==========================================
// stats
// ==========================================
export type ApiManagerReportStats = {
	total: number;
	pendingApproval: number;
	inAttention: number;
	escalated: number;
	resolved: number;
	byStatus: Record<string, number>;
	byPriority: Record<string, number>;
	bySede: Record<string, number>;
	avgResolutionTime: number;
};

export type ApiMemberReportStats = {
	total: number;
	pending: number;
	inProgress: number;
	resolved: number;
};

export type ApiHeadReportStats = {
	total: number;
	pending: number;
	inProgress: number;
	resolved: number;
};

export type ApiTechnicianReportStats = {
	total: number;
	assigned: number;
	inProgress: number;
	resolved: number;
};
