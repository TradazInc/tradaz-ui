import { z } from "zod";
import {
  createFetchResponseSchema,
  FetchResponse,
} from "../utilities/fetchResponse";
import { authClient } from "@/lib/authClient";
import { PAGE_SIZE } from "@/data/constants";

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

// Get All
export type GetMemberOutputData = typeof authClient.$Infer.Member & {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null | undefined;
  };
};
export type GetAllMembersOutputData = FetchResponse<GetMemberOutputData>;

enum SortDirection {
  asc = "asc",
  desc = "desc",
}

enum FilterOperator {
  eq = "eq",
  ne = "ne",
  lt = "lt",
  lte = "lte",
  gt = "gt",
  gte = "gte",
  in = "in",
  notIn = "not_in",
  contains = "contains",
  startsWith = "starts_with",
  endsWith = "ends_with",
}

export const FilterValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.string().array(),
  z.number().array(),
]);
export type FilterValueData = z.infer<typeof FilterValueSchema>;

export const GetAllMembersQuerySchema = z.object({
  organizationId: z.cuid2().optional(),
  limit: z.number().nonnegative().default(PAGE_SIZE),
  offset: z.number().nonnegative().optional(),
  sortBy: z.string().default("createdAt"),
  sortDirection: z.enum(SortDirection).default(SortDirection.desc),
  filterField: z.string().default("role"),
  filterOperator: z.enum(FilterOperator).default(FilterOperator.eq),
  filterValue: FilterValueSchema.optional(),
});
export type GetAllMembersQueryData = z.infer<typeof GetAllMembersQuerySchema>;
