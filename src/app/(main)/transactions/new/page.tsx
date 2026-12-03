"use client";

import { addTransaction } from "@/application/transactions";
import { AppShell } from "@/components/app-shell";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { useAppStore } from "@/store/app-store";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

export default function NewTransactionPage() {
  const t = useTranslations("NewTransaction");
  const router = useRouter();
  const userId = useAppStore((s) => s.userId);
  const params = useSearchParams();
  const type = params.get("type");

  return (
    <AppShell title={t("title")}>
      <TransactionForm
        defaults={{
          type: type === "income" ? 1 : type === "transfer" ? 3 : type === "expense" ? 2 : undefined,
          amount: params.get("amount") ?? undefined,
          categoryId: params.get("category") ?? undefined,
          accountId: params.get("account") ?? undefined,
          note: params.get("note") ?? undefined,
          merchant: params.get("merchant") ?? undefined,
        }}
        submitLabel={t("save")}
        onSubmit={async (data) => {
          if (!userId) return;
          await addTransaction(userId, data);
          router.push("/transactions");
        }}
      />
    </AppShell>
  );
}
