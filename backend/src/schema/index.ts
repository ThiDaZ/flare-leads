import { z } from "zod";

export const SearchSchema = z.object({
  query: z.string().default("").optional(),
  status: z.enum(["New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"]).optional(),
  source: z.enum(["Website", "LinkedIn", "Referral", "Cold Email"]).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  salePerson: z.coerce.number().optional()
});

// Fields a client is allowed to write; anything else (id, created_at...) is stripped
export const CreateLeadSchema = z.object({
  leadName: z.string("Lead name is required").trim().min(1, "Lead name is required"),
  companyName: z.string().trim().nullish(),
  email: z.string("Email is required").trim().pipe(z.email("Enter a valid email address")),
  phoneNumber: z.string("Phone number is required").trim().min(1, "Phone number is required"),
  leadSource: z.enum(["Website", "LinkedIn", "Referral", "Cold Email"], "Select a lead source"),
  // upper limit matches decimal(10, 2) in the leads table
  dealValue: z
    .number("Deal value must be a number")
    .min(0, "Deal value cannot be negative")
    .max(99999999.99, "Deal value is too large"),
  assignedSalespersonId: z.int("Select a salesperson").positive("Select a salesperson"),
});

export const UpdateLeadSchema = CreateLeadSchema.partial().refine(
  (data) => Object.values(data).some((value) => value !== undefined),
  "No valid fields to update",
);

export type CreateLeadInput = z.infer<typeof CreateLeadSchema>;
export type UpdateLeadInput = z.infer<typeof UpdateLeadSchema>;
