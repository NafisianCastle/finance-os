"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ChevronRight,
  Globe,
  KeyRound,
  MessageSquareText,
  Palette,
  RefreshCw,
  Tags,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import type { SettingsSection } from "@/components/settings/settings-view";

const ITEMS: { section: SettingsSection; icon: LucideIcon }[] = [
  { section: "profile", icon: User },
  { section: "language", icon: Globe },
  { section: "appearance", icon: Palette },
  { section: "categories", icon: Tags },
  { section: "sms", icon: MessageSquareText },
  { section: "sync", icon: RefreshCw },
  { section: "household", icon: Users },
  { section: "advanced", icon: Wrench },
  { section: "security", icon: KeyRound },
];

export default function SettingsIndexPage() {
  const t = useTranslations("Settings");
  return (
    <AppShell title={t("title")}>
      <ul className="grid gap-2.5 md:grid-cols-2">
        {ITEMS.map(({ section, icon: Icon }) => (
          <li key={section}>
            <Link
              href={`/settings/${section}`}
              className="flex min-h-16 items-center gap-3 rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-primary/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t(`section_${section}` as "section_profile")}</span>
                <span className="block text-sm text-muted-foreground">{t(`desc_${section}` as "desc_profile")}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
