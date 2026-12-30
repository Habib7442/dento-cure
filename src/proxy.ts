import { NextResponse } from "next/server";

/**
 * Screenshot mode (?static=1) must never appear in Google: send a noindex header for it.
 * The matcher below only runs this for requests that have a `static` query parameter,
 * so normal visits never go through it and pages stay fully static.
 */
export function proxy() {
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|studio|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
      has: [{ type: "query", key: "static" }],
    },
  ],
};
