"use client";

import { useMembers } from "@/hooks/member";
import { GetAllMemberOutputItemData, MemberRoleFilter } from "@/schema/member";
import { parseCursorData } from "@/utilities/parsePageData";
import {
  Avatar,
  Badge,
  Button,
  Combobox,
  createListCollection,
  HStack,
  InputGroup,
  Portal,
  Span,
  Spinner,
  Stack,
} from "@chakra-ui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo } from "react";
import { LuSearch } from "react-icons/lu";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebouncedCallback } from "use-debounce";

type Props = {
  businessId: string | undefined;
  placeholder: string;
  searchField: string;
  defaultMember?: GetAllMemberOutputItemData | null;
  roleFilter?: MemberRoleFilter;
} & Omit<Combobox.RootProps<GetAllMemberOutputItemData>, "collection">;

const MemberSearch = ({
  businessId,
  placeholder,
  searchField,
  defaultMember,
  roleFilter,
  onInputValueChange,
  invalid,
  ...rootProps
}: Props) => {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollId = useId();
  const searchValue = searchParams.get(searchField) ?? "";

  const handleSearch = useDebouncedCallback((searchValue: string) => {
    const params = new URLSearchParams(searchParams);
    if (searchValue) params.set(searchField, searchValue);
    else params.delete(searchField);
    replace(`${pathname}?${params.toString()}`);
  }, 200);

  const { data, error, isLoading, mutate, setSize, size } = useMembers(
    businessId,
    { keepPreviousData: true },
    roleFilter,
  );
  const { flatData: members, hasMore } = useMemo(
    () => parseCursorData(data),
    [data],
  );

  const collection = useMemo(
    () =>
      createListCollection({
        // keep the assigned member listed until the user starts searching
        items:
          defaultMember &&
          !searchValue &&
          !members.some((member) => member.id === defaultMember.id)
            ? [defaultMember, ...members]
            : members,
        itemToString: (item) => item.user.name,
        itemToValue: (item) => item.id,
      }),
    [members, defaultMember, searchValue],
  );

  return (
    <Combobox.Root
      maxW={"sm"}
      width={"full"}
      {...rootProps}
      defaultInputValue={searchValue}
      positioning={{ sameWidth: false, placement: "bottom-start" }}
      invalid={invalid || error ? true : undefined}
      collection={collection}
      ids={{ ...rootProps.ids, content: scrollId }}
      onInputValueChange={(e) => {
        if (e.reason === "input-change" || e.reason === "clear-trigger")
          handleSearch(e.inputValue);
        onInputValueChange?.(e);
      }}
    >
      <Combobox.Control>
        <InputGroup startElement={<LuSearch />}>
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
                <Span>Loading members...</Span>
              </HStack>
            ) : error ? (
              <Stack p={"2"} gap={"2"}>
                <Span color={"fg.error"} textStyle={"sm"}>
                  Couldn&apos;t load members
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
                <Combobox.Empty>No members found</Combobox.Empty>
                <InfiniteScroll
                  dataLength={members.length}
                  hasMore={hasMore && !error}
                  next={() => setSize(size + 1)}
                  loader={<Spinner size="xs" />}
                  scrollableTarget={scrollId}
                >
                  {collection.items.map((member) => (
                    <Combobox.Item key={member.id} item={member}>
                      <HStack w={"full"} gap={"3"}>
                        <Avatar.Root size={"xs"}>
                          <Avatar.Fallback name={member.user.name} />
                          {member.user.image && (
                            <Avatar.Image src={member.user.image} />
                          )}
                        </Avatar.Root>
                        <Stack gap={"0"} flex={"1"} minW={"0"}>
                          <Span fontWeight={"medium"} textStyle={"sm"} truncate>
                            {member.user.name}
                          </Span>
                          <Span color={"fg.muted"} textStyle={"xs"} truncate>
                            {member.user.email}
                          </Span>
                        </Stack>
                        <Badge size={"sm"} textTransform={"capitalize"}>
                          {member.role}
                        </Badge>
                      </HStack>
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

export default MemberSearch;
