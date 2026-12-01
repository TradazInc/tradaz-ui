"use client";

import EmptyPage from "@/components/shared/EmptyPage";
import { useUserInvitations } from "@/hooks/invitation";
import { useClientSearch } from "@/hooks/useClientSearch";
import { GetAllUserInvitationOutputData } from "@/schema/invitation";
import {
  invitationStatus,
  invitationStatusColor,
} from "@/utilities/invitationStatus";
import { Badge, Box, Button, For, Table, Text } from "@chakra-ui/react";
import Link from "next/link";
import { LuEye } from "react-icons/lu";

interface Props {
  initialInvitations: Promise<GetAllUserInvitationOutputData>;
}

const UserInvitationTable = ({ initialInvitations }: Props) => {
  const { data, error, mutate } = useUserInvitations({
    fallbackData: initialInvitations,
  });

  const { results: invitations } = useClientSearch(data, "organizationName");

  if (data && invitations.length === 0) {
    return (
      <EmptyPage
        title="No invitations found"
        description="Invitations to join a business will show up here"
      />
    );
  }

  return (
    <Box w={"full"}>
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Business</Table.ColumnHeader>
            <Table.ColumnHeader>Role</Table.ColumnHeader>
            <Table.ColumnHeader>Status</Table.ColumnHeader>
            <Table.ColumnHeader>Expires</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <For
            each={invitations}
            fallback={
              <Table.Row>
                <Table.Cell colSpan={5}>No invitations available</Table.Cell>
              </Table.Row>
            }
          >
            {(invitation) => {
              const status = invitationStatus(invitation);
              return (
                <Table.Row key={invitation.id} w={"full"}>
                  <Table.Cell>{invitation.organizationName}</Table.Cell>
                  <Table.Cell>{invitation.role}</Table.Cell>
                  <Table.Cell>
                    <Badge colorPalette={invitationStatusColor[status]}>
                      {status}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    {new Date(invitation.expiresAt).toDateString()}
                  </Table.Cell>
                  <Table.Cell textAlign="end">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/merchant/invitations/${invitation.id}`}>
                        <LuEye />
                        View
                      </Link>
                    </Button>
                  </Table.Cell>
                </Table.Row>
              );
            }}
          </For>
        </Table.Body>
      </Table.Root>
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
          <Text>Invitations unavailable. Retry to continue.</Text>
        </>
      )}
    </Box>
  );
};

export default UserInvitationTable;
