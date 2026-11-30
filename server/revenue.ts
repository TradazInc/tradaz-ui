import { PAGE_SIZE } from "@/data/constants";
import { apiClient, apiConfig } from "@/lib/apiClient";
import { scopeHeaders } from "@/utilities/scopeHeaders";

export async function getRevenues(organizationId?: string) {
  return apiClient("@get/api/revenue", {
    query: { pageSize: PAGE_SIZE, organizationId },
    headers: scopeHeaders(organizationId),
    ...apiConfig,
  });
}

export async function getRevenue(id: string, organizationId?: string) {
  return apiClient("@get/api/revenue/:id", {
    params: { id },
    headers: scopeHeaders(organizationId),
    ...apiConfig,
  });
}
