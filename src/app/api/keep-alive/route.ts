import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/server";

/**
 * Called once a day by Vercel Cron (see vercel.json) so the Supabase
 * free-tier project sees activity and is not paused after 7 idle days.
 * Vercel sends CRON_SECRET as a Bearer token; anything else gets 401.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401, headers: { "X-Robots-Tag": "noindex" } });
  }

  const supabase = await createClient();
  // RLS hides every row from this anonymous query, but it still reaches Postgres.
  const { error } = await supabase.from("accounts").select("id").limit(1);

  return NextResponse.json(
    { ok: !error },
    { status: error ? 500 : 200, headers: { "X-Robots-Tag": "noindex" } },
  );
}
