import ExpenseForm from "@/components/shared/ExpenseForm";
import { PageContainer } from "@/components/shared/PageContainer";
import { getExpense } from "@/server/expense";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ businessId?: string; expenseId: string }>;
}

export default async function page({ params }: Props) {
  const { businessId, expenseId } = await params;
  const expense = await getExpense(expenseId, businessId);
  if (!expense) notFound();

  return (
    <PageContainer>
      <ExpenseForm expense={expense} />
    </PageContainer>
  );
}
