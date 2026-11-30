import { NextResponse, type NextRequest } from "next/server";

// A cheap first gate only: the cookie's presence says nothing about its validity, so the
// API stays the real authority and answers 401 when it has expired.
//
// Browsing is deliberately not gated. A signed-out visitor can search and read published
// recipes; the API returns only published ones when there is no session. Only the routes
// that write — creating, importing and editing — are closed, plus meal plans, which are
// never public.
export function middleware(request: NextRequest) {
  if (request.cookies.has("JSESSIONID")) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/recipe/create",
    "/recipe/import/:path*",
    "/recipe/:id/edit",
    "/meal-plan/:path*",
  ],
};
