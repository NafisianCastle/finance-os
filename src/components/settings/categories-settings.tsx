"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLiveQuery } from "dexie-react-hooks";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { addCustomCategory, deleteCustomCategory, listCustomCategories, renameCustomCategory } from "@/application/categories";
import { CATEGORY_ICON_KEYS, CategoryGlyph } from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

/** Settings > Categories: add, rename and remove your own spending categories. */
export function CategoriesSettings() {
  const t = useTranslations("CategorySettings");
  const { toast } = useToast();
  const confirm = useConfirm();
  const userId = useAppStore((s) => s.userId);
  const bumpData = useUiStore((s) => s.bumpData);
  const list = useLiveQuery(() => (userId ? listCustomCategories(userId) : []), [userId]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [iconKey, setIconKey] = useState<string>("circle");
  const [busy, setBusy] = useState(false);

  function startNew() {
    setEditingId(null);
    setName("");
    setIconKey("circle");
    setOpen(true);
  }

  async function save() {
    if (!userId) return;
    if (!name.trim()) {
      toast(t("nameRequired"), "error");
      return;
    }
    setBusy(true);
    try {
      if (editingId) await renameCustomCategory(editingId, name, iconKey);
      else await addCustomCategory(userId, { name, iconKey });
      toast(t("saved"), "success");
      setOpen(false);
      bumpData();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, label: string) {
    const ok = await confirm({
      title: t("deleteTitle", { name: label }),
      description: t("deleteBody"),
      confirmLabel: t("delete"),
      variant: "destructive",
    });
    if (!ok) return;
    await deleteCustomCategory(id);
    bumpData();
    toast(t("deleted"), "success");
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t("intro")}</p>
      <div className="flex justify-end">
        <Button onClick={startNew}>
          <Plus className="h-4 w-4" />
          {t("add")}
        </Button>
      </div>
      {list && list.length === 0 ? (
        <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
      ) : (
        <Card className="px-3.5 py-1">
          {(list ?? []).map((c) => (
            <div key={c.id} className="flex min-h-14 items-center gap-3 border-t border-border py-2 first:border-t-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CategoryGlyph iconKey={c.iconKey} className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
              <button
                type="button"
                aria-label={t("edit")}
                className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                onClick={() => {
                  setEditingId(c.id);
                  setName(c.name);
                  setIconKey(c.iconKey);
                  setOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={t("delete")}
                className="flex h-11 w-11 items-center justify-center rounded-full text-destructive hover:bg-muted"
                onClick={() => void remove(c.id, c.name)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </Card>
      )}

      <Sheet open={open} onOpenChange={setOpen} title={editingId ? t("editTitle") : t("addTitle")}>
        <div className="space-y-3 pt-1">
          <div className="space-y-2">
            <Label htmlFor="cat-name">{t("name")}</Label>
            <Input id="cat-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={t("namePlaceholder")} autoFocus />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium">{t("icon")}</p>
            <div className="grid grid-cols-5 gap-2">
              {CATEGORY_ICON_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-label={k}
                  aria-pressed={iconKey === k}
                  onClick={() => setIconKey(k)}
                  className={cn(
                    "flex h-12 items-center justify-center rounded-xl border",
                    iconKey === k ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
                  )}
                >
                  <CategoryGlyph iconKey={k} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>
          <Button className="w-full" loading={busy} onClick={() => void save()}>
            {t("save")}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
