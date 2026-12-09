import { MAX_FILES } from "@/data/constants";
import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";

/* Output Base Schemas */
const RevenueImageOutputSchema = z.object({
  id: z.cuid2(),
  url: z.url(),
  revenueId: z.string(),
});

// amount is a Prisma Decimal, serialized as a string over JSON
export const RevenueOutputBaseSchema = z.object({
  id: z.cuid2(),
  name: z.string(),
  description: z.string(),
  amount: z.coerce.number(),
  images: z.array(RevenueImageOutputSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  organizationId: z.cuid2(),
  teamId: z.cuid2().nullable(),
});
export type RevenueOutputData = z.infer<typeof RevenueOutputBaseSchema>;

// Get
export const GetRevenueParamSchema = z.object({
  id: z.cuid2(),
});

export const GetRevenueOutputSchema = RevenueOutputBaseSchema.nullable();
export type GetRevenueOutputData = z.infer<typeof GetRevenueOutputSchema>;

// Get All
export const GetAllRevenueQuerySchema = z.object({
  revenueSearch: z.string().optional(),
  teamId: z.cuid2().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllRevenueOutputSchema = createFetchResponseSchema(
  RevenueOutputBaseSchema,
);
export type GetAllRevenueOutputData = z.infer<typeof GetAllRevenueOutputSchema>;

// Create
export const CreateRevenueInputSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(2, { error: "name must be at least 2 letters long" }),

  description: z
    .string({ error: "description is required" })
    .min(2, { error: "description is required" }),

  amount: z
    .number({ error: "amount is required" })
    .positive({ error: "amount cannot be negative or zero" }),

  // the id is only used to delete removed images, the api matches images by url
  images: z
    .array(
      z.object({
        id: z.cuid2().optional(),
        url: z.url({ error: "enter a valid receipt url" }),
      }),
    )
    .min(1, { error: "add at least one receipt" })
    .max(MAX_FILES, { error: `at most ${MAX_FILES} receipts` }),

  teamId: z.cuid2().optional(),
});
export type CreateRevenueInputData = z.input<typeof CreateRevenueInputSchema>;
export const CreateRevenueOutputSchema = RevenueOutputBaseSchema;

// Update
export const UpdateRevenueParamSchema = z.object({
  id: z.cuid2(),
});

export const UpdateRevenueInputSchema = CreateRevenueInputSchema.partial();
export type UpdateRevenueInputData = z.input<typeof UpdateRevenueInputSchema>;
export const UpdateRevenueOutputSchema = RevenueOutputBaseSchema;

// Delete
export const DeleteRevenueParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteRevenueParamData = z.infer<typeof DeleteRevenueParamSchema>;

export const DeleteRevenueImageInputSchema = z.array(z.cuid2()).nonempty();
export type DeleteRevenueImageInputData = z.infer<
  typeof DeleteRevenueImageInputSchema
>;
export const DeleteRevenueImageOutputSchema = z.object({
  count: z.number(),
  revenueId: z.cuid2(),
});

export const emptyRevenue: CreateRevenueInputData = {
  name: "",
  description: "",
  amount: 0,
  images: [],
};

export const formRevenue = (
  revenue: RevenueOutputData,
): CreateRevenueInputData => ({
  name: revenue.name,
  description: revenue.description,
  amount: revenue.amount,
  images: revenue.images.map(({ id, url }) => ({ id, url })),
  teamId: revenue.teamId ?? undefined,
});
