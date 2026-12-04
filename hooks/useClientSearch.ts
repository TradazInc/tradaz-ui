import { StringKeys } from "@/types/stringKeys";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export const useClientSearch = <T>(
  items: T[] | undefined,
  field: StringKeys<T>,
) => {
  const search = useSearchParams().get("search")?.trim().toLowerCase();

  const results = useMemo(
    () =>
      (items ?? []).filter(
        (item) =>
          !search || (item[field] as string).toLowerCase().includes(search),
      ),
    [items, field, search],
  );

  return { results, search };
};
