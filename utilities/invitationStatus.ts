import { GetInvitationOutputData } from "@/schema/invitation";
import { BadgeProps } from "@chakra-ui/react";

export type InvitationStatus = GetInvitationOutputData["status"] | "expired";

export const invitationStatus = (
  invitation: Pick<GetInvitationOutputData, "status" | "expiresAt">,
): InvitationStatus =>
  invitation.status === "pending" &&
  new Date(invitation.expiresAt).getTime() < Date.now()
    ? "expired"
    : invitation.status;

export const invitationStatusColor: Record<
  InvitationStatus,
  BadgeProps["colorPalette"]
> = {
  pending: "yellow",
  accepted: "green",
  rejected: "red",
  canceled: "gray",
  expired: "gray",
};
