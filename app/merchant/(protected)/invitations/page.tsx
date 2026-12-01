import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import Search from "@/components/shared/Search";
import UserInvitationTable from "@/components/shared/UserInvitationTable";
import { getUserInvitations } from "@/server/invitation";
import { Suspense } from "react";

export default async function page() {
  const invitations = getUserInvitations();

  return (
    <PageContainer>
      <PageHeader>Invitations</PageHeader>

      <PageItemContainer>
        <Suspense>
          <Search
            placeholder={"Search by business name"}
            searchField={"search"}
          />
        </Suspense>
      </PageItemContainer>

      <Suspense>
        <UserInvitationTable initialInvitations={invitations} />
      </Suspense>
    </PageContainer>
  );
}
