"use client";

import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Full-screen on phones (long forms). Default is a bottom sheet. */
  fullScreen?: boolean;
  /** Return false to keep the sheet open (e.g. unsaved-draft guard). */
  onBeforeClose?: () => boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Bottom sheet on phones, centered dialog from 768px up. Built on the Radix
 * Dialog that radix-ui already ships, so focus trapping, Esc and aria-modal
 * come for free.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  fullScreen,
  onBeforeClose,
  children,
  className,
}: SheetProps) {
  const t = useTranslations("Common");

  function handleOpenChange(next: boolean) {
    if (!next && onBeforeClose && onBeforeClose() === false) return;
    onOpenChange(next);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          className={cn(
            "fixed z-[120] flex flex-col overflow-hidden border border-border bg-card shadow-xl outline-none",
            "data-[state=open]:animate-in data-[state=open]:fade-in",
            fullScreen
              ? "inset-0 rounded-none md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[88vh] md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl"
              : "inset-x-0 bottom-0 max-h-[92vh] rounded-t-2xl data-[state=open]:slide-in-from-bottom md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:max-h-[88vh] md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl",
            className,
          )}
        >
          <div className="flex items-center gap-2 px-4 pb-2 pt-3">
            <Dialog.Title className="flex-1 text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close
              aria-label={t("close")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          {description ? (
            <Dialog.Description className="px-4 pb-2 text-sm text-muted-foreground">
              {description}
            </Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          <div className="flex-1 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
