import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["ar", "en"];

// Visitors without a language in the URL go to /ar, or /en if their browser prefers English.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const accept = request.headers.get("accept-language") ?? "";
  const lang = /^\s*en\b/i.test(accept) ? "en" : "ar";
  request.nextUrl.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!_next|admin|images|og/|google1c05658fa5ec5ae8.html|favicon.ico|robots.txt|sitemap.xml).*)"],
};
