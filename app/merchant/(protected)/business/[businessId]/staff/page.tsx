import MemberTable from "@/components/shared/MemberTable";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import RoleFilter from "@/components/shared/RoleFilter";
import Search from "@/components/shared/Search";
import { STAFF_ROLE_FILTER } from "@/data/constants";
import { getMembers } from "@/server/member";
import { Spacer } from "@chakra-ui/react";
import { Suspense } from "react";

interface Props {
  params: Promise<{ businessId?: string }>;
}

export default async function page({ params }: Props) {
  const { businessId } = await params;
  const members = getMembers({
    organizationId: businessId,
    ...STAFF_ROLE_FILTER,
  }).then((d) => [d]);

  return (
    <PageContainer>
      <PageHeader>Staff</PageHeader>

      <PageItemContainer>
        <Suspense>
          <Search
            placeholder={"Search by name or email"}
            searchField={"memberSearch"}
          />
        </Suspense>
        <Spacer />
        <Suspense>
          <RoleFilter
            businessId={businessId}
            placeholder={"All roles"}
            excludeRoles={STAFF_ROLE_FILTER.excludeRole}
          />
        </Suspense>
      </PageItemContainer>

      <MemberTable
        initialMembers={members}
        businessId={businessId}
        roleFilter={STAFF_ROLE_FILTER}
        emptyTitle={"No staff found"}
        emptyDescription={"Invite a new staff member"}
      />
    </PageContainer>
  );
}
