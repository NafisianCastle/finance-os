import { NextResponse, type NextRequest } from "next/server";
import { PATH_LOCALE_HEADER } from "@/i18n/config";

/**
 * The public landing pages take their language from the URL, whatever the
 * NEXT_LOCALE cookie says, so each language has one stable indexable URL:
 * / is English, /bn is Bangla.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PATH_LOCALE_HEADER, request.nextUrl.pathname === "/bn" ? "bn" : "en");
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/bn"],
};
