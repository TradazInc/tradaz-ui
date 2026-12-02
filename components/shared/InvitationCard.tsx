"use client";

import {
  useAcceptInvitation,
  useInvitation,
  useRejectInvitation,
} from "@/hooks/invitation";
import { useSession } from "@/hooks/session";
import { computePath } from "@/utilities/computePath";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import { Avatar, Card, HStack, Stack, Strong, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { LuCheck, LuX } from "react-icons/lu";
import { toaster } from "../ui/toaster";
import { CardDeleteButton } from "./CardDeleteButton";
import { CardViewButton } from "./CardViewButton";

export const InvitationCard = ({ invitationId }: { invitationId: string }) => {
  const { data: session } = useSession();
  const { data: invitation } = useInvitation(invitationId);
  const { trigger: accept, isMutating: isAccepting } = useAcceptInvitation();
  const { trigger: reject, isMutating: isRejecting } = useRejectInvitation();
  const { push } = useRouter();

  const handleAccept = async (id: string) => {
    const promise = toaster.promise(accept(id), {
      loading: { title: "Accepting invitation...", description: "Please wait" },
      success: {
        title: "Invitation accepted",
        description: "Redirecting to business...",
      },
      error: errorToastOptions,
    });
    if (!promise) return;
    try {
      const result = await promise.unwrap();
      push(`${computePath(result.invitation.organizationId)}`);
    } catch {} // Error displayed by toaster
  };

  const handleReject = async (id: string) => {
    const promise = toaster.promise(reject(id), {
      loading: {
        title: "Rejecting invitation...",
        description: "Please wait",
      },
      success: {
        title: "Invitation rejected",
        description: "The invitation link is no longer valid",
      },
      error: errorToastOptions,
    });
    if (!promise) return;
    try {
      await promise.unwrap();
      push(`${computePath()}/invitations`);
    } catch {} // Error displayed by toaster
  };

  if (!session) return null;

  return (
    <Card.Root maxW="xl">
      <Card.Body>
        <HStack mb="6" gap="3">
          <Avatar.Root>
            <Avatar.Image src={session.user.image ?? undefined} />
            <Avatar.Fallback name={session.user.name} />
          </Avatar.Root>
          <Stack gap="0">
            <Text fontWeight="semibold" textStyle="sm">
              {session.user.name}
            </Text>
            <Text color="fg.muted" textStyle="sm">
              {session.user.email}
            </Text>
          </Stack>
        </HStack>
        <Card.Description>
          <Strong color="fg">{invitation?.organizationName} </Strong>
          has requested you to join their business. You can approve or decline
          their request.
        </Card.Description>
      </Card.Body>
      <Card.Footer>
        <CardDeleteButton
          variant="subtle"
          colorPalette="red"
          flex="1"
          onClick={() => handleReject(invitationId)}
          disabled={!isRejecting}
        >
          <LuX />
          Decline
        </CardDeleteButton>
        <CardViewButton
          variant="subtle"
          colorPalette="blue"
          flex="1"
          onClick={() => handleAccept(invitationId)}
          disabled={!isAccepting}
        >
          <LuCheck />
          Approve
        </CardViewButton>
      </Card.Footer>
    </Card.Root>
  );
};
