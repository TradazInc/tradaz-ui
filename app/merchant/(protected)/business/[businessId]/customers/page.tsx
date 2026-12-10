import MemberTable from "@/components/shared/MemberTable";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import Search from "@/components/shared/Search";
import { CUSTOMER_ROLE_FILTER } from "@/data/constants";
import { getMembers } from "@/server/member";
import { Suspense } from "react";

interface Props {
  params: Promise<{ businessId?: string }>;
}

export default async function page({ params }: Props) {
  const { businessId } = await params;
  const members = getMembers({
    organizationId: businessId,
    ...CUSTOMER_ROLE_FILTER,
  }).then((d) => [d]);

  return (
    <PageContainer>
      <PageHeader>Customers</PageHeader>

      <PageItemContainer>
        <Suspense>
          <Search
            placeholder={"Search by name or email"}
            searchField={"memberSearch"}
          />
        </Suspense>
      </PageItemContainer>

      <MemberTable
        initialMembers={members}
        businessId={businessId}
        roleFilter={CUSTOMER_ROLE_FILTER}
        emptyTitle={"No customers found"}
        emptyDescription={"Customers appear here once they join your business"}
      />
    </PageContainer>
  );
}
