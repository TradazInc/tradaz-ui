import { PageContainer } from "@/components/shared/PageContainer";
import RevenueForm from "@/components/shared/RevenueForm";
import { getRevenue } from "@/server/revenue";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ businessId?: string; revenueId: string }>;
}

export default async function page({ params }: Props) {
  const { businessId, revenueId } = await params;
  const revenue = await getRevenue(revenueId, businessId);
  if (!revenue) notFound();

  return (
    <PageContainer>
      <RevenueForm revenue={revenue} />
    </PageContainer>
  );
}
