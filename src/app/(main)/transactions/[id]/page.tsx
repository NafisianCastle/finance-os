"use client";

import { deleteTransaction, restoreTransaction, updateTransaction } from "@/application/transactions";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useUiStore } from "@/store/ui-store";
import { TransactionForm } from "@/components/transactions/transaction-form";
import { getDb } from "@/infrastructure/db/dexie/database";
import { isVisible } from "@/infrastructure/db/dexie/helpers";
import type { Transaction } from "@/infrastructure/db/dexie/schema";
import { useAppStore } from "@/store/app-store";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";

export default function EditTransactionPage() {
  const t = useTranslations("NewTransaction");
  const tList = useTranslations("Transactions");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const { toast } = useToast();
  const bumpData = useUiStore((s) => s.bumpData);
  const [tx, setTx] = useState<Transaction | null | undefined>(undefined);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!userId || !params.id) return;
    getDb()
      .transactions.get(params.id)
      .then((found) => setTx(found && isVisible(found, userId, groupId) ? found : null));
  }, [userId, groupId, params.id]);

  async function handleDelete() {
    if (!userId || !tx) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(userId, tx.id, groupId);
      bumpData();
      router.push("/transactions");
      toast(tList("deleted"), "info", {
        duration: 6000,
        action: {
          label: tCommon("undo"),
          onClick: async () => {
            await restoreTransaction(userId, tx.id, groupId);
            bumpData();
          },
        },
      });
    } finally {
      setIsDeleting(false);
    }
  }

  if (tx === undefined) return <AppShell title={t("editTitle")}>{null}</AppShell>;
  if (tx === null) return <AppShell title={t("editTitle")}>{tList("notFound")}</AppShell>;

  return (
    <AppShell title={t("editTitle")}>
      <TransactionForm
        initial={tx}
        submitLabel={t("save")}
        onSubmit={async (data) => {
          if (!userId) return;
          await updateTransaction(userId, tx.id, data);
          router.push("/transactions");
        }}
        extraAction={
          <Button
            type="button"
            variant="outline"
            className="w-full text-destructive"
            onClick={handleDelete}
            loading={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
            {tList("delete")}
          </Button>
        }
      />
    </AppShell>
  );
}
