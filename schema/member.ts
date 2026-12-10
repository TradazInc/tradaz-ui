import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";

// Get All
export const GetAllMemberQuerySchema = z.object({
  memberSearch: z.string().optional(),
  role: z.string().optional(),
  organizationId: z.cuid2().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});
export type GetAllMemberQueryData = z.infer<typeof GetAllMemberQuerySchema>;

export const GetAllMemberOutputSchema = createFetchResponseSchema(
  z.object({
    id: z.cuid2(),
    role: z.string(),
    createdAt: z.iso.datetime(),
    userId: z.cuid2(),
    user: z.object({
      id: z.cuid2(),
      name: z.string(),
      email: z.string(),
      image: z.string().nullable(),
    }),
  }),
);
export type GetAllMemberOutputData = z.infer<typeof GetAllMemberOutputSchema>;
export type GetAllMemberOutputItemData = GetAllMemberOutputData["data"][number];
