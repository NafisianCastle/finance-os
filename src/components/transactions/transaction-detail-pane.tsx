"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { deleteTransaction, restoreTransaction } from "@/application/transactions";
import { useCategoryName } from "@/hooks/use-category-name";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import type { Transaction } from "@/infrastructure/db/dexie/schema";
import { TX_TYPES } from "@/lib/constants";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

/** Desktop side panel for the selected transaction (list stays visible beside it). */
export function TransactionDetailPane({
  tx,
  accountNames,
  onDeleted,
}: {
  tx: Transaction | null;
  accountNames: Map<string, string>;
  onDeleted: () => void;
}) {
  const t = useTranslations("Transactions");
  const tCommon = useTranslations("Common");
  const { toast } = useToast();
  const categoryName = useCategoryName();
  const { format } = useCurrencyFormatter();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const bumpData = useUiStore((s) => s.bumpData);

  if (!tx) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">{t("selectToSeeDetails")}</Card>
    );
  }

  const isTransfer = tx.type === TX_TYPES.TRANSFER;
  const unknown = t("unknownAccount");
  const from = accountNames.get(tx.accountId) ?? unknown;
  const to = (tx.toAccountId && accountNames.get(tx.toAccountId)) || unknown;
  const sign = tx.type === TX_TYPES.INCOME ? "+" : tx.type === TX_TYPES.EXPENSE ? "−" : "";
  const rows: [string, string][] = [
    [t("detailCategory"), isTransfer ? t("transfer") : categoryName(tx.categoryId)],
    [t("detailAccount"), isTransfer ? t("transferRoute", { from, to }) : from],
    [t("detailDate"), tx.date],
  ];
  if (tx.merchant) rows.push([t("detailMerchant"), tx.merchant]);
  if (tx.note) rows.push([t("detailNote"), tx.note]);
  if (tx.tags?.includes("impulse")) rows.push([t("detailTag"), t("impulse")]);

  async function remove() {
    if (!userId || !tx) return;
    const id = tx.id;
    await deleteTransaction(userId, id, groupId);
    bumpData();
    onDeleted();
    toast(t("deleted"), "info", {
      duration: 6000,
      action: {
        label: tCommon("undo"),
        onClick: async () => {
          await restoreTransaction(userId, id, groupId);
          bumpData();
        },
      },
    });
  }

  return (
    <Card className="space-y-4 p-5">
      <p className="text-4xl font-bold">
        {sign}
        {format(tx.amountPoisha)}
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Link href={`/transactions/${tx.id}`} className={buttonVariants({ variant: "outline" })}>
          <Pencil className="h-4 w-4" />
          {t("edit")}
        </Link>
        <Button variant="outline" className="text-destructive" onClick={() => void remove()}>
          <Trash2 className="h-4 w-4" />
          {tCommon("delete")}
        </Button>
      </div>
    </Card>
  );
}
