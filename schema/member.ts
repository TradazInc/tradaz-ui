import { PAGE_SIZE } from "@/data/constants";
import { authClient } from "@/lib/authClient";
import { z } from "zod";
import { FetchResponse } from "../utilities/fetchResponse";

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
