import { InvitationCard } from "@/components/shared/InvitationCard";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";

interface Props {
  params: Promise<{ invitationId: string }>;
}

export default async function page({ params }: Props) {
  const { invitationId } = await params;

  return (
    <PageContainer>
      <PageHeader>Accept invite</PageHeader>

      <PageItemContainer flex="1" justify="center" align="center">
        <InvitationCard invitationId={invitationId} />
      </PageItemContainer>
    </PageContainer>
  );
}
