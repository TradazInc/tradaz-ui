import { z } from "zod";
import { createFetchResponseSchema } from "../utilities/fetchResponse";

// Accepts "a,b" from the URL or ["a", "b"] from code
const RoleListQuery = z
  .union([z.string(), z.string().array()])
  .transform((value) =>
    (Array.isArray(value) ? value : [value])
      .flatMap((item) => item.split(","))
      .map((role) => role.trim())
      .filter(Boolean),
  )
  .optional();

// Get All
export const GetAllMemberQuerySchema = z.object({
  memberSearch: z.string().optional(),
  role: RoleListQuery,
  excludeRole: RoleListQuery,
  organizationId: z.cuid2().optional(),
  cursor: z.cuid2().optional(),
  pageSize: z.number().positive().optional(),
});
export type GetAllMemberQueryData = z.input<typeof GetAllMemberQuerySchema>;

// Role filters a component always applies on top of the URL filters
export type MemberRoleFilter = Pick<
  GetAllMemberQueryData,
  "role" | "excludeRole"
>;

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
