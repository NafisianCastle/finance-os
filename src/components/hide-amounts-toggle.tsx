"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppStore } from "@/store/app-store";

export function HideAmountsToggle() {
  const hideAmounts = useAppStore((s) => s.hideAmounts);
  const toggleHideAmounts = useAppStore((s) => s.toggleHideAmounts);
  const t = useTranslations("Common");

  return (
    <button
      type="button"
      onClick={toggleHideAmounts}
      aria-label={hideAmounts ? t("showAmounts") : t("hideAmounts")}
      aria-pressed={hideAmounts}
      className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
    >
      {hideAmounts ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
    </button>
  );
}
