"use client";

import { useApprovedProducts } from "@/hooks/product";
import { GetAllProductOutputVariationData } from "@/schema/product";
import { parseCursorData } from "@/utilities/parsePageData";
import {
  Button,
  Combobox,
  createListCollection,
  FormatNumber,
  HStack,
  InputGroup,
  Portal,
  Span,
  Spinner,
  Stack,
} from "@chakra-ui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo } from "react";
import { LuScanLine } from "react-icons/lu";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebouncedCallback } from "use-debounce";

interface Props {
  businessId: string | undefined;
  storeId: string | undefined;
  placeholder: string;
  searchField: string;
  onSelect?: (variation: GetAllProductOutputVariationData) => void;
}

const ProductSearch = ({
  businessId,
  storeId,
  placeholder,
  searchField,
  onSelect,
}: Props) => {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollId = useId();

  const handleSearch = useDebouncedCallback((searchValue: string) => {
    const params = new URLSearchParams(searchParams);
    if (searchValue) params.set(searchField, searchValue);
    else params.delete(searchField);
    replace(`${pathname}?${params.toString()}`);
  }, 200);

  const { data, error, isLoading, setSize, size, mutate } = useApprovedProducts(
    businessId,
    storeId,
    { keepPreviousData: true },
  );
  const { flatData: products, hasMore } = useMemo(
    () => parseCursorData(data),
    [data],
  );

  const collection = useMemo(
    () =>
      createListCollection({
        items: products.flatMap((product) =>
          (product.variations ?? []).map((variation) => ({
            ...variation,
            productName: product.name,
          })),
        ),
        itemToString: (item) => item.productName,
        itemToValue: (item) => item.id,
      }),
    [products],
  );

  return (
    <Combobox.Root
      maxW={"sm"}
      width={"full"}
      invalid={!!error}
      collection={collection}
      ids={{ content: scrollId }}
      selectionBehavior={"clear"}
      defaultInputValue={searchParams.get(searchField) ?? ""}
      onInputValueChange={(e) => handleSearch(e.inputValue)}
      onValueChange={(e) => e.items[0] && onSelect?.(e.items[0])}
      positioning={{ sameWidth: false, placement: "bottom-start" }}
    >
      <Combobox.Control>
        <InputGroup startElement={<LuScanLine />}>
          <Combobox.Input placeholder={placeholder} borderRadius={"full"} />
        </InputGroup>
        <Combobox.IndicatorGroup>
          <Combobox.ClearTrigger />
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>

      <Portal>
        <Combobox.Positioner>
          <Combobox.Content minW={"sm"}>
            {isLoading ? (
              <HStack p={"2"}>
                <Spinner size={"xs"} borderWidth={"1px"} />
                <Span>Loading products...</Span>
              </HStack>
            ) : error ? (
              <Stack p={"2"} gap={"2"}>
                <Span color={"fg.error"} textStyle={"sm"}>
                  Couldn&apos;t load products
                </Span>
                <Button
                  size={"xs"}
                  variant={"subtle"}
                  loading={isLoading}
                  onClick={() => mutate()}
                >
                  Retry
                </Button>
              </Stack>
            ) : (
              <>
                <Combobox.Empty>No products found</Combobox.Empty>
                <InfiniteScroll
                  dataLength={products.length}
                  hasMore={hasMore && !error}
                  next={() => setSize(size + 1)}
                  loader={<Spinner size="xs" />}
                  scrollableTarget={scrollId}
                >
                  {collection.items.map((variation) => (
                    <Combobox.Item key={variation.id} item={variation}>
                      <Stack w={"full"}>
                        <HStack justify={"space-between"} textStyle={"sm"}>
                          <Span fontWeight={"medium"} truncate>
                            {variation.productName}
                          </Span>
                          <Span>
                            <FormatNumber
                              value={variation.price}
                              style="currency"
                              currency="NGN"
                            />
                          </Span>
                        </HStack>
                        <Span color={"fg.muted"} textStyle={"xs"} truncate>
                          {[
                            variation.sku && `SKU ${variation.sku}`,
                            variation.color,
                            variation.size?.value,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Span>
                      </Stack>
                      <Combobox.ItemIndicator />
                    </Combobox.Item>
                  ))}
                </InfiniteScroll>
              </>
            )}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  );
};

export default ProductSearch;
