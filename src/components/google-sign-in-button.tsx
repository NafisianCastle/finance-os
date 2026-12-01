"use client";

import { Button } from "@/components/ui/button";
import { createClient, isSupabaseConfigured } from "@/infrastructure/supabase/client";
import { useTranslations } from "next-intl";
import { useState } from "react";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

/**
 * Starts the Supabase Google OAuth flow. The provider redirects back to
 * /login, where the browser client exchanges the ?code= for a session and
 * the page's restoreSession effect finishes the sign-in.
 */
export function GoogleSignInButton({
  label,
  onError,
}: {
  label: string;
  onError: (message: string) => void;
}) {
  const t = useTranslations("Auth");
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    onError("");
    if (!isSupabaseConfigured()) {
      onError(t("notConfigured"));
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      onError(t("clientInitFailed"));
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    // On success the browser is already navigating to Google; keep the spinner.
    if (error) {
      onError(error.message || t("googleSignInFailed"));
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button type="button" variant="outline" className="w-full" loading={loading} onClick={handleClick}>
        {!loading && <GoogleIcon />}
        {label}
      </Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t("orDivider")}
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
