"use client";

import { notFound, useParams } from "next/navigation";
import { SETTINGS_SECTIONS, SettingsView, type SettingsSection } from "@/components/settings/settings-view";

export default function SettingsSectionPage() {
  const { section } = useParams<{ section: string }>();
  if (!(SETTINGS_SECTIONS as string[]).includes(section)) notFound();
  return <SettingsView section={section as SettingsSection} />;
}
