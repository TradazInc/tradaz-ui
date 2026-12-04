import { MEMBER_KEY } from "@/data/cacheKeys";
import { authClient, authConfig } from "@/lib/authClient";
import {
  FilterValueData,
  GetAllMembersOutputData,
  GetAllMembersQuerySchema,
} from "@/schema/member";
import { cache } from "@/utilities/cacheKey";
import { useSWRConfig } from "swr";
import useSWRInfinite, {
  SWRInfiniteConfiguration,
  unstable_serialize,
} from "swr/infinite";
import useSWRMutation from "swr/mutation";
import { useSearchQuery } from "./searchQuery";
import { StringKeys } from "@/types/stringKeys";

export const useMembers = (
  organizationId: string | undefined,
  config?: SWRInfiniteConfiguration<GetAllMembersOutputData, Error>,
  queryConfig?: {
    filterField?: StringKeys<GetAllMembersOutputData["data"][number]>;
    filterValue?: FilterValueData;
  },
) => {
  const query = useSearchQuery(GetAllMembersQuerySchema);

  return useSWRInfinite(
    cache.indexKey(MEMBER_KEY, { ...query, organizationId }),
    async ([key, query]): Promise<GetAllMembersOutputData> => {
      const res = await authClient.organization.listMembers({
        query: {
          ...query,
          ...queryConfig,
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
    unstable_serialize(cache.indexKey(MEMBER_KEY, { organizationId })),
    (key, { arg }: { arg: string }) =>
      authClient.organization.removeMember({
        memberIdOrEmail: arg,
        organizationId,
        fetchOptions: authConfig,
      }),
    {
      onSuccess: (data) => mutate(cache.scopedKey(MEMBER_KEY, data.member.id)),
    },
  );
};
