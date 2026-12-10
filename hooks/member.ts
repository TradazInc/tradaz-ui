import { MEMBER_KEY } from "@/data/cacheKeys";
import { apiClient, apiConfig } from "@/lib/apiClient";
import { authClient, authConfig } from "@/lib/authClient";
import {
  GetAllMemberOutputData,
  GetAllMemberQuerySchema,
  MemberRoleFilter,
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
  roleFilter?: MemberRoleFilter, // fixed role filters, e.g. { excludeRole: ["customer"] } for a staff picker
) => {
  const query = useSearchQuery(GetAllMemberQuerySchema);

  return useSWRInfinite(
    cache.cursorKey(MEMBER_KEY, {
      ...query,
      ...roleFilter,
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
