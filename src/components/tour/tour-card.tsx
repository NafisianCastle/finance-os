"use client";

import { useTranslations } from "next-intl";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { tourCardKey, tourFlagKey } from "@/components/tour/intro-tour";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

/** "New here?" prompt on Home. Starting the tour is always the user's choice. */
export function TourCard() {
  const t = useTranslations("Tour");
  const userId = useAppStore((s) => s.userId);
  const flags = useAppStore((s) => s.flags);
  const setFlag = useAppStore((s) => s.setFlag);
  const startTour = useUiStore((s) => s.startTour);
  const tourOpen = useUiStore((s) => s.tourOpen);

  if (!userId || tourOpen || flags[tourCardKey(userId)] || flags[tourFlagKey(userId)]) return null;

  return (
    <Card className="flex items-center gap-3 border-primary/30 bg-primary/5 p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Play className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{t("cardTitle")}</h2>
        <p className="mb-2 text-sm text-muted-foreground">{t("cardBody")}</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={startTour}>
            {t("start")}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setFlag(tourCardKey(userId), "dismissed")}>
            {t("notNow")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
