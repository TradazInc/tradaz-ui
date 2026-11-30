"use client";

import {
  useAcceptInvitation,
  useInvitation,
  useRejectInvitation,
} from "@/hooks/invitation";
import { useSession } from "@/hooks/session";
import { Avatar, Card, HStack, Stack, Strong, Text } from "@chakra-ui/react";
import { LuCheck, LuX } from "react-icons/lu";
import CardDeleteButton from "./CardDeleteButton";
import CardViewButton from "./CardViewButton";

export const InvitationCard = ({ invitationId }: { invitationId: string }) => {
  const { data: session } = useSession();
  const { data: invitation } = useInvitation(invitationId);
  const accept = useAcceptInvitation();
  const reject = useRejectInvitation();

  if (!session) return null;

  return (
    <Card.Root width="320px">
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
          onClick={() => reject.trigger(invitationId)}
        >
          <LuX />
          Decline
        </CardDeleteButton>
        <CardViewButton
          variant="subtle"
          colorPalette="blue"
          flex="1"
          onClick={() => accept.trigger(invitationId)}
        >
          <LuCheck />
          Approve
        </CardViewButton>
      </Card.Footer>
    </Card.Root>
  );
};
