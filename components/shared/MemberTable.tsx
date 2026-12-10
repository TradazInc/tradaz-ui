"use client";

import EmptyPage from "@/components/shared/EmptyPage";
import { toaster } from "@/components/ui/toaster";
import { useMembers, useRemoveMember } from "@/hooks/member";
import { GetAllMemberOutputData, MemberRoleFilter } from "@/schema/member";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import { parseCursorData } from "@/utilities/parsePageData";
import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  For,
  HStack,
  Spinner,
  Table,
  Text,
} from "@chakra-ui/react";
import { useMemo } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { DeleteIconButton } from "./DeleteIconButton";
import { EditIconButton } from "./EditIconButton";

interface Props {
  initialMembers: Promise<GetAllMemberOutputData[]>;
  businessId: string | undefined;
  roleFilter?: MemberRoleFilter; // pass the same filter to getMembers for initialMembers
  emptyTitle?: string;
  emptyDescription?: string;
}

const MemberTable = ({
  businessId,
  initialMembers,
  roleFilter,
  emptyTitle = "No members found",
  emptyDescription = "Invite a new member",
}: Props) => {
  const { data, error, mutate, setSize, size } = useMembers(
    businessId,
    { fallbackData: initialMembers },
    roleFilter,
  );
  const { flatData: members, hasMore } = useMemo(
    () => parseCursorData(data),
    [data],
  );

  const { trigger, isMutating } = useRemoveMember(businessId);

  const handleDelete = async (id: string) => {
    toaster.promise(trigger(id), {
      loading: {
        title: "Removing member...",
        description: "Please wait",
      },
      success: {
        title: "Removal successful",
        description: "Member has been removed",
      },
      error: errorToastOptions,
    });
  };

  if (data && members.length === 0) {
    return <EmptyPage title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <Box w={"full"}>
      <InfiniteScroll
        dataLength={members.length}
        next={() => setSize(size + 1)}
        hasMore={hasMore && !error}
        loader={<Spinner />}
        style={{ width: "100%", overflow: "visible" }}
      >
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Name</Table.ColumnHeader>
              <Table.ColumnHeader>Email</Table.ColumnHeader>
              <Table.ColumnHeader>Role</Table.ColumnHeader>
              <Table.ColumnHeader>Joined</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <For
              each={members}
              fallback={
                <Table.Row>
                  <Table.Cell colSpan={5}>No members available</Table.Cell>
                </Table.Row>
              }
            >
              {(member) => (
                <Table.Row key={member.id} w={"full"}>
                  <Table.Cell>{member.user.name}</Table.Cell>
                  <Table.Cell>{member.user.email}</Table.Cell>
                  <Table.Cell>
                    <HStack gap={"1"} wrap={"wrap"}>
                      {member.role.split(",").map((role) => (
                        <Badge key={role} textTransform={"capitalize"}>
                          {role.trim()}
                        </Badge>
                      ))}
                    </HStack>
                  </Table.Cell>
                  <Table.Cell>
                    {new Date(member.createdAt).toDateString()}
                  </Table.Cell>
                  <Table.Cell textAlign="end">
                    <ButtonGroup size="sm" variant="outline">
                      <EditIconButton />
                      <DeleteIconButton
                        onClick={() => handleDelete(member.id)}
                        disabled={isMutating}
                      />
                    </ButtonGroup>
                  </Table.Cell>
                </Table.Row>
              )}
            </For>
          </Table.Body>
        </Table.Root>
      </InfiniteScroll>
      {error && (
        <>
          <Button
            w={"full"}
            size={"md"}
            variant={"subtle"}
            onClick={() => mutate()}
          >
            Click to retry
          </Button>
          <Text>Members unavailable. Retry to continue.</Text>
        </>
      )}
    </Box>
  );
};

export default MemberTable;
