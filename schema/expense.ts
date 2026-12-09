import { MAX_FILES } from "@/data/constants";
import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";

/* Output Base Schemas */
const ExpenseImageOutputSchema = z.object({
  id: z.cuid2(),
  url: z.url(),
  expenseId: z.string(),
});

// amount is a Prisma Decimal, serialized as a string over JSON
export const ExpenseOutputSchema = z.object({
  id: z.cuid2(),
  name: z.string(),
  description: z.string(),
  amount: z.coerce.number(),
  images: z.array(ExpenseImageOutputSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  organizationId: z.cuid2(),
  teamId: z.cuid2().nullable(),
});
export type ExpenseOutputData = z.infer<typeof ExpenseOutputSchema>;

// Get
export const GetExpenseParamSchema = z.object({
  id: z.cuid2(),
});

export const GetExpenseOutputSchema = ExpenseOutputSchema.nullable();
export type GetExpenseOutputData = z.infer<typeof GetExpenseOutputSchema>;

// Get All (index paginated)
export const GetAllExpenseQuerySchema = z.object({
  expenseSearch: z.string().optional(),
  teamId: z.cuid2().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  page: z.number().positive().optional(),
  pageSize: z.number().positive().optional(),
});

export const GetAllExpenseOutputSchema =
  createFetchResponseSchema(ExpenseOutputSchema);
export type GetAllExpenseOutputData = z.infer<typeof GetAllExpenseOutputSchema>;

// Create
export const CreateExpenseInputSchema = z.object({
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
export type CreateExpenseInputData = z.input<typeof CreateExpenseInputSchema>;
export const CreateExpenseOutputSchema = ExpenseOutputSchema;

// Update
export const UpdateExpenseParamSchema = z.object({
  id: z.cuid2(),
});

export const UpdateExpenseInputSchema = CreateExpenseInputSchema.partial();
export type UpdateExpenseInputData = z.input<typeof UpdateExpenseInputSchema>;
export const UpdateExpenseOutputSchema = ExpenseOutputSchema;

// Delete
export const DeleteExpenseParamSchema = z.object({
  id: z.cuid2(),
});
export type DeleteExpenseParamData = z.infer<typeof DeleteExpenseParamSchema>;

export const DeleteExpenseImageInputSchema = z.array(z.cuid2()).nonempty();
export type DeleteExpenseImageInputData = z.infer<
  typeof DeleteExpenseImageInputSchema
>;
export const DeleteExpenseImageOutputSchema = z.object({
  count: z.number(),
  expenseId: z.cuid2(),
});

export const emptyExpense: CreateExpenseInputData = {
  name: "",
  description: "",
  amount: 0,
  images: [],
};

export const formExpense = (
  expense: ExpenseOutputData,
): CreateExpenseInputData => ({
  name: expense.name,
  description: expense.description,
  amount: expense.amount,
  images: expense.images.map(({ id, url }) => ({ id, url })),
  teamId: expense.teamId ?? undefined,
});
