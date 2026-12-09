import { REVENUE_KEY } from "@/data/cacheKeys";
import { apiClient, apiConfig } from "@/lib/apiClient";
import { scopeHeaders } from "@/utilities/scopeHeaders";
import {
  CreateRevenueInputData,
  DeleteRevenueImageInputData,
  GetAllRevenueOutputData,
  GetAllRevenueQuerySchema,
  UpdateRevenueInputData,
} from "@/schema/revenue";
import { cache } from "@/utilities/cacheKey";
import { useSWRConfig } from "swr";
import useSWRInfinite, {
  SWRInfiniteConfiguration,
  unstable_serialize,
} from "swr/infinite";
import useSWRMutation from "swr/mutation";
import { useSearchQuery } from "./searchQuery";

export const useRevenues = (
  organizationId: string | undefined,
  config?: SWRInfiniteConfiguration<GetAllRevenueOutputData, Error>,
) => {
  const query = useSearchQuery(GetAllRevenueQuerySchema);

  return useSWRInfinite(
    cache.cursorKey(REVENUE_KEY, { ...query, organizationId }),
    ([key, query]) =>
      apiClient("@get/api/revenue", {
        query,
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
    config,
  );
};

export const useAddRevenue = (organizationId: string | undefined) => {
  return useSWRMutation(
    unstable_serialize(cache.cursorKey(REVENUE_KEY, { organizationId })),
    (key, { arg }: { arg: CreateRevenueInputData }) =>
      apiClient("@post/api/revenue", {
        body: arg,
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
  );
};

export const useUpdateRevenue = (organizationId: string | undefined) => {
  const { mutate } = useSWRConfig();

  return useSWRMutation(
    unstable_serialize(cache.cursorKey(REVENUE_KEY, { organizationId })),
    (key, { arg }: { arg: { id: string; data: UpdateRevenueInputData } }) =>
      apiClient("@put/api/revenue/:id", {
        params: { id: arg.id },
        body: arg.data,
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
    {
      onSuccess: (data) => mutate(cache.scopedKey(REVENUE_KEY, data.id)),
    },
  );
};

export const useRemoveRevenue = (organizationId: string | undefined) => {
  return useSWRMutation(
    unstable_serialize(cache.cursorKey(REVENUE_KEY, { organizationId })),
    (key, { arg }: { arg: string }) =>
      apiClient("@delete/api/revenue/:id", {
        params: { id: arg },
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
  );
};

export const useRemoveRevenueImages = (organizationId: string | undefined) => {
  const { mutate } = useSWRConfig();

  return useSWRMutation(
    unstable_serialize(cache.cursorKey(REVENUE_KEY, { organizationId })),
    (key, { arg }: { arg: DeleteRevenueImageInputData }) =>
      apiClient("@post/api/revenue/image/delete", {
        body: arg,
        headers: scopeHeaders(organizationId),
        ...apiConfig,
      }),
    {
      onSuccess: (data) => mutate(cache.scopedKey(REVENUE_KEY, data.revenueId)),
    },
  );
};
