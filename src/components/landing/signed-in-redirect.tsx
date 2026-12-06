"use client";

import { useAppStore } from "@/store/app-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The landing page is for visitors; send people who already use the app straight to it. */
export function SignedInRedirect() {
  const router = useRouter();
  const userId = useAppStore((s) => s.userId);
  const hasHydrated = useAppStore((s) => s.hasHydrated);

  useEffect(() => {
    if (hasHydrated && userId) router.replace("/dashboard");
  }, [hasHydrated, userId, router]);

  return null;
}
