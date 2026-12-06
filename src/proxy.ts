import { NextResponse, type NextRequest } from "next/server";
import { PATH_LOCALE_HEADER } from "@/i18n/config";

/**
 * Public pages (landing, FAQ, guides, tools) take their language from the URL,
 * whatever the NEXT_LOCALE cookie says, so each language has one stable
 * indexable URL: English at the plain path, Bangla under /bn.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isBangla = pathname === "/bn" || pathname.startsWith("/bn/");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PATH_LOCALE_HEADER, isBangla ? "bn" : "en");
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/bn", "/bn/:path*", "/faq", "/guides/:path*", "/tools/:path*"],
};
