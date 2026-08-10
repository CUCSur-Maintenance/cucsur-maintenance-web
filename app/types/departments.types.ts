export type ApiDepartmentSummary = {
	id: string;
	name: string;
};

export type ApiDepartmentStats = {
	total: number;
	public: number;
	private: number;
	withoutHead: number;
};
