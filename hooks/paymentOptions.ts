import { usePosConfigs } from "@/hooks/posConfig";
import { useSubaccounts } from "@/hooks/subaccount";
import { parseCursorData } from "@/utilities/parsePageData";
import { createListCollection } from "@chakra-ui/react";
import { useMemo } from "react";

export const usePaymentOptions = (
  businessId: string | undefined,
  storeId: string | undefined,
) => {
  const subaccounts = useSubaccounts(businessId);
  const posConfigs = usePosConfigs(businessId, storeId);

  const parsedSubaccounts = useMemo(
    () => parseCursorData(subaccounts.data),
    [subaccounts.data],
  );
  const parsedPosConfigs = useMemo(
    () => parseCursorData(posConfigs.data),
    [posConfigs.data],
  );

  const terminalCollection = useMemo(
    () =>
      createListCollection({
        items: parsedPosConfigs.flatData.flatMap((posConfig) =>
          posConfig.terminalConfigs.map((terminal) => ({
            ...terminal,
            gateway: posConfig.gateway,
          })),
        ),
        itemToValue: (item) => item.id,
        itemToString: (item) =>
          `${item.name ?? item.serialNumber} (${item.gateway})`,
      }),
    [parsedPosConfigs.flatData],
  );

  const subaccountCollection = useMemo(
    () =>
      createListCollection({
        items: parsedSubaccounts.flatData,
        itemToValue: (account) => account.id,
        itemToString: (account) => account.gateway,
      }),
    [parsedSubaccounts.flatData],
  );

  return {
    subaccounts,
    posConfigs,
    hasMoreSubaccounts: parsedSubaccounts.hasMore,
    hasMorePosConfigs: parsedPosConfigs.hasMore,
    subaccountCollection,
    terminalCollection,
  };
};
