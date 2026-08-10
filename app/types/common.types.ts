export type ApiMeta = {
	total: number;
	page: number;
	lastPage: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
};

export type ApiResponse<T> = {
	data: T[];
	meta: ApiMeta;
};
