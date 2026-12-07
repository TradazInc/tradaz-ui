import MemberRoleSelector from "@/components/shared/MemberRoleSelector";
import MemberTable from "@/components/shared/MemberTable";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import Search from "@/components/shared/Search";
import { getMembers } from "@/server/member";
import { Spacer } from "@chakra-ui/react";
import { Suspense } from "react";

interface Props {
  params: Promise<{ businessId?: string }>;
}

export default async function page({ params }: Props) {
  const { businessId } = await params;
  const members = getMembers({ organizationId: businessId }).then((d) => [d]);

  return (
    <PageContainer>
      <PageHeader>Members</PageHeader>

      <PageItemContainer>
        <Suspense>
          <Search
            placeholder={"Search by name or email"}
            searchField={"memberSearch"}
          />
        </Suspense>
        <Spacer />
        <Suspense>
          <MemberRoleSelector
            businessId={businessId}
            placeholder={"All roles"}
          />
        </Suspense>
      </PageItemContainer>

      <MemberTable initialMembers={members} businessId={businessId} />
    </PageContainer>
  );
}
