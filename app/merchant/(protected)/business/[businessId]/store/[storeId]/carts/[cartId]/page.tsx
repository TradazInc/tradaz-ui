import CartCheckoutForm from "@/components/shared/CartCheckoutForm";
import CartName from "@/components/shared/CartName";
import { PageContainer } from "@/components/shared/PageContainer";
import PageHeader from "@/components/shared/PageHeader";
import { getCart } from "@/server/cart";

interface Props {
  params: Promise<{ businessId?: string; storeId?: string; cartId: string }>;
}

export default async function page({ params }: Props) {
  const { businessId, storeId, cartId } = await params;
  const cartPromise = getCart(cartId, businessId, storeId);

  return (
    <PageContainer px={16}>
      <PageHeader>
        <CartName cartId={cartId} businessId={businessId} storeId={storeId} />
      </PageHeader>

      <CartCheckoutForm
        initialCart={cartPromise}
        businessId={businessId}
        storeId={storeId}
        cartId={cartId}
      />
    </PageContainer>
  );
}
