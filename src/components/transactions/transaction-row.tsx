"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, Clock } from "lucide-react";
import { SharedChip } from "@/components/shared-toggle";
import { useCategoryName } from "@/hooks/use-category-name";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import type { Transaction } from "@/infrastructure/db/dexie/schema";
import { SYSTEM_CATEGORIES, TX_TYPES } from "@/lib/constants";
import { CategoryGlyph } from "@/lib/category-icons";
import { cn } from "@/lib/utils";

const ICON_OF = new Map<string, string>(SYSTEM_CATEGORIES.map((c) => [c.id, c.icon]));

/**
 * One transaction line: category icon, title, account/merchant, signed amount
 * with a direction icon (not color alone) and a clock while it is unsynced.
 */
export function TransactionRow({
  tx,
  accountNames,
  href,
  onSelect,
  selected,
  pending = false,
}: {
  tx: Transaction;
  accountNames: Map<string, string>;
  /** Link target; ignored when onSelect is given. */
  href?: string;
  onSelect?: () => void;
  selected?: boolean;
  /** Change still waiting to sync (clock glyph). */
  pending?: boolean;
}) {
  const t = useTranslations("Transactions");
  const categoryName = useCategoryName();
  const { format } = useCurrencyFormatter();
  const isTransfer = tx.type === TX_TYPES.TRANSFER;
  const isIncome = tx.type === TX_TYPES.INCOME;
  const unknown = t("unknownAccount");
  const from = accountNames.get(tx.accountId) ?? unknown;
  const title = isTransfer
    ? t("transferRoute", { from, to: (tx.toAccountId && accountNames.get(tx.toAccountId)) || unknown })
    : tx.merchant || categoryName(tx.categoryId);
  const subtitle = isTransfer ? t("transfer") : `${categoryName(tx.categoryId)} · ${from}`;
  const Icon = isTransfer ? ArrowLeftRight : isIncome ? ArrowDownToLine : ArrowUpFromLine;

  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {isTransfer ? <ArrowLeftRight className="h-5 w-5" /> : <CategoryGlyph iconKey={ICON_OF.get(tx.categoryId)} className="h-5 w-5" />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-medium">{title}</span>
          <SharedChip groupId={tx.groupId} />
          {pending && <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label={t("notSyncedYet")} />}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
      </span>
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 font-semibold",
          isIncome && "text-primary",
          isTransfer && "text-muted-foreground",
        )}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden />
        <span className="sr-only">{t(isIncome ? "income" : isTransfer ? "transfer" : "expense")}</span>
        {format(tx.amountPoisha)}
      </span>
    </>
  );

  const cls = cn(
    "flex min-h-14 w-full items-center gap-3 border-t border-border py-2 first:border-t-0",
    selected && "bg-accent/40",
  );
  return onSelect ? (
    <button type="button" onClick={onSelect} aria-current={selected ? "true" : undefined} className={cls}>
      {body}
    </button>
  ) : (
    <Link href={href ?? `/transactions/${tx.id}`} className={cls}>
      {body}
    </Link>
  );
}
