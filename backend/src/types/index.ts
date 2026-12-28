export interface LeadStatus {
	status: "New" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
}

export interface LeadSource {
	source: "Website" | "LinkedIn" | "Referral" | "Cold Email";
}

export interface LeadSearchFilters {
	query: string;
	status?: "New" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
	source?: "Website" | "LinkedIn" | "Referral" | "Cold Email";
	salePerson?: number;
	order?: "asc" | "desc";
}
