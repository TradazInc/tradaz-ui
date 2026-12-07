import OrderTable from "@/components/shared/OrderTable";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { PageItemContainer } from "@/components/shared/PageItemContainer";
import Search from "@/components/shared/Search";
import { getOrders } from "@/server/order";
import { Spacer } from "@chakra-ui/react";
import { Suspense } from "react";

interface Props {
  params: Promise<{ businessId?: string; storeId?: string }>;
}

export default async function page({ params }: Props) {
  const { businessId, storeId } = await params;
  const orders = getOrders(businessId).then((d) => [d]);

  return (
    <PageContainer>
      <PageHeader>Orders</PageHeader>

      <PageItemContainer>
        <Suspense>
          <Search placeholder={"Search for an order"} searchField={"orderSearch"} />
        </Suspense>
        <Spacer />
      </PageItemContainer>

      <OrderTable initialOrders={orders} businessId={businessId} storeId={storeId} />
    </PageContainer>
  );
}
