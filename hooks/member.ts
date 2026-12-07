import { MEMBER_KEY } from "@/data/cacheKeys";
import { apiClient, apiConfig } from "@/lib/apiClient";
import { authClient, authConfig } from "@/lib/authClient";
import {
  GetAllMemberOutputData,
  GetAllMemberQuerySchema,
  GetAllMembersOutputData,
  GetAllMembersQuerySchema,
} from "@/schema/member";
import { cache } from "@/utilities/cacheKey";
import { scopeHeaders } from "@/utilities/scopeHeaders";
import { useSWRConfig } from "swr";
import useSWRInfinite, {
  SWRInfiniteConfiguration,
  unstable_serialize,
} from "swr/infinite";
import useSWRMutation from "swr/mutation";
import { useSearchQuery } from "./searchQuery";

export const useMembers = (
  organizationId: string | undefined,
  config?: SWRInfiniteConfiguration<GetAllMemberOutputData, Error>,
) => {
  const query = useSearchQuery(GetAllMemberQuerySchema);

  return useSWRInfinite(
    cache.cursorKey(MEMBER_KEY, {
      ...query,
      organizationId,
    }),
    ([key, query]) =>
      apiClient("@get/api/members", {
        query,
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
    config,
  );
};

export const useCustomers = (
  organizationId: string | undefined,
  config?: SWRInfiniteConfiguration<GetAllMembersOutputData, Error>,
) => {
  const query = useSearchQuery(GetAllMembersQuerySchema);

  return useSWRInfinite(
    cache.indexKey(MEMBER_KEY, { ...query, organizationId }),
    async ([key, query]): Promise<GetAllMembersOutputData> => {
      const res = await authClient.organization.listMembers({
        query: {
          ...query,
          limit: query.pageSize,
          offset: query.page * query.pageSize,
        },
        fetchOptions: authConfig,
      });
      return { data: res.members, meta: { count: res.total } };
    },
    config,
  );
};

export const useStaff = (
  organizationId: string | undefined,
  config?: SWRInfiniteConfiguration<GetAllMembersOutputData, Error>,
) => {
  const query = useSearchQuery(GetAllMembersQuerySchema);

  return useSWRInfinite(
    cache.indexKey(MEMBER_KEY, { ...query, organizationId }),
    async ([key, query]): Promise<GetAllMembersOutputData> => {
      const res = await authClient.organization.listMembers({
        query: {
          ...query,
          limit: query.pageSize,
          offset: query.page * query.pageSize,
        },
        fetchOptions: authConfig,
      });
      return { data: res.members, meta: { count: res.total } };
    },
    config,
  );
};

export const useRemoveMember = (organizationId: string | undefined) => {
  const { mutate } = useSWRConfig();

  return useSWRMutation(
    unstable_serialize(cache.cursorKey(MEMBER_KEY, { organizationId })),
    (key, { arg }: { arg: string }) =>
      authClient.organization.removeMember({
        memberIdOrEmail: arg,
        organizationId,
        fetchOptions: authConfig,
      }),
    {
      // revalidate every member list (all roles/searches) for this business
      onSuccess: () =>
        mutate(
          (key) => typeof key === "string" && key.includes(MEMBER_KEY),
          undefined,
          { revalidate: true },
        ),
    },
  );
};
