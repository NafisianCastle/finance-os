"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

/** Per-device flag keys (never synced). */
export const tourFlagKey = (userId: string | null) => `${userId ?? ""}:tourIntro`;
export const tourCardKey = (userId: string | null) => `${userId ?? ""}:tourCard`;

interface Step {
  id: "add" | "accounts" | "plan" | "find";
  /** First visible element matching one of these selectors is highlighted. */
  targets: string[];
}

const STEPS: Step[] = [
  { id: "add", targets: ["[data-tour=add]"] },
  { id: "accounts", targets: ["[data-tour=accounts]"] },
  { id: "plan", targets: ["[data-tour=plan]"] },
  { id: "find", targets: ["[data-tour=search]"] },
];

function visibleTarget(step: Step): HTMLElement | null {
  for (const sel of step.targets) {
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

/**
 * Four-step intro tour: spotlight plus a dialog. Never starts by itself; it is
 * launched from the Home card, Help & tips or search. Esc or "Skip tour"
 * ends it, and the choice is remembered per device.
 */
export function IntroTour() {
  const t = useTranslations("Tour");
  const router = useRouter();
  const pathname = usePathname();
  const open = useUiStore((s) => s.tourOpen);
  const endTour = useUiStore((s) => s.endTour);
  const userId = useAppStore((s) => s.userId);
  const setFlag = useAppStore((s) => s.setFlag);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const step = STEPS[index];

  // Anchors live on Home: go there first.
  useEffect(() => {
    if (open && pathname !== "/dashboard") router.push("/dashboard");
  }, [open, pathname, router]);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
    }
  }, [open]);

  const measure = useCallback(() => {
    if (!open) return;
    const el = visibleTarget(step);
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    if (r.top < 64 || r.bottom > window.innerHeight - 80) {
      el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    setRect(el.getBoundingClientRect());
  }, [open, step]);

  useEffect(() => {
    if (!open || pathname !== "/dashboard") return;
    // Anchors render after data loads; retry briefly.
    const timers = [0, 120, 400, 900].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, pathname, measure]);

  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open, index]);

  const finish = useCallback(
    (how: "completed" | "skipped") => {
      setFlag(tourFlagKey(userId), how === "completed" ? "completed" : `skipped@${index + 1}`);
      setFlag(tourCardKey(userId), "dismissed");
      endTour();
      setIndex(0);
      setRect(null);
      returnFocus.current?.focus?.();
    },
    [endTour, index, setFlag, userId],
  );

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        finish("skipped");
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(STEPS.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Tab" && popRef.current) {
        const f = [...popRef.current.querySelectorAll<HTMLElement>("button")];
        if (!f.length) return;
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish]);

  if (!open || pathname !== "/dashboard") return null;

  const last = index === STEPS.length - 1;
  const pad = 6;
  const popWidth = Math.min(340, window.innerWidth - 32);
  let top = window.innerHeight / 2 - 90;
  let left = (window.innerWidth - popWidth) / 2;
  if (rect) {
    const below = rect.bottom + 16;
    top = below + 190 > window.innerHeight ? Math.max(8, rect.top - 190 - 16) : below;
    left = Math.max(12, Math.min(rect.left + rect.width / 2 - popWidth / 2, window.innerWidth - popWidth - 12));
  }

  return (
    <div className="fixed inset-0 z-[140]">
      {/* Click shield; the spotlight shadow dims everything else. */}
      <div className="absolute inset-0" onClick={() => undefined} aria-hidden />
      {rect ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-2xl outline outline-[3px] outline-offset-2 outline-primary"
          style={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 200vmax rgba(0,0,0,0.6)",
          }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none fixed inset-0 bg-black/60" />
      )}
      <div
        ref={popRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="fixed rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl"
        style={{ top, left, width: popWidth }}
      >
        <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-primary">
          <span className="flex gap-1" aria-hidden>
            {STEPS.map((s, i) => (
              <span key={s.id} className={i === index ? "h-1.5 w-4 rounded-full bg-primary" : "h-1.5 w-1.5 rounded-full bg-border"} />
            ))}
          </span>
          {t("step", { current: index + 1, total: STEPS.length })}
        </p>
        <h2 id="tour-title" ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
          {t(`${step.id}Title` as "addTitle")}
        </h2>
        <p id="tour-body" className="mb-3 mt-1 text-sm text-muted-foreground">
          {t(`${step.id}Body` as "addBody")}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="mr-auto min-h-11" onClick={() => finish("skipped")}>
            {t("skip")}
          </Button>
          {index > 0 && (
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => setIndex(index - 1)}>
              {t("back")}
            </Button>
          )}
          {step.id === "accounts" && (
            <Button
              variant="outline"
              size="sm"
              className="min-h-11"
              onClick={() => {
                finish("completed");
                router.push("/accounts");
              }}
            >
              {t("setBalances")}
            </Button>
          )}
          <Button size="sm" className="min-h-11" onClick={() => (last ? finish("completed") : setIndex(index + 1))}>
            {last ? t("done") : t("next")}
          </Button>
        </div>
      </div>
    </div>
  );
}
