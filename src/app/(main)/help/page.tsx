"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Play } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { checklistHiddenKey } from "@/components/get-started-card";
import { tourCardKey, tourFlagKey } from "@/components/tour/intro-tour";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";
import { whatsNewKey } from "@/hooks/use-whats-new";

const GUIDES = ["budgets", "upcoming", "household", "investments"] as const;
const FAQ = ["data", "pace", "digits"] as const;
const GUIDE_LINK: Record<(typeof GUIDES)[number], string> = {
  budgets: "/plan/budgets",
  upcoming: "/plan/upcoming",
  household: "/settings/household",
  investments: "/investments",
};

export default function HelpPage() {
  const t = useTranslations("Help");
  const userId = useAppStore((s) => s.userId);
  const flags = useAppStore((s) => s.flags);
  const setFlag = useAppStore((s) => s.setFlag);
  const startTour = useUiStore((s) => s.startTour);
  const checklistHidden = !!flags[checklistHiddenKey(userId)];

  // Opening Help marks "What's new" as seen (clears the dot on More).
  useEffect(() => {
    if (userId) setFlag(whatsNewKey(userId), true);
  }, [userId, setFlag]);

  return (
    <AppShell title={t("title")}>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3 p-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <Play className="h-4 w-4 text-primary" />
            {t("tourTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("tourBody")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setFlag(tourFlagKey(userId), null);
                setFlag(tourCardKey(userId), null);
                startTour();
              }}
            >
              {t("replayTour")}
            </Button>
            {checklistHidden && (
              <Button variant="outline" onClick={() => setFlag(checklistHiddenKey(userId), null)}>
                {t("showChecklist")}
              </Button>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold">{t("guides")}</h2>
          <ul className="mt-1">
            {GUIDES.map((g) => (
              <li key={g} className="border-t border-border first:border-t-0">
                <details className="py-1">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium">{t(`guide_${g}`)}</summary>
                  <p className="pb-2 text-sm text-muted-foreground">{t(`guide_${g}_body`)}</p>
                  <Link href={GUIDE_LINK[g]} className="mb-2 inline-flex min-h-9 items-center text-sm font-semibold text-primary">
                    {t("open")}
                  </Link>
                </details>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold">{t("whatsNew")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>{t("new1")}</li>
            <li>{t("new2")}</li>
            <li>{t("new3")}</li>
          </ul>
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold">{t("shortcuts")}</h2>
          <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm">
            <dt><kbd className="rounded border border-border px-1.5">Ctrl K</kbd></dt>
            <dd>{t("shortcutSearch")}</dd>
            <dt><kbd className="rounded border border-border px-2">/</kbd></dt>
            <dd>{t("shortcutSearch")}</dd>
            <dt><kbd className="rounded border border-border px-1.5">Esc</kbd></dt>
            <dd>{t("shortcutClose")}</dd>
          </dl>
        </Card>

        <Card className="p-4 md:col-span-2">
          <h2 className="font-semibold">{t("faq")}</h2>
          <ul className="mt-1">
            {FAQ.map((f) => (
              <li key={f} className="border-t border-border first:border-t-0">
                <details className="py-1">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium">{t(`faq_${f}`)}</summary>
                  <p className="pb-2 text-sm text-muted-foreground">{t(`faq_${f}_body`)}</p>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
