import type { AuthRequest } from "../middlewares/requireAuth.ts";
import {
	changeLeadStatusService,
	createLeadService,
	deleteLeadService,
	getLeadByIdService,
	getLeadsService,
	searchLeadsService,
	updateLeadService,
} from "../services/leads.service.ts";
import type { Response } from "express";
import { DrizzleQueryError } from "drizzle-orm";
import { CreateLeadSchema, SearchSchema, UpdateLeadSchema } from "../schema/index.ts";

// Send known errors to the client, but never raw SQL from a failed query
const sendSaveError = (res: Response, error: unknown, fallback: string) => {
	if (error instanceof DrizzleQueryError) {
		// 23503 = foreign key violation, the only one on leads is the salesperson
		if ((error.cause as { code?: string } | undefined)?.code === "23503") {
			res.status(400).json({ message: "Assigned salesperson not found" });
			return;
		}
		console.error(fallback, error);
		res.status(500).json({ message: fallback });
		return;
	}
	if (error instanceof Error) {
		res.status(400).json({ message: error.message });
		return;
	}
	res.status(500).json({ message: fallback });
};

// Create new Lead API
export const createLead = async (req: AuthRequest, res: Response) => {
	try {
		const parsed = CreateLeadSchema.safeParse(req.body ?? {});
		if (!parsed.success) {
			res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid lead data" });
			return;
		}

		const result = await createLeadService(parsed.data);
		res.status(201).json({ message: "Lead created successfully", lead: result });
	} catch (error) {
		sendSaveError(res, error, "Error creating lead");
	}
};
 
// Get all leads API
export const getLeads = async (req: AuthRequest, res: Response) => {
	try {
		const leads = await getLeadsService();
		res.status(200).json({ leads });
	} catch (error) {
		res.status(500).json({ message: "Error fetching leads" });
	}
};

// Get lead by ID API
export const getLeadById = async (req: AuthRequest, res: Response) => {
	try {
		const id = Number(req.params.id);
		if (isNaN(id)) {
			res.status(400).json({ message: "Invalid lead ID" });
			return;
		}

		const lead = await getLeadByIdService(id);
		if (!lead || lead.length === 0) {
			res.status(404).json({ message: "Lead not found" });
			return;
		}
		res.status(200).json({ lead: lead[0] });
	} catch (error) {
		res.status(500).json({ message: "Error fetching lead" });
	}
};

// Update lead API
export const updateLead = async (req: AuthRequest, res: Response) => {
	try {
		const id = Number(req.params.id);
		if (isNaN(id)) {
			res.status(400).json({ message: "Invalid lead ID" });
			return;
		}

		const parsed = UpdateLeadSchema.safeParse(req.body ?? {});
		if (!parsed.success) {
			res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid lead data" });
			return;
		}

		const result = await updateLeadService(id, parsed.data);
		res.status(200).json({ message: "Lead updated successfully", lead: result[0] });
	} catch (error) {
		sendSaveError(res, error, "Error updating lead");
	}
};

// Delete lead API
export const deleteLead = async (req: AuthRequest, res: Response) => {
	try {
		const id = Number(req.params.id);
		if (isNaN(id)) {
			res.status(400).json({ message: "Invalid lead ID" });
			return;
		}

		await deleteLeadService(id);
		res.status(200).json({ message: "Lead deleted successfully" });
	} catch (error) {
		if (error instanceof Error) {
			res.status(400).json({ message: error.message });
		} else {
			res.status(500).json({ message: "Error deleting lead" });
		}
	}
};

// Change lead status API
export const changeLeadStatus = async (req: AuthRequest, res: Response) => {
	try {
		const id = Number(req.params.id);
		if (isNaN(id)) {
			res.status(400).json({ message: "Invalid lead ID" });
			return;
		}

		const { status } = req.body;
		if (!status) {
			res.status(400).json({ message: "Status is required" });
			return;
		}

		const validStatuses = ["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"];
		if (!validStatuses.includes(status)) {
			res.status(400).json({ message: "Invalid status value" });
			return;
		}

		const result = await changeLeadStatusService(id, status);
		res.status(200).json({ message: "Lead status updated successfully", lead: result[0] });
	} catch (error) {
		if (error instanceof Error) {
			res.status(400).json({ message: error.message });
		} else {
			res.status(500).json({ message: "Error updating lead status" });
		}
	}
};

// Search leads API
export const searchLeads = async (req: AuthRequest, res: Response) => {
  console.log("Search query parameters:", req.query); 
	try{
		const result = SearchSchema.safeParse(req.query);
		if (!result.success) {
			res.status(400).json({ message: "Invalid query parameters", errors: result.error });
			return;
		}
		const { query, status, source, salePerson, order } = result.data;

		const leads = await searchLeadsService(query, status, source, salePerson, order);
		res.status(200).json({ leads });
	} catch (error) {
		if (error instanceof Error) {
			res.status(400).json({ message: error.message });
		} else {
			res.status(500).json({ message: "Error searching leads" });
		}
	}
};
