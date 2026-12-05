import { PAGE_SIZE } from "@/data/constants";
import { apiClient, apiConfig } from "@/lib/apiClient";
import { GetAllMemberQueryData } from "@/schema/member";
import { scopeHeaders } from "@/utilities/scopeHeaders";

export async function getMembers(query: GetAllMemberQueryData = {}) {
  return apiClient("@get/api/members", {
    query: { pageSize: PAGE_SIZE, ...query },
    headers: scopeHeaders(query.organizationId),
    ...apiConfig,
  });
}
