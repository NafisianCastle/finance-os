"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_SMS_TEMPLATES } from "@/application/sms-import";
import { useAppStore } from "@/store/app-store";

/** Edit or switch off the patterns used to read pasted SMS messages. Saved per device. */
export function SmsTemplatesSettings() {
  const t = useTranslations("SmsSettings");
  const overrides = useAppStore((s) => s.smsTemplates);
  const setTemplate = useAppStore((s) => s.setSmsTemplate);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t("intro")}</p>
      {DEFAULT_SMS_TEMPLATES.map((tpl) => {
        const o = overrides[tpl.id];
        const edited = !!o?.pattern?.trim();
        const enabled = !o?.disabled;
        return (
          <Card key={tpl.id} className="space-y-2 p-4">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {tpl.provider} · {t(tpl.type)}
                </p>
                <p className="text-xs text-muted-foreground">{edited ? t("edited") : t("default", { version: tpl.version })}</p>
              </div>
              <Switch
                checked={enabled}
                aria-label={t("enabled", { name: `${tpl.provider} ${t(tpl.type)}` })}
                onCheckedChange={(on) => setTemplate(tpl.id, { ...o, disabled: !on })}
              />
            </div>
            <label className="sr-only" htmlFor={`sms-${tpl.id}`}>
              {t("pattern")}
            </label>
            <textarea
              id={`sms-${tpl.id}`}
              rows={3}
              spellCheck={false}
              value={o?.pattern ?? tpl.pattern}
              onChange={(e) => setTemplate(tpl.id, { ...o, pattern: e.target.value })}
              className="w-full rounded-lg border border-input bg-background p-2 font-mono text-xs"
            />
            {(edited || o?.disabled) && (
              <Button size="sm" variant="ghost" onClick={() => setTemplate(tpl.id, null)}>
                {t("reset")}
              </Button>
            )}
          </Card>
        );
      })}
    </div>
  );
}
